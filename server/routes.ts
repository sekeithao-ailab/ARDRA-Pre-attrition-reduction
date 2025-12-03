import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { 
  diagnosticSubmitSchema,
  assignCohortsRequestSchema,
  type ReadinessProfile
} from "@shared/schema";
import { scoreReadingComprehension, generateSessionAgenda, generatePersonalizedFeedback } from "./gemini";
import { createCohortMeeting, isZoomEnabled } from "./zoom";
import { z } from "zod";

// Cohorting Engine: Determine cohort type based on readiness profile
function determineCohortType(readiness: ReadinessProfile, params: { red_threshold: number; green_threshold: number }): string {
  const { RC, FL, DL, composite } = readiness;
  const { red_threshold, green_threshold } = params;

  // GREEN: All scores above green threshold
  if (composite >= green_threshold) {
    return "GREEN";
  }

  // RESCUE: Composite below red threshold OR multiple weak areas
  const weakAreas = [
    RC < red_threshold ? 1 : 0,
    FL < red_threshold ? 1 : 0,
    DL < red_threshold ? 1 : 0
  ].reduce((a, b) => a + b, 0);

  if (composite < red_threshold || weakAreas >= 2) {
    return "RESCUE";
  }

  // Single-area labs
  if (FL < red_threshold && RC >= red_threshold && DL >= red_threshold) {
    return "FluencyLab";
  }
  if (RC < red_threshold && FL >= red_threshold && DL >= red_threshold) {
    return "ComprehensionLab";
  }
  if (DL < red_threshold && RC >= red_threshold && FL >= red_threshold) {
    return "DigitalSkillsLab";
  }

  // Default to ComprehensionLab for yellow zone
  return "ComprehensionLab";
}

// Mock fluency scoring (ASR simulation)
function scoreFluency(audioDuration: number): { wpm: number; accuracy: number; prosody: number; score100: number } {
  // Simulate fluency metrics
  const wpm = 100 + Math.random() * 60; // 100-160 WPM
  const accuracy = 0.7 + Math.random() * 0.25; // 70-95%
  const prosody = 0.6 + Math.random() * 0.35; // 60-95%
  
  // Composite fluency score
  const score100 = Math.round((wpm / 150 * 40) + (accuracy * 35) + (prosody * 25));
  return { wpm: Math.round(wpm), accuracy, prosody, score100: Math.min(100, score100) };
}

// Score digital skills tasks
function scoreDigitalSkills(taskResults: { task_id: string; success: boolean; time_taken?: number }[]): number {
  if (taskResults.length === 0) return 75; // Default score
  
  const successCount = taskResults.filter(t => t.success).length;
  const baseScore = (successCount / taskResults.length) * 100;
  
  // Bonus for fast completion
  const avgTime = taskResults.reduce((sum, t) => sum + (t.time_taken || 30), 0) / taskResults.length;
  const timeBonus = avgTime < 15 ? 5 : avgTime < 30 ? 2 : 0;
  
  return Math.min(100, Math.round(baseScore + timeBonus));
}

export async function registerRoutes(server: Server, app: Express): Promise<void> {
  
  // ============================================
  // AUTO-SEED DEFAULT PASSAGE ON STARTUP
  // ============================================
  try {
    const existing = await storage.getPassageByPassageId("passage_1");
    if (!existing) {
      await storage.createPassage({
        passageId: "passage_1",
        title: "The Power of Digital Literacy",
        content: `In today's rapidly evolving technological landscape, digital literacy has become as fundamental as reading and writing. Digital literacy encompasses the ability to find, evaluate, create, and communicate information using digital technologies. It goes beyond simply knowing how to use a computer or smartphone; it involves understanding how to navigate the digital world effectively and responsibly.

The importance of digital literacy in education cannot be overstated. Students who develop strong digital skills are better prepared for the modern workforce, where technology plays a central role in nearly every industry. From healthcare to finance, manufacturing to creative arts, professionals must be able to use digital tools to collaborate, solve problems, and innovate.

Moreover, digital literacy is essential for civic participation in the 21st century. Citizens need to be able to access and evaluate online information critically, distinguish between reliable and unreliable sources, and engage in digital discourse responsibly. Without these skills, individuals are at risk of falling prey to misinformation and being excluded from important conversations happening in digital spaces.

Educational institutions have a responsibility to ensure that all students have the opportunity to develop digital literacy skills. This includes providing access to technology, integrating digital tools into the curriculum, and teaching students how to use technology safely and ethically. By prioritizing digital literacy, schools can help bridge the digital divide and prepare students for success in an increasingly connected world.`,
        gradeLevel: "8-10",
        wordCount: 238,
        comprehensionPrompts: [
          {
            id: "q1",
            question: "According to the passage, what does digital literacy involve beyond knowing how to use devices?",
            options: [
              "Playing video games professionally",
              "Understanding how to navigate the digital world effectively and responsibly",
              "Creating social media accounts",
              "Memorizing keyboard shortcuts"
            ],
            correctAnswer: "Understanding how to navigate the digital world effectively and responsibly"
          },
          {
            id: "q2",
            question: "Why is digital literacy important for civic participation?",
            options: [
              "It helps people vote online",
              "It allows citizens to access and evaluate online information critically",
              "It makes people more popular on social media",
              "It is required by law"
            ],
            correctAnswer: "It allows citizens to access and evaluate online information critically"
          },
          {
            id: "q3",
            question: "What responsibility do educational institutions have regarding digital literacy?",
            options: [
              "Banning all technology from classrooms",
              "Only teaching computer programming",
              "Providing access to technology and teaching students to use it safely and ethically",
              "Requiring students to buy their own devices"
            ],
            correctAnswer: "Providing access to technology and teaching students to use it safely and ethically"
          }
        ]
      });
      console.log("[ARDRA] Default passage seeded successfully");
    }
  } catch (error) {
    console.error("[ARDRA] Failed to seed default passage:", error);
  }

  // ============================================
  // DIAGNOSTIC API
  // ============================================

  // Submit diagnostic assessment
  app.post("/api/diagnostic/submit", async (req, res) => {
    try {
      const data = diagnosticSubmitSchema.parse(req.body);
      
      // Get or create student
      let student = await storage.getStudentByStudentId(data.student_id);
      if (!student) {
        student = await storage.createStudent({
          studentId: data.student_id,
          name: "Demo Student",
          email: `${data.student_id}@campus.edu`
        });
      }

      // Get passage for RC scoring
      const passage = await storage.getPassageByPassageId(data.passage_id);
      const passageContent = passage?.content || "The passage content for scoring.";

      // Score Reading Comprehension using Gemini AI
      const rcResult = await scoreReadingComprehension(
        passageContent,
        data.summary,
        data.comprehension_answers?.map(a => ({
          questionId: a.question_id,
          question: a.question_id,
          answer: a.answer
        }))
      );

      // Score Fluency (mocked ASR)
      const flResult = scoreFluency(data.audio_duration || 60);

      // Score Digital Skills
      const dlScore = scoreDigitalSkills(data.digital_task_results || []);

      // Calculate composite score (weighted average)
      const composite = Math.round(
        rcResult.rcScore100 * 0.35 + 
        flResult.score100 * 0.35 + 
        dlScore * 0.30
      );

      // Determine cohort type
      const cohortType = determineCohortType(
        { RC: rcResult.rcScore100, FL: flResult.score100, DL: dlScore, composite },
        { red_threshold: 65, green_threshold: 85 }
      );

      // Check if low confidence - add to review queue
      const needsReview = rcResult.confidence < 0.85;

      // Create diagnostic record
      const diagnostic = await storage.createDiagnostic({
        studentId: student.id,
        passageId: passage?.id,
        rcScoreRaw: rcResult.rcScoreRaw,
        rcScore100: rcResult.rcScore100,
        rcRationale: rcResult.rationale,
        rcModelSummary: rcResult.modelSummary,
        studentSummary: data.summary,
        comprehensionAnswers: data.comprehension_answers,
        flWpm: flResult.wpm,
        flPronunciationScore: flResult.accuracy * 100,
        flProsodyScore: flResult.prosody * 100,
        flScore100: flResult.score100,
        dlScore,
        dlTaskResults: data.digital_task_results,
        composite,
        confidence: rcResult.confidence,
        audioDuration: data.audio_duration,
        microTips: rcResult.microTips,
        recordingConsent: data.recording_consent,
        consentTs: new Date(),
        status: needsReview ? "pending_review" : "completed"
      });

      // Add to review queue if low confidence
      if (needsReview) {
        await storage.createReviewQueueItem(diagnostic.id, "low_confidence", "high");
      }

      // Create audit log
      await storage.createAuditLog(
        student.id,
        "student",
        "diagnostic_submitted",
        "diagnostic",
        diagnostic.id,
        { composite, cohortType }
      );

      res.json({
        diagnostic_id: diagnostic.id,
        rc_score_100: rcResult.rcScore100,
        fl_score_100: flResult.score100,
        dl_score: dlScore,
        composite,
        confidence: rcResult.confidence,
        cohort_type: cohortType,
        micro_tips: rcResult.microTips,
        rationale: rcResult.rationale,
        needs_review: needsReview
      });

    } catch (error) {
      console.error("Diagnostic submission error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to process diagnostic" });
    }
  });

  // Get diagnostic by ID
  app.get("/api/diagnostic/:id", async (req, res) => {
    try {
      const diagnostic = await storage.getDiagnostic(req.params.id);
      if (!diagnostic) {
        return res.status(404).json({ error: "Diagnostic not found" });
      }
      res.json(diagnostic);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch diagnostic" });
    }
  });

  // ============================================
  // COHORTING ENGINE API (per OpenAPI spec)
  // ============================================

  // POST /v1/cohorts/assign - Assign students to cohorts
  app.post("/v1/cohorts/assign", async (req, res) => {
    try {
      const data = assignCohortsRequestSchema.parse(req.body);
      const params = {
        red_threshold: data.params?.red_threshold || 65,
        green_threshold: data.params?.green_threshold || 85,
        max_cohort_size: data.params?.max_cohort_size || 4
      };

      // Group students by cohort type
      const cohortGroups: Record<string, typeof data.students> = {};
      
      for (const student of data.students) {
        const cohortType = determineCohortType(student.readiness, params);
        if (!cohortGroups[cohortType]) {
          cohortGroups[cohortType] = [];
        }
        cohortGroups[cohortType].push(student);
      }

      // Ensure coaches exist in database
      const coachMap: Record<string, string> = {}; // coach_id from request -> database id
      if (data.coaches) {
        for (const coachData of data.coaches) {
          let coach = await storage.getCoachByCoachId(coachData.coach_id);
          if (!coach) {
            coach = await storage.createCoach({
              coachId: coachData.coach_id,
              name: `Coach ${coachData.coach_id}`,
              email: `${coachData.coach_id}@campus.edu`,
              capacity: coachData.capacity || 8,
              timeZone: coachData.time_zone,
              skills: coachData.skills
            });
          }
          coachMap[coachData.coach_id] = coach.id;
        }
      }

      // Create cohorts
      const createdCohorts: any[] = [];

      for (const [cohortType, cohortStudents] of Object.entries(cohortGroups)) {
        // Split into groups of max_cohort_size
        for (let i = 0; i < cohortStudents.length; i += params.max_cohort_size) {
          const group = cohortStudents.slice(i, i + params.max_cohort_size);
          const cohortId = `co_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

          // Find available coach (match by skills if possible)
          const availableCoach = data.coaches?.find(c => 
            c.skills?.includes(cohortType.replace("Lab", "")) || 
            c.skills?.includes("FL") || 
            c.skills?.includes("RC")
          ) || data.coaches?.[0];

          // Create cohort with database coach ID
          const cohort = await storage.createCohort({
            cohortId,
            cohortType,
            coachId: availableCoach ? coachMap[availableCoach.coach_id] : undefined,
            status: "scheduled"
          });

          // Assign students
          for (const s of group) {
            let student = await storage.getStudentByStudentId(s.student_id);
            if (!student) {
              student = await storage.createStudent({
                studentId: s.student_id,
                name: s.name,
                email: s.email,
                program: s.program,
                timeZone: s.time_zone,
                eslFlag: s.esl_flag,
                availability: s.availability
              });
            }
            await storage.assignStudentToCohort(cohort.id, student.id);
          }

          createdCohorts.push({
            cohort_id: cohortId,
            cohort_type: cohortType,
            students: group.map(s => ({
              student_id: s.student_id,
              name: s.name,
              email: s.email
            })),
            coach_id: availableCoach?.coach_id,
            status: "scheduled",
            created_at: new Date().toISOString()
          });
        }
      }

      res.json({ cohorts: createdCohorts });

    } catch (error) {
      console.error("Cohort assignment error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      res.status(500).json({ error: "Failed to assign cohorts" });
    }
  });

  // GET /v1/cohorts/:cohort_id - Get cohort details
  app.get("/v1/cohorts/:cohort_id", async (req, res) => {
    try {
      const cohort = await storage.getCohortByCohortId(req.params.cohort_id);
      if (!cohort) {
        return res.status(404).json({ error: "Cohort not found" });
      }

      const students = await storage.getCohortStudents(cohort.id);
      
      res.json({
        cohort_id: cohort.cohortId,
        cohort_type: cohort.cohortType,
        students: students.map(s => ({
          student_id: s.studentId,
          name: s.name,
          email: s.email,
          program: s.program
        })),
        coach_id: cohort.coachId,
        meeting_time: cohort.meetingTime,
        meeting_link: cohort.meetingLink,
        lms_group_id: cohort.lmsGroupId,
        status: cohort.status,
        created_at: cohort.createdAt
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cohort" });
    }
  });

  // POST /v1/lms/groups - Create LMS group for cohort
  app.post("/v1/lms/groups", async (req, res) => {
    try {
      const { cohort_id, course_id, student_ids, group_name } = req.body;
      
      if (!cohort_id || !course_id || !student_ids) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const cohort = await storage.getCohortByCohortId(cohort_id);
      if (!cohort) {
        return res.status(404).json({ error: "Cohort not found" });
      }

      const lmsGroup = await storage.createLmsGroup(
        cohort.id,
        course_id,
        student_ids,
        group_name || `ARDRA ${cohort.cohortType} - ${cohort_id}`
      );

      // Update cohort with LMS group ID
      await storage.updateCohort(cohort.id, { lmsGroupId: lmsGroup.lmsGroupId });

      res.status(201).json({ lms_group_id: lmsGroup.lmsGroupId });
    } catch (error) {
      res.status(500).json({ error: "Failed to create LMS group" });
    }
  });

  // POST /v1/zoom/meetings - Create Zoom meeting for cohort
  app.post("/v1/zoom/meetings", async (req, res) => {
    try {
      const { cohort_id, coach_id, start_time, duration_minutes } = req.body;

      if (!cohort_id || !coach_id || !start_time) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const cohort = await storage.getCohortByCohortId(cohort_id);
      if (!cohort) {
        return res.status(404).json({ error: "Cohort not found" });
      }

      let meetingLink: string;
      let meetingId: string;
      let startUrl: string | undefined;

      // Use real Zoom API if credentials are configured
      if (isZoomEnabled()) {
        try {
          const zoomMeeting = await createCohortMeeting(
            cohort_id,
            cohort.cohortType,
            new Date(start_time),
            duration_minutes || 30,
            coach_id
          );
          meetingId = zoomMeeting.meetingId;
          meetingLink = zoomMeeting.joinUrl;
          startUrl = zoomMeeting.startUrl;
          console.log("[ARDRA] Zoom meeting created via API:", meetingId);
        } catch (zoomError) {
          console.error("[ARDRA] Zoom API error:", zoomError);
          return res.status(502).json({ error: "Failed to create Zoom meeting" });
        }
      } else {
        // Fallback to mock meeting for demo/development
        const mockMeeting = await storage.createZoomMeeting(
          cohort.id,
          coach_id,
          new Date(start_time),
          duration_minutes || 30
        );
        meetingId = mockMeeting.meetingId || `mock_${Date.now()}`;
        meetingLink = mockMeeting.meetingLink || `https://zoom.us/j/${meetingId}`;
        console.log("[ARDRA] Mock Zoom meeting created:", meetingId);
      }

      // Update cohort with meeting info
      await storage.updateCohort(cohort.id, {
        meetingLink,
        meetingId,
        meetingTime: new Date(start_time)
      });

      res.status(201).json({
        meeting_link: meetingLink,
        meeting_id: meetingId,
        start_url: startUrl
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create Zoom meeting" });
    }
  });

  // POST /v1/webhooks/zoom/recording_completed - Zoom recording webhook
  app.post("/v1/webhooks/zoom/recording_completed", async (req, res) => {
    try {
      const { event, payload } = req.body;

      if (event !== "recording.completed") {
        return res.status(400).json({ error: "Unsupported event type" });
      }

      // Extract cohort ID from meeting topic
      const topic = payload?.object?.topic || "";
      const cohortIdMatch = topic.match(/co_[a-z0-9_]+/);
      
      if (cohortIdMatch) {
        // Log the recording for later processing
        console.log(`Recording completed for cohort: ${cohortIdMatch[0]}`);
        
        await storage.createAuditLog(
          "system",
          "system",
          "zoom_recording_completed",
          "cohort",
          cohortIdMatch[0],
          { recording_files: payload?.object?.recording_files }
        );
      }

      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to process webhook" });
    }
  });

  // Health check
  app.get("/v1/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // ============================================
  // DASHBOARD API
  // ============================================

  // Get dashboard stats
  app.get("/api/dashboard/stats", async (_req, res) => {
    try {
      const allStudents = await storage.getAllStudents();
      const allDiagnostics = await storage.getAllDiagnostics();
      const allCohorts = await storage.getAllCohorts();
      const reviewItems = await storage.getReviewQueueItems();

      // Calculate stats
      const completedDiagnostics = allDiagnostics.filter(d => d.status === "completed");
      const avgReadiness = completedDiagnostics.length > 0
        ? Math.round(completedDiagnostics.reduce((sum, d) => sum + (d.composite || 0), 0) / completedDiagnostics.length)
        : 0;

      res.json({
        totalStudents: allStudents.length,
        avgReadiness,
        activeCohorts: allCohorts.filter(c => c.status === "scheduled" || c.status === "filled").length,
        flaggedStudents: reviewItems.length,
        trends: {
          students: 5.2,
          readiness: 3.1,
          cohorts: 2,
          flagged: -15
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Get all students with their latest diagnostic scores
  app.get("/api/students", async (_req, res) => {
    try {
      const allStudents = await storage.getAllStudents();
      const allDiagnostics = await storage.getAllDiagnostics();
      
      // Enrich students with their latest diagnostic data
      const enrichedStudents = allStudents.map(student => {
        const studentDiagnostics = allDiagnostics
          .filter(d => d.studentId === student.id)
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        
        const latestDiagnostic = studentDiagnostics[0];
        
        return {
          ...student,
          rcScore: latestDiagnostic?.rcScore100 || null,
          flScore: latestDiagnostic?.flScore100 || null,
          dlScore: latestDiagnostic?.dlScore || null,
          composite: latestDiagnostic?.composite || null,
          confidence: latestDiagnostic?.confidence || null,
          cohortType: latestDiagnostic ? determineCohortType(
            { 
              RC: latestDiagnostic.rcScore100 || 0, 
              FL: latestDiagnostic.flScore100 || 0, 
              DL: latestDiagnostic.dlScore || 0, 
              composite: latestDiagnostic.composite || 0 
            },
            { red_threshold: 65, green_threshold: 85 }
          ) : null,
          diagnosticStatus: latestDiagnostic?.status || "pending",
          lastDiagnosticId: latestDiagnostic?.id || null
        };
      });
      
      res.json(enrichedStudents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  // Get all cohorts with their students and coach info
  app.get("/api/cohorts", async (_req, res) => {
    try {
      const allCohorts = await storage.getAllCohorts();
      const allCoaches = await storage.getAllCoaches();
      
      // Enrich cohorts with student and coach data
      const enrichedCohorts = await Promise.all(allCohorts.map(async cohort => {
        const students = await storage.getCohortStudents(cohort.id);
        const coach = allCoaches.find(c => c.id === cohort.coachId || c.coachId === cohort.coachId);
        
        return {
          ...cohort,
          students: students.map(s => ({
            id: s.id,
            studentId: s.studentId,
            name: s.name,
            email: s.email
          })),
          coachName: coach?.name || "Unassigned",
          coachEmail: coach?.email || null
        };
      }));
      
      res.json(enrichedCohorts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cohorts" });
    }
  });

  // Get review queue with student and diagnostic details
  app.get("/api/review-queue", async (_req, res) => {
    try {
      const items = await storage.getReviewQueueItems();
      const allDiagnostics = await storage.getAllDiagnostics();
      const allStudents = await storage.getAllStudents();
      
      // Enrich review items with student and diagnostic data
      const enrichedItems = items.map(item => {
        const diagnostic = allDiagnostics.find(d => d.id === item.diagnosticId);
        const student = diagnostic ? allStudents.find(s => s.id === diagnostic.studentId) : null;
        
        return {
          ...item,
          studentName: student?.name || "Unknown",
          studentEmail: student?.email || "unknown@campus.edu",
          score: diagnostic?.composite || null,
          confidence: diagnostic?.confidence || null,
          rcScore: diagnostic?.rcScore100 || null,
          flScore: diagnostic?.flScore100 || null,
          dlScore: diagnostic?.dlScore || null
        };
      });
      
      res.json(enrichedItems);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch review queue" });
    }
  });

  // Get analytics data
  app.get("/api/analytics", async (_req, res) => {
    try {
      const allDiagnostics = await storage.getAllDiagnostics();
      const allCohorts = await storage.getAllCohorts();
      const allStudents = await storage.getAllStudents();

      // Calculate readiness distribution
      const distribution = [
        { range: "0-20", count: allDiagnostics.filter(d => (d.composite || 0) <= 20).length },
        { range: "21-40", count: allDiagnostics.filter(d => (d.composite || 0) > 20 && (d.composite || 0) <= 40).length },
        { range: "41-60", count: allDiagnostics.filter(d => (d.composite || 0) > 40 && (d.composite || 0) <= 60).length },
        { range: "61-80", count: allDiagnostics.filter(d => (d.composite || 0) > 60 && (d.composite || 0) <= 80).length },
        { range: "81-100", count: allDiagnostics.filter(d => (d.composite || 0) > 80).length },
      ];

      // Calculate completion funnel
      const totalInvited = allStudents.length || 100;
      const started = allDiagnostics.length;
      const completed = allDiagnostics.filter(d => d.status === "completed").length;
      const assigned = allCohorts.reduce((sum, c) => sum + 1, 0);

      const funnel = [
        { stage: "Invited to Diagnostic", count: totalInvited, percentage: 100 },
        { stage: "Started Diagnostic", count: started, percentage: Math.round((started / totalInvited) * 100) || 0 },
        { stage: "Completed All Sections", count: completed, percentage: Math.round((completed / totalInvited) * 100) || 0 },
        { stage: "Assigned to Cohort", count: assigned, percentage: Math.round((assigned / totalInvited) * 100) || 0 },
      ];

      // Cohort breakdown
      const cohortBreakdown = [
        { type: "GREEN", count: allCohorts.filter(c => c.cohortType === "GREEN").length },
        { type: "FluencyLab", count: allCohorts.filter(c => c.cohortType === "FluencyLab").length },
        { type: "ComprehensionLab", count: allCohorts.filter(c => c.cohortType === "ComprehensionLab").length },
        { type: "DigitalSkillsLab", count: allCohorts.filter(c => c.cohortType === "DigitalSkillsLab").length },
        { type: "RESCUE", count: allCohorts.filter(c => c.cohortType === "RESCUE").length },
      ];

      // Key metrics
      const completedDiagnostics = allDiagnostics.filter(d => d.status === "completed");
      const avgComposite = completedDiagnostics.length > 0
        ? Math.round(completedDiagnostics.reduce((sum, d) => sum + (d.composite || 0), 0) / completedDiagnostics.length)
        : 0;
      const highConfidence = completedDiagnostics.filter(d => (d.confidence || 0) >= 0.85).length;

      res.json({
        distribution,
        funnel,
        cohortBreakdown,
        metrics: {
          totalDiagnostics: allDiagnostics.length,
          completedDiagnostics: completedDiagnostics.length,
          avgComposite,
          highConfidenceRate: completedDiagnostics.length > 0 
            ? Math.round((highConfidence / completedDiagnostics.length) * 100) 
            : 0,
          totalCohorts: allCohorts.length,
          activeCohorts: allCohorts.filter(c => c.status === "scheduled" || c.status === "filled").length,
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // ============================================
  // PASSAGE MANAGEMENT
  // ============================================

  // Seed a default passage if none exists
  app.post("/api/passages/seed", async (_req, res) => {
    try {
      const existing = await storage.getPassageByPassageId("passage_1");
      if (existing) {
        return res.json({ message: "Passage already exists", passage: existing });
      }

      const passage = await storage.createPassage({
        passageId: "passage_1",
        title: "The Power of Digital Literacy",
        content: `In today's rapidly evolving technological landscape, digital literacy has become as fundamental as reading and writing. Digital literacy encompasses the ability to find, evaluate, create, and communicate information using digital technologies. It goes beyond simply knowing how to use a computer or smartphone; it involves understanding how to navigate the digital world effectively and responsibly.

The importance of digital literacy in education cannot be overstated. Students who develop strong digital skills are better prepared for the modern workforce, where technology plays a central role in nearly every industry. From healthcare to finance, manufacturing to creative arts, professionals must be able to use digital tools to collaborate, solve problems, and innovate.

Moreover, digital literacy is essential for civic participation in the 21st century. Citizens need to be able to access and evaluate online information critically, distinguish between reliable and unreliable sources, and engage in digital discourse responsibly. Without these skills, individuals are at risk of falling prey to misinformation and being excluded from important conversations happening in digital spaces.

Educational institutions have a responsibility to ensure that all students have the opportunity to develop digital literacy skills. This includes providing access to technology, integrating digital tools into the curriculum, and teaching students how to use technology safely and ethically. By prioritizing digital literacy, schools can help bridge the digital divide and prepare students for success in an increasingly connected world.`,
        gradeLevel: "8-10",
        wordCount: 238,
        comprehensionPrompts: [
          {
            id: "q1",
            question: "According to the passage, what does digital literacy involve beyond knowing how to use devices?",
            options: [
              "Playing video games professionally",
              "Understanding how to navigate the digital world effectively and responsibly",
              "Creating social media accounts",
              "Memorizing keyboard shortcuts"
            ],
            correctAnswer: "Understanding how to navigate the digital world effectively and responsibly"
          },
          {
            id: "q2",
            question: "Why is digital literacy important for civic participation?",
            options: [
              "It helps people vote online",
              "It allows citizens to access and evaluate online information critically",
              "It makes people more popular on social media",
              "It is required by law"
            ],
            correctAnswer: "It allows citizens to access and evaluate online information critically"
          },
          {
            id: "q3",
            question: "What responsibility do educational institutions have regarding digital literacy?",
            options: [
              "Banning all technology from classrooms",
              "Only teaching computer programming",
              "Providing access to technology and teaching students to use it safely and ethically",
              "Requiring students to buy their own devices"
            ],
            correctAnswer: "Providing access to technology and teaching students to use it safely and ethically"
          }
        ]
      });

      res.json({ message: "Passage seeded successfully", passage });
    } catch (error) {
      res.status(500).json({ error: "Failed to seed passage" });
    }
  });

  // Get all passages
  app.get("/api/passages", async (_req, res) => {
    try {
      const allPassages = await storage.getAllPassages();
      res.json(allPassages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch passages" });
    }
  });

  // ============================================
  // DATA EXPORT API (JSON for spreadsheet import)
  // ============================================

  // Export all diagnostic data in spreadsheet-friendly format
  app.get("/api/export/diagnostics", async (_req, res) => {
    try {
      const allDiagnostics = await storage.getAllDiagnostics();
      const allStudents = await storage.getAllStudents();
      const allCohorts = await storage.getAllCohorts();
      const allPassages = await storage.getAllPassages();

      // Create lookup maps
      const studentMap = new Map(allStudents.map(s => [s.id, s]));
      const passageMap = new Map(allPassages.map(p => [p.id, p]));
      
      // Get cohort assignments for each student
      const studentCohortMap = new Map<string, any>();
      for (const cohort of allCohorts) {
        const cohortStudents = await storage.getCohortStudents(cohort.id);
        for (const student of cohortStudents) {
          studentCohortMap.set(student.id, cohort);
        }
      }

      // Build export data with flat structure and proper labels
      const exportData = allDiagnostics.map(diagnostic => {
        const student = studentMap.get(diagnostic.studentId);
        const passage = diagnostic.passageId ? passageMap.get(diagnostic.passageId) : null;
        const cohort = student ? studentCohortMap.get(student.id) : null;

        // Parse comprehension answers if they exist
        const comprehensionAnswers = diagnostic.comprehensionAnswers as any[] || [];
        const dlTaskResults = diagnostic.dlTaskResults as any[] || [];

        return {
          // === STUDENT INFORMATION ===
          "Student ID": student?.studentId || "",
          "Student Name": student?.name || "",
          "Student Email": student?.email || "",
          "Program": student?.program || "",
          "Time Zone": student?.timeZone || "",
          "ESL Flag": student?.eslFlag ? "Yes" : "No",
          "LMS ID": student?.lmsId || "",

          // === DIAGNOSTIC METADATA ===
          "Diagnostic ID": diagnostic.id,
          "Submission Date": diagnostic.submissionTs ? new Date(diagnostic.submissionTs).toISOString() : "",
          "Status": diagnostic.status || "",
          "Recording Consent": diagnostic.recordingConsent ? "Yes" : "No",
          "Consent Timestamp": diagnostic.consentTs ? new Date(diagnostic.consentTs).toISOString() : "",

          // === PASSAGE INFORMATION ===
          "Passage ID": passage?.passageId || "",
          "Passage Title": passage?.title || "",
          "Passage Grade Level": passage?.gradeLevel || "",
          "Passage Word Count": passage?.wordCount || "",

          // === READING COMPREHENSION RESPONSES ===
          "Student Summary Response": diagnostic.studentSummary || "",
          "Comprehension Q1 Answer": comprehensionAnswers[0]?.answer || "",
          "Comprehension Q1 Correct": comprehensionAnswers[0]?.isCorrect ? "Yes" : "No",
          "Comprehension Q2 Answer": comprehensionAnswers[1]?.answer || "",
          "Comprehension Q2 Correct": comprehensionAnswers[1]?.isCorrect ? "Yes" : "No",
          "Comprehension Q3 Answer": comprehensionAnswers[2]?.answer || "",
          "Comprehension Q3 Correct": comprehensionAnswers[2]?.isCorrect ? "Yes" : "No",

          // === READING COMPREHENSION SCORES ===
          "RC Score (0-4 Rubric)": diagnostic.rcScoreRaw ?? "",
          "RC Score (0-100)": diagnostic.rcScore100 ?? "",
          "RC Scoring Rationale": diagnostic.rcRationale || "",
          "RC Model Summary": diagnostic.rcModelSummary || "",

          // === ORAL READING FLUENCY RESPONSES ===
          "Audio Recording URL": diagnostic.audioUrl || "",
          "Audio Duration (seconds)": diagnostic.audioDuration ?? "",
          "Transcript": diagnostic.transcript || "",
          "Transcript URL": diagnostic.transcriptUrl || "",

          // === ORAL READING FLUENCY SCORES ===
          "FL Words Per Minute": diagnostic.flWpm ?? "",
          "FL Words Correct": diagnostic.flWordsCorrect ?? "",
          "FL Substitutions": diagnostic.flSubstitutions ?? "",
          "FL Omissions": diagnostic.flOmissions ?? "",
          "FL Pronunciation Score": diagnostic.flPronunciationScore ?? "",
          "FL Prosody Score": diagnostic.flProsodyScore ?? "",
          "FL Score (0-100)": diagnostic.flScore100 ?? "",

          // === DIGITAL LITERACY RESPONSES ===
          "DL Task 1 (Sort Inbox) Completed": dlTaskResults.find((t: any) => t.taskId === "sort_inbox")?.completed ? "Yes" : "No",
          "DL Task 1 Score": dlTaskResults.find((t: any) => t.taskId === "sort_inbox")?.score ?? "",
          "DL Task 2 (Evaluate Source) Completed": dlTaskResults.find((t: any) => t.taskId === "evaluate_source")?.completed ? "Yes" : "No",
          "DL Task 2 Score": dlTaskResults.find((t: any) => t.taskId === "evaluate_source")?.score ?? "",
          "DL Task 3 (Cloud Document) Completed": dlTaskResults.find((t: any) => t.taskId === "cloud_document")?.completed ? "Yes" : "No",
          "DL Task 3 Score": dlTaskResults.find((t: any) => t.taskId === "cloud_document")?.score ?? "",

          // === DIGITAL LITERACY SCORES ===
          "DL Score (0-100)": diagnostic.dlScore ?? "",

          // === COMPOSITE SCORES ===
          "Composite Score (0-100)": diagnostic.composite ?? "",
          "Confidence Level": diagnostic.confidence ?? "",

          // === AI FEEDBACK ===
          "Micro Tips": diagnostic.microTips ? JSON.stringify(diagnostic.microTips) : "",
          "Pronunciation Drills": diagnostic.pronunciationDrills ? JSON.stringify(diagnostic.pronunciationDrills) : "",

          // === COHORT ASSIGNMENT ===
          "Assigned Cohort ID": cohort?.cohortId || "",
          "Cohort Type": cohort?.cohortType || "",
          "Cohort Status": cohort?.status || "",
          "Meeting Time": cohort?.meetingTime ? new Date(cohort.meetingTime).toISOString() : "",
          "Meeting Link": cohort?.meetingLink || "",

          // === PROCESSING INFO ===
          "Processing Error": diagnostic.processingError || "",
          "Created At": diagnostic.createdAt ? new Date(diagnostic.createdAt).toISOString() : ""
        };
      });

      // Return with metadata
      res.json({
        exportDate: new Date().toISOString(),
        recordCount: exportData.length,
        columns: exportData.length > 0 ? Object.keys(exportData[0]) : [],
        data: exportData
      });

    } catch (error) {
      console.error("Export error:", error);
      res.status(500).json({ error: "Failed to export diagnostics" });
    }
  });

  // Export students summary with cohort assignments
  app.get("/api/export/students", async (_req, res) => {
    try {
      const allStudents = await storage.getAllStudents();
      const allCohorts = await storage.getAllCohorts();
      const allDiagnostics = await storage.getAllDiagnostics();

      // Create lookup maps
      const studentDiagnosticMap = new Map<string, any>();
      for (const d of allDiagnostics) {
        if (!studentDiagnosticMap.has(d.studentId) || 
            (d.status === "completed" && studentDiagnosticMap.get(d.studentId)?.status !== "completed")) {
          studentDiagnosticMap.set(d.studentId, d);
        }
      }

      // Get cohort assignments
      const studentCohortMap = new Map<string, any>();
      for (const cohort of allCohorts) {
        const cohortStudents = await storage.getCohortStudents(cohort.id);
        for (const student of cohortStudents) {
          studentCohortMap.set(student.id, cohort);
        }
      }

      const exportData = allStudents.map(student => {
        const diagnostic = studentDiagnosticMap.get(student.id);
        const cohort = studentCohortMap.get(student.id);

        return {
          // === STUDENT INFORMATION ===
          "Student ID": student.studentId,
          "Full Name": student.name,
          "Email": student.email,
          "Program": student.program || "",
          "Time Zone": student.timeZone || "",
          "ESL Flag": student.eslFlag ? "Yes" : "No",
          "LMS ID": student.lmsId || "",
          "Availability": student.availability ? student.availability.join("; ") : "",
          "Registration Date": student.createdAt ? new Date(student.createdAt).toISOString() : "",

          // === DIAGNOSTIC STATUS ===
          "Diagnostic Status": diagnostic?.status || "Not Started",
          "Diagnostic Date": diagnostic?.submissionTs ? new Date(diagnostic.submissionTs).toISOString() : "",

          // === READINESS SCORES ===
          "Reading Comprehension Score": diagnostic?.rcScore100 ?? "",
          "Oral Fluency Score": diagnostic?.flScore100 ?? "",
          "Digital Literacy Score": diagnostic?.dlScore ?? "",
          "Composite Score": diagnostic?.composite ?? "",
          "Confidence Level": diagnostic?.confidence ?? "",

          // === COHORT ASSIGNMENT ===
          "Cohort Type": cohort?.cohortType || "Not Assigned",
          "Cohort ID": cohort?.cohortId || "",
          "Cohort Status": cohort?.status || "",
          "Meeting Link": cohort?.meetingLink || ""
        };
      });

      res.json({
        exportDate: new Date().toISOString(),
        recordCount: exportData.length,
        columns: exportData.length > 0 ? Object.keys(exportData[0]) : [],
        data: exportData
      });

    } catch (error) {
      console.error("Export error:", error);
      res.status(500).json({ error: "Failed to export students" });
    }
  });

  // Export cohorts summary
  app.get("/api/export/cohorts", async (_req, res) => {
    try {
      const allCohorts = await storage.getAllCohorts();
      const allCoaches = await storage.getAllCoaches();

      const coachMap = new Map(allCoaches.map(c => [c.id, c]));

      const exportData = await Promise.all(allCohorts.map(async (cohort) => {
        const students = await storage.getCohortStudents(cohort.id);
        const coach = cohort.coachId ? coachMap.get(cohort.coachId) : null;

        return {
          // === COHORT INFORMATION ===
          "Cohort ID": cohort.cohortId,
          "Cohort Type": cohort.cohortType,
          "Status": cohort.status,
          "Created Date": cohort.createdAt ? new Date(cohort.createdAt).toISOString() : "",

          // === COACH INFORMATION ===
          "Coach ID": coach?.coachId || "",
          "Coach Name": coach?.name || "",
          "Coach Email": coach?.email || "",

          // === MEETING INFORMATION ===
          "Meeting Time": cohort.meetingTime ? new Date(cohort.meetingTime).toISOString() : "",
          "Meeting Link": cohort.meetingLink || "",
          "Meeting ID": cohort.meetingId || "",
          "LMS Group ID": cohort.lmsGroupId || "",

          // === STUDENTS ===
          "Student Count": students.length,
          "Student Names": students.map(s => s.name).join("; "),
          "Student Emails": students.map(s => s.email).join("; "),
          "Student IDs": students.map(s => s.studentId).join("; "),

          // === AGENDA ===
          "Suggested Agenda": cohort.suggestedAgenda || ""
        };
      }));

      res.json({
        exportDate: new Date().toISOString(),
        recordCount: exportData.length,
        columns: exportData.length > 0 ? Object.keys(exportData[0]) : [],
        data: exportData
      });

    } catch (error) {
      console.error("Export error:", error);
      res.status(500).json({ error: "Failed to export cohorts" });
    }
  });
}

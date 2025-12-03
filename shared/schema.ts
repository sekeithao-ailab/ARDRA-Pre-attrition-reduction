import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Students table - core entity for learners
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  program: text("program"),
  timeZone: text("time_zone").default("America/New_York"),
  eslFlag: boolean("esl_flag").default(false),
  lmsId: text("lms_id"),
  availability: text("availability").array(),
  demographics: jsonb("demographics"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const studentsRelations = relations(students, ({ many }) => ({
  diagnostics: many(diagnostics),
  cohortAssignments: many(cohortStudents),
  experimentAssignments: many(experimentAssignments),
}));

// Coaches table
export const coaches = pgTable("coaches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  coachId: varchar("coach_id").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  capacity: integer("capacity").default(10),
  timeZone: text("time_zone").default("America/New_York"),
  skills: text("skills").array(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const coachesRelations = relations(coaches, ({ many }) => ({
  cohorts: many(cohorts),
}));

// Reading passages for diagnostics
export const passages = pgTable("passages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  passageId: varchar("passage_id").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  gradeLevel: text("grade_level"),
  wordCount: integer("word_count"),
  comprehensionPrompts: jsonb("comprehension_prompts"), // Array of questions
  createdAt: timestamp("created_at").defaultNow(),
});

// Diagnostics - assessment results
export const diagnostics = pgTable("diagnostics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  passageId: varchar("passage_id").references(() => passages.id),
  submissionTs: timestamp("submission_ts").defaultNow(),
  
  // Reading Comprehension scores
  rcScoreRaw: integer("rc_score_raw"), // 0-4 rubric
  rcScore100: real("rc_score_100"), // 0-100
  rcRationale: text("rc_rationale"),
  rcModelSummary: text("rc_model_summary"),
  studentSummary: text("student_summary"),
  comprehensionAnswers: jsonb("comprehension_answers"),
  
  // Fluency scores
  flWpm: real("fl_wpm"),
  flWordsCorrect: real("fl_words_correct"),
  flSubstitutions: integer("fl_substitutions"),
  flOmissions: integer("fl_omissions"),
  flPronunciationScore: real("fl_pronunciation_score"),
  flProsodyScore: real("fl_prosody_score"),
  flScore100: real("fl_score_100"),
  flMetrics: jsonb("fl_metrics"),
  
  // Digital Literacy scores
  dlScore: real("dl_score"),
  dlTaskResults: jsonb("dl_task_results"),
  
  // Composite
  composite: real("composite"),
  confidence: real("confidence"),
  
  // Audio
  audioUrl: text("audio_url"),
  audioDuration: integer("audio_duration"),
  transcriptUrl: text("transcript_url"),
  transcript: text("transcript"),
  
  // LLM feedback
  microTips: jsonb("micro_tips"),
  pronunciationDrills: jsonb("pronunciation_drills"),
  
  // Status
  status: text("status").default("pending"), // pending, processing, completed, error
  processingError: text("processing_error"),
  
  // Consent
  recordingConsent: boolean("recording_consent").default(false),
  consentTs: timestamp("consent_ts"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const diagnosticsRelations = relations(diagnostics, ({ one }) => ({
  student: one(students, {
    fields: [diagnostics.studentId],
    references: [students.id],
  }),
  passage: one(passages, {
    fields: [diagnostics.passageId],
    references: [passages.id],
  }),
}));

// Cohorts - grouped learning sessions
export const cohorts = pgTable("cohorts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cohortId: varchar("cohort_id").notNull().unique(),
  cohortType: text("cohort_type").notNull(), // GREEN, RESCUE, FluencyLab, ComprehensionLab, DigitalSkillsLab
  coachId: varchar("coach_id").references(() => coaches.id),
  meetingTime: timestamp("meeting_time"),
  meetingLink: text("meeting_link"),
  meetingId: text("meeting_id"),
  lmsGroupId: text("lms_group_id"),
  status: text("status").default("scheduled"), // scheduled, filled, complete, canceled
  suggestedAgenda: jsonb("suggested_agenda"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cohortsRelations = relations(cohorts, ({ one, many }) => ({
  coach: one(coaches, {
    fields: [cohorts.coachId],
    references: [coaches.id],
  }),
  students: many(cohortStudents),
  attendance: many(attendance),
}));

// Junction table for cohort-student relationships
export const cohortStudents = pgTable("cohort_students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cohortId: varchar("cohort_id").notNull().references(() => cohorts.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  assignedAt: timestamp("assigned_at").defaultNow(),
});

export const cohortStudentsRelations = relations(cohortStudents, ({ one }) => ({
  cohort: one(cohorts, {
    fields: [cohortStudents.cohortId],
    references: [cohorts.id],
  }),
  student: one(students, {
    fields: [cohortStudents.studentId],
    references: [students.id],
  }),
}));

// Attendance tracking
export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cohortId: varchar("cohort_id").notNull().references(() => cohorts.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  joinedAt: timestamp("joined_at"),
  leftAt: timestamp("left_at"),
  durationMinutes: integer("duration_minutes"),
  attended: boolean("attended").default(false),
});

// Audit logs
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  actorId: varchar("actor_id"),
  actorType: text("actor_type"), // student, coach, admin, system
  action: text("action").notNull(),
  target: text("target"),
  targetId: varchar("target_id"),
  details: jsonb("details"),
  ts: timestamp("ts").defaultNow(),
});

// Human-in-the-loop review queue
export const reviewQueue = pgTable("review_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  diagnosticId: varchar("diagnostic_id").notNull().references(() => diagnostics.id),
  reviewType: text("review_type").notNull(), // low_confidence, transcript_error, manual_request
  priority: text("priority").default("medium"), // high, medium, low
  status: text("status").default("pending"), // pending, in_review, completed, dismissed
  assignedTo: varchar("assigned_to"),
  notes: text("notes"),
  resolution: text("resolution"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const reviewQueueRelations = relations(reviewQueue, ({ one }) => ({
  diagnostic: one(diagnostics, {
    fields: [reviewQueue.diagnosticId],
    references: [diagnostics.id],
  }),
}));

// Experiment assignments for A/B testing
export const experimentAssignments = pgTable("experiment_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  experimentId: text("experiment_id").notNull(),
  arm: text("arm").notNull(), // treatment, control
  strata: text("strata"),
  assignedTs: timestamp("assigned_ts").defaultNow(),
});

export const experimentAssignmentsRelations = relations(experimentAssignments, ({ one }) => ({
  student: one(students, {
    fields: [experimentAssignments.studentId],
    references: [students.id],
  }),
}));

// LMS Groups (mocked)
export const lmsGroups = pgTable("lms_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lmsGroupId: varchar("lms_group_id").notNull().unique(),
  cohortId: varchar("cohort_id").references(() => cohorts.id),
  courseId: text("course_id"),
  groupName: text("group_name"),
  studentIds: text("student_ids").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Zoom Meetings (mocked)
export const zoomMeetings = pgTable("zoom_meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull().unique(),
  cohortId: varchar("cohort_id").references(() => cohorts.id),
  coachId: varchar("coach_id"),
  meetingLink: text("meeting_link"),
  startTime: timestamp("start_time"),
  durationMinutes: integer("duration_minutes").default(30),
  topic: text("topic"),
  recordingUrl: text("recording_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Users table for authentication (coaches/admins)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").default("coach"), // coach, admin
  coachId: varchar("coach_id").references(() => coaches.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertStudentSchema = createInsertSchema(students).omit({ id: true, createdAt: true });
export const insertCoachSchema = createInsertSchema(coaches).omit({ id: true, createdAt: true });
export const insertPassageSchema = createInsertSchema(passages).omit({ id: true, createdAt: true });
export const insertDiagnosticSchema = createInsertSchema(diagnostics).omit({ id: true, createdAt: true });
export const insertCohortSchema = createInsertSchema(cohorts).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true });

// Types
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Coach = typeof coaches.$inferSelect;
export type InsertCoach = z.infer<typeof insertCoachSchema>;
export type Passage = typeof passages.$inferSelect;
export type InsertPassage = z.infer<typeof insertPassageSchema>;
export type Diagnostic = typeof diagnostics.$inferSelect;
export type InsertDiagnostic = z.infer<typeof insertDiagnosticSchema>;
export type Cohort = typeof cohorts.$inferSelect;
export type InsertCohort = z.infer<typeof insertCohortSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type ReviewQueueItem = typeof reviewQueue.$inferSelect;
export type ExperimentAssignment = typeof experimentAssignments.$inferSelect;
export type Attendance = typeof attendance.$inferSelect;
export type LmsGroup = typeof lmsGroups.$inferSelect;
export type ZoomMeeting = typeof zoomMeetings.$inferSelect;

// API types for cohorting
export const readinessProfileSchema = z.object({
  RC: z.number().min(0).max(100),
  FL: z.number().min(0).max(100),
  DL: z.number().min(0).max(100),
  composite: z.number().min(0).max(100),
});

export type ReadinessProfile = z.infer<typeof readinessProfileSchema>;

export const assignCohortsRequestSchema = z.object({
  students: z.array(z.object({
    student_id: z.string(),
    name: z.string(),
    email: z.string(),
    program: z.string().optional(),
    time_zone: z.string().optional(),
    availability: z.array(z.string()).optional(),
    esl_flag: z.boolean().optional(),
    readiness: readinessProfileSchema,
  })),
  coaches: z.array(z.object({
    coach_id: z.string(),
    capacity: z.number(),
    time_zone: z.string().optional(),
    skills: z.array(z.string()).optional(),
  })).optional(),
  params: z.object({
    red_threshold: z.number().default(65),
    green_threshold: z.number().default(85),
    max_cohort_size: z.number().default(4),
  }).optional(),
});

export type AssignCohortsRequest = z.infer<typeof assignCohortsRequestSchema>;

export const diagnosticSubmitSchema = z.object({
  student_id: z.string(),
  passage_id: z.string(),
  summary: z.string(),
  comprehension_answers: z.array(z.object({
    question_id: z.string(),
    answer: z.string(),
  })).optional(),
  audio_base64: z.string().optional(),
  audio_duration: z.number().optional(),
  digital_task_results: z.array(z.object({
    task_id: z.string(),
    success: z.boolean(),
    time_taken: z.number().optional(),
  })).optional(),
  recording_consent: z.boolean(),
});

export type DiagnosticSubmit = z.infer<typeof diagnosticSubmitSchema>;

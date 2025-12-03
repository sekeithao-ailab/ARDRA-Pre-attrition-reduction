// Database Storage Implementation for ARDRA
// Reference: javascript_database blueprint
import { 
  students, 
  coaches, 
  passages, 
  diagnostics, 
  cohorts, 
  cohortStudents,
  attendance,
  auditLogs,
  reviewQueue,
  experimentAssignments,
  lmsGroups,
  zoomMeetings,
  users,
  type Student,
  type InsertStudent,
  type Coach,
  type InsertCoach,
  type Passage,
  type InsertPassage,
  type Diagnostic,
  type InsertDiagnostic,
  type Cohort,
  type InsertCohort,
  type User,
  type InsertUser,
  type ReviewQueueItem,
  type LmsGroup,
  type ZoomMeeting,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, lt, desc, asc } from "drizzle-orm";

export interface IStorage {
  // Students
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByStudentId(studentId: string): Promise<Student | undefined>;
  getStudentByEmail(email: string): Promise<Student | undefined>;
  getAllStudents(): Promise<Student[]>;
  createStudent(data: InsertStudent): Promise<Student>;
  updateStudent(id: string, data: Partial<InsertStudent>): Promise<Student | undefined>;

  // Coaches
  getCoach(id: string): Promise<Coach | undefined>;
  getCoachByCoachId(coachId: string): Promise<Coach | undefined>;
  getAllCoaches(): Promise<Coach[]>;
  createCoach(data: InsertCoach): Promise<Coach>;

  // Passages
  getPassage(id: string): Promise<Passage | undefined>;
  getPassageByPassageId(passageId: string): Promise<Passage | undefined>;
  getAllPassages(): Promise<Passage[]>;
  createPassage(data: InsertPassage): Promise<Passage>;

  // Diagnostics
  getDiagnostic(id: string): Promise<Diagnostic | undefined>;
  getDiagnosticsByStudent(studentId: string): Promise<Diagnostic[]>;
  getAllDiagnostics(): Promise<Diagnostic[]>;
  createDiagnostic(data: InsertDiagnostic): Promise<Diagnostic>;
  updateDiagnostic(id: string, data: Partial<InsertDiagnostic>): Promise<Diagnostic | undefined>;

  // Cohorts
  getCohort(id: string): Promise<Cohort | undefined>;
  getCohortByCohortId(cohortId: string): Promise<Cohort | undefined>;
  getAllCohorts(): Promise<Cohort[]>;
  createCohort(data: InsertCohort): Promise<Cohort>;
  updateCohort(id: string, data: Partial<InsertCohort>): Promise<Cohort | undefined>;
  assignStudentToCohort(cohortId: string, studentId: string): Promise<void>;
  getCohortStudents(cohortId: string): Promise<Student[]>;

  // Review Queue
  getReviewQueueItems(): Promise<ReviewQueueItem[]>;
  createReviewQueueItem(diagnosticId: string, reviewType: string, priority: string): Promise<ReviewQueueItem>;
  updateReviewQueueItem(id: string, data: Partial<ReviewQueueItem>): Promise<ReviewQueueItem | undefined>;

  // LMS Groups
  createLmsGroup(cohortId: string, courseId: string, studentIds: string[], groupName: string): Promise<LmsGroup>;
  getLmsGroup(lmsGroupId: string): Promise<LmsGroup | undefined>;

  // Zoom Meetings
  createZoomMeeting(cohortId: string, coachId: string, startTime: Date, durationMinutes: number): Promise<ZoomMeeting>;
  getZoomMeeting(meetingId: string): Promise<ZoomMeeting | undefined>;

  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(data: InsertUser): Promise<User>;

  // Audit Logs
  createAuditLog(actorId: string, actorType: string, action: string, target?: string, targetId?: string, details?: any): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Students
  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || undefined;
  }

  async getStudentByStudentId(studentId: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.studentId, studentId));
    return student || undefined;
  }

  async getStudentByEmail(email: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.email, email));
    return student || undefined;
  }

  async getAllStudents(): Promise<Student[]> {
    return db.select().from(students).orderBy(desc(students.createdAt));
  }

  async createStudent(data: InsertStudent): Promise<Student> {
    const [student] = await db.insert(students).values(data).returning();
    return student;
  }

  async updateStudent(id: string, data: Partial<InsertStudent>): Promise<Student | undefined> {
    const [updated] = await db.update(students).set(data).where(eq(students.id, id)).returning();
    return updated || undefined;
  }

  // Coaches
  async getCoach(id: string): Promise<Coach | undefined> {
    const [coach] = await db.select().from(coaches).where(eq(coaches.id, id));
    return coach || undefined;
  }

  async getCoachByCoachId(coachId: string): Promise<Coach | undefined> {
    const [coach] = await db.select().from(coaches).where(eq(coaches.coachId, coachId));
    return coach || undefined;
  }

  async getAllCoaches(): Promise<Coach[]> {
    return db.select().from(coaches);
  }

  async createCoach(data: InsertCoach): Promise<Coach> {
    const [coach] = await db.insert(coaches).values(data).returning();
    return coach;
  }

  // Passages
  async getPassage(id: string): Promise<Passage | undefined> {
    const [passage] = await db.select().from(passages).where(eq(passages.id, id));
    return passage || undefined;
  }

  async getPassageByPassageId(passageId: string): Promise<Passage | undefined> {
    const [passage] = await db.select().from(passages).where(eq(passages.passageId, passageId));
    return passage || undefined;
  }

  async getAllPassages(): Promise<Passage[]> {
    return db.select().from(passages);
  }

  async createPassage(data: InsertPassage): Promise<Passage> {
    const [passage] = await db.insert(passages).values(data).returning();
    return passage;
  }

  // Diagnostics
  async getDiagnostic(id: string): Promise<Diagnostic | undefined> {
    const [diagnostic] = await db.select().from(diagnostics).where(eq(diagnostics.id, id));
    return diagnostic || undefined;
  }

  async getDiagnosticsByStudent(studentId: string): Promise<Diagnostic[]> {
    return db.select().from(diagnostics).where(eq(diagnostics.studentId, studentId)).orderBy(desc(diagnostics.createdAt));
  }

  async getAllDiagnostics(): Promise<Diagnostic[]> {
    return db.select().from(diagnostics).orderBy(desc(diagnostics.createdAt));
  }

  async createDiagnostic(data: InsertDiagnostic): Promise<Diagnostic> {
    const [diagnostic] = await db.insert(diagnostics).values(data).returning();
    return diagnostic;
  }

  async updateDiagnostic(id: string, data: Partial<InsertDiagnostic>): Promise<Diagnostic | undefined> {
    const [updated] = await db.update(diagnostics).set(data).where(eq(diagnostics.id, id)).returning();
    return updated || undefined;
  }

  // Cohorts
  async getCohort(id: string): Promise<Cohort | undefined> {
    const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, id));
    return cohort || undefined;
  }

  async getCohortByCohortId(cohortId: string): Promise<Cohort | undefined> {
    const [cohort] = await db.select().from(cohorts).where(eq(cohorts.cohortId, cohortId));
    return cohort || undefined;
  }

  async getAllCohorts(): Promise<Cohort[]> {
    return db.select().from(cohorts).orderBy(desc(cohorts.createdAt));
  }

  async createCohort(data: InsertCohort): Promise<Cohort> {
    const [cohort] = await db.insert(cohorts).values(data).returning();
    return cohort;
  }

  async updateCohort(id: string, data: Partial<InsertCohort>): Promise<Cohort | undefined> {
    const [updated] = await db.update(cohorts).set(data).where(eq(cohorts.id, id)).returning();
    return updated || undefined;
  }

  async assignStudentToCohort(cohortId: string, studentId: string): Promise<void> {
    await db.insert(cohortStudents).values({ cohortId, studentId });
  }

  async getCohortStudents(cohortId: string): Promise<Student[]> {
    const assignments = await db.select().from(cohortStudents).where(eq(cohortStudents.cohortId, cohortId));
    const studentResults: Student[] = [];
    for (const assignment of assignments) {
      const [student] = await db.select().from(students).where(eq(students.id, assignment.studentId));
      if (student) studentResults.push(student);
    }
    return studentResults;
  }

  // Review Queue
  async getReviewQueueItems(): Promise<ReviewQueueItem[]> {
    return db.select().from(reviewQueue).where(eq(reviewQueue.status, "pending")).orderBy(asc(reviewQueue.createdAt));
  }

  async createReviewQueueItem(diagnosticId: string, reviewType: string, priority: string): Promise<ReviewQueueItem> {
    const [item] = await db.insert(reviewQueue).values({ diagnosticId, reviewType, priority }).returning();
    return item;
  }

  async updateReviewQueueItem(id: string, data: Partial<ReviewQueueItem>): Promise<ReviewQueueItem | undefined> {
    const [updated] = await db.update(reviewQueue).set(data).where(eq(reviewQueue.id, id)).returning();
    return updated || undefined;
  }

  // LMS Groups
  async createLmsGroup(cohortId: string, courseId: string, studentIds: string[], groupName: string): Promise<LmsGroup> {
    const lmsGroupId = `lms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const [group] = await db.insert(lmsGroups).values({
      lmsGroupId,
      cohortId,
      courseId,
      groupName,
      studentIds
    }).returning();
    return group;
  }

  async getLmsGroup(lmsGroupId: string): Promise<LmsGroup | undefined> {
    const [group] = await db.select().from(lmsGroups).where(eq(lmsGroups.lmsGroupId, lmsGroupId));
    return group || undefined;
  }

  // Zoom Meetings
  async createZoomMeeting(cohortId: string, coachId: string, startTime: Date, durationMinutes: number): Promise<ZoomMeeting> {
    const meetingId = `zm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const meetingLink = `https://zoom.us/j/${Math.random().toString().substr(2, 10)}`;
    
    const [meeting] = await db.insert(zoomMeetings).values({
      meetingId,
      cohortId,
      coachId,
      meetingLink,
      startTime,
      durationMinutes,
      topic: `ARDRA Session - ${cohortId}`
    }).returning();
    return meeting;
  }

  async getZoomMeeting(meetingId: string): Promise<ZoomMeeting | undefined> {
    const [meeting] = await db.select().from(zoomMeetings).where(eq(zoomMeetings.meetingId, meetingId));
    return meeting || undefined;
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  // Audit Logs
  async createAuditLog(actorId: string, actorType: string, action: string, target?: string, targetId?: string, details?: any): Promise<void> {
    await db.insert(auditLogs).values({
      actorId,
      actorType,
      action,
      target,
      targetId,
      details
    });
  }
}

export const storage = new DatabaseStorage();

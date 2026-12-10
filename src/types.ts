export type Config = {
  attendanceThresholdPercent: number;
  warningBandPercent: number;
  timezone: string;
  demoToday: string;
  chatHelperEnabledByDefault: boolean;
  countedStates: string[];
};
export type Student = {
  id: string;
  displayName: string;
  programme: string;
  batch: string;
  term: string;
  persona: string;
};
export type Course = {
  id: string;
  code: string;
  title: string;
  faculty: string;
  term: string;
  credits: number;
  plannedSessions: number;
};
export type Session = {
  id: string;
  courseId: string;
  number: number;
  date: string;
  start: string;
  end: string;
  room: string;
  held: "held" | "scheduled" | "class-not-conducted";
};
export type AttendanceRecord = {
  sessionId: string;
  studentId: string;
  state: "present" | "absent" | "late" | "sanctioned-leave" | "not-marked";
  status: "provisional" | "final";
  recordedAt: string | null;
};
export type CourseAttendanceSummary = {
  courseId: string;
  heldSessions: number;
  recordedSessions: number;
  attendedSessions: number;
  percent: number | null;
  lastUpdated: string | null;
  status: "provisional" | "final" | "mixed";
  gap: boolean;
  alert: "none" | "near-threshold" | "below-threshold";
  sessionsNeededToStayAbove: number | null;
};
export type Query = {
  ref: string;
  courseId: string;
  sessionId: string;
  shownState: string;
  studentStatement: string;
  requestedAction: string;
  routedTo: string;
  timeline: { step: string; at: string }[];
};
export type LeaveRequest = {
  ref: string;
  type: string;
  from: string;
  to: string;
  reason: string;
  attachmentName?: string;
  approverRole: string;
  expectedTurnaround: string;
  status: string;
  timeline?: { step: string; at: string }[];
};
export type Announcement = {
  id: string;
  title: string;
  body: string;
  source: string;
  postedAt: string;
  read: boolean;
  courseId?: string;
};
export type HelpArticle = {
  id: string;
  title: string;
  body: string;
  sourceDoc: string;
  lastReviewed: string;
  keywords: string[];
  route: string;
};
export type DirectoryEntry = {
  need: string;
  whereItLives: string;
  howToGetThere: string;
  externalUrl?: string;
};

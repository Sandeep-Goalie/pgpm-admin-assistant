import type {
  Config,
  Session,
  AttendanceRecord,
  CourseAttendanceSummary,
} from "../types";
export function summarise(
  courseId: string,
  studentId: string,
  sessions: Session[],
  records: AttendanceRecord[],
  config: Config,
  range?: [string, string],
): CourseAttendanceSummary {
  const held = sessions.filter(
    (s) =>
      s.courseId === courseId &&
      s.held === "held" &&
      s.date <= config.demoToday &&
      (!range || (s.date >= range[0] && s.date <= range[1])),
  );
  const ids = new Set(held.map((s) => s.id));
  const marked = records.filter(
    (r) =>
      r.studentId === studentId &&
      ids.has(r.sessionId) &&
      r.state !== "not-marked" &&
      r.recordedAt,
  );
  const attended = marked.filter((r) =>
    config.countedStates.includes(r.state),
  ).length;
  const percent = marked.length ? (attended / marked.length) * 100 : null;
  const threshold = config.attendanceThresholdPercent;
  const alert =
    percent === null
      ? "none"
      : percent < threshold
        ? "below-threshold"
        : percent <= threshold + config.warningBandPercent
          ? "near-threshold"
          : "none";
  const statuses = new Set(marked.map((r) => r.status));
  const status =
    statuses.size > 1 ? "mixed" : marked[0]?.status || "provisional";
  const target = threshold / 100;
  const needed =
    percent === null || target >= 1
      ? null
      : Math.max(
          0,
          Math.ceil((target * marked.length - attended) / (1 - target) - 1e-9),
        );
  return {
    courseId,
    heldSessions: held.length,
    recordedSessions: marked.length,
    attendedSessions: attended,
    percent,
    lastUpdated:
      marked
        .map((r) => r.recordedAt!)
        .sort()
        .at(-1) || null,
    status,
    gap: marked.length < held.length,
    alert,
    sessionsNeededToStayAbove: needed,
  };
}
export function upcomingBuffer(
  attended: number,
  recorded: number,
  threshold: number,
) {
  return Math.max(
    0,
    Math.floor(attended / (threshold / 100) - recorded + 1e-9),
  );
}

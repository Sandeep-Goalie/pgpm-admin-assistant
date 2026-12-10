import { AttendanceChart } from "./AttendanceChart";
import { useFocusTrap } from "../lib/useFocusTrap";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Info,
  MapPin,
} from "lucide-react";
import { useApp } from "../context";
import { courses, sessions, records, config } from "../lib/data";
import { summarise } from "../lib/attendance";
import { timestamp, dateLabel } from "../lib/format";
import type { Course, Session } from "../types";
export const stateLabels: Record<string, string> = {
  present: "✓ Present",
  absent: "✕ Absent",
  late: "◷ Late",
  "sanctioned-leave": "ⓛ Sanctioned leave",
  "class-not-conducted": "⊘ Class Not Conducted",
  "not-marked": "? Attendance Not Marked",
  scheduled: "◷ Scheduled",
};
export function Chip({ state }: { state: string }) {
  return (
    <span className={`chip ${state}`}>
      {stateLabels[state] ||
        `${state === "final" ? "✓" : "◷"} ${state[0].toUpperCase() + state.slice(1)}`}
    </span>
  );
}
export function Legend() {
  return (
    <div className="legend" aria-label="Attendance state legend">
      {Object.keys(stateLabels)
        .filter((s) => s !== "scheduled")
        .map((s) => (
          <Chip key={s} state={s} />
        ))}
    </div>
  );
}
export function PolicyNote() {
  return (
    <Link className="policy-note" to="/help#calculation">
      <Info size={15} /> Example threshold ({config.attendanceThresholdPercent}
      %). The real figure comes from the approved PGPM attendance policy.
    </Link>
  );
}
export function Section({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="section-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function CourseCard({
  course,
  range,
}: {
  course: Course;
  range?: [string, string];
}) {
  const { state } = useApp();
  const s = summarise(course.id, state.studentId, sessions, records, config);
  const v = range
    ? summarise(course.id, state.studentId, sessions, records, config, range)
    : s;
  return (
    <article className={`course-card ${v.gap ? "has-gap" : ""}`}>
      <div className="course-top">
        <span className="eyebrow">{course.code}</span>
        <Chip state={v.status} />
      </div>
      <Link className="course-title" to={`/attendance/${course.id}`}>
        {course.title}
        <ArrowUpRight size={17} />
      </Link>
      <div className="attendance-visual">
        <AttendanceChart
          attended={v.attendedSessions}
          total={v.recordedSessions}
        />
        <div className="percentage">
          <strong>
            {v.percent === null
              ? v.heldSessions
                ? "Not recorded"
                : "No sessions yet"
              : Math.round(v.percent) + "%"}
          </strong>
          <span>
            {v.attendedSessions} attended / {v.recordedSessions} recorded
          </span>
          <small>◉ Attended · ○ Other marked records</small>
        </div>
      </div>
      <p className="completeness">
        {v.recordedSessions} of {v.heldSessions} held sessions recorded{" "}
        {v.gap && <span className="gap-label">◇ Gap to review</span>}
      </p>
      <p className="updated">
        <Clock3 size={13} /> Last updated {timestamp(v.lastUpdated)}
      </p>
      {v.gap && (
        <Link className="text-link" to={`/attendance/${course.id}`}>
          Review sessions
        </Link>
      )}
    </article>
  );
}
export function Alerts() {
  const { state, set } = useApp();
  const alerts = courses
    .map((c) => ({
      c,
      s: summarise(c.id, state.studentId, sessions, records, config),
    }))
    .filter((x) => x.s.alert !== "none");
  if (!state.alerts || !alerts.length) return null;
  return (
    <div className="alerts" aria-live="polite">
      {!state.explained && (
        <div className="explainer">
          <Info size={19} />
          <div>
            <strong>How alerts work</strong>
            <p>
              A timely nudge based on recorded sessions and an example policy.
              Check completeness before relying on a percentage.
            </p>
          </div>
          <button
            onClick={() => set({ explained: true })}
            aria-label="Dismiss alert explanation"
          >
            Got it
          </button>
        </div>
      )}
      {alerts.map(({ c, s }) => (
        <div key={c.id} className="alert-card">
          <span className="alert-icon">
            <Info size={20} />
          </span>
          <div>
            <strong>
              {c.title}: {Math.round(s.percent!)}% recorded attendance
            </strong>
            <p>
              {s.alert === "below-threshold"
                ? `Here's what you can do next: review unrecorded sessions, check leave eligibility or contact the Programme Office. Attending ${s.sessionsNeededToStayAbove} further held sessions would reach the example threshold under the example rule, if all are marked as attended.`
                : "You are close to the example threshold. Keep attending upcoming sessions and check that your records are complete."}
            </p>
            <div className="inline-links">
              <Link to={`/attendance/${c.id}`}>View sessions</Link>
              <Link to="/leave/new">Apply for leave</Link>
              <Link to={`/query/new?course=${c.id}`}>Raise a query</Link>
            </div>
            <PolicyNote />
          </div>
        </div>
      ))}
    </div>
  );
}
export function SessionCard({
  session,
  onOpen,
}: {
  session: Session;
  onOpen: (s: Session) => void;
}) {
  const c = courses.find((c) => c.id === session.courseId)!;
  const { state } = useApp();
  const r = records.find(
    (r) => r.sessionId === session.id && r.studentId === state.studentId,
  );
  return (
    <button className="session-card" onClick={() => onOpen(session)}>
      <span className="session-time">
        {session.start}
        <small>{session.end} IST</small>
      </span>
      <span className="session-info">
        <strong>{c.title}</strong>
        <span>
          <MapPin size={14} /> {session.room}
          <span className="faculty"> · {c.faculty}</span>
        </span>
        <small>
          Session {session.number} · {dateLabel(session.date)}
        </small>
      </span>
      <Chip
        state={
          session.held === "class-not-conducted"
            ? "class-not-conducted"
            : r?.state || "scheduled"
        }
      />
    </button>
  );
}
export function SessionDetail({
  session,
  close,
}: {
  session: Session;
  close: () => void;
}) {
  useFocusTrap(true, ".sheet", close);
  const c = courses.find((c) => c.id === session.courseId)!;
  const { state } = useApp();
  const isPresent = records.some(
    (r) =>
      r.sessionId === session.id &&
      r.studentId === state.studentId &&
      r.state === "present",
  );
  return (
    <div className="overlay" onClick={close}>
      <section
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="close"
          autoFocus
          onClick={close}
          aria-label="Close session details"
        >
          ×
        </button>
        <CalendarDays size={28} />
        <p className="eyebrow">
          Session {session.number} · Synthetic demo data
        </p>
        <h2 id="session-title">{c.title}</h2>
        <p>
          {dateLabel(session.date)} · {session.start} to {session.end} IST
        </p>
        <p>
          {session.room} · {c.faculty}
        </p>
        <Chip state={session.held} />
        <div className="stack">
          {isPresent ? (
            <button
              className="button"
              disabled
              title="This session is marked Present."
            >
              Raise a query: marked Present
            </button>
          ) : (
            <Link
              className="button primary"
              to={`/query/new?session=${session.id}`}
              onClick={close}
            >
              Raise a query
            </Link>
          )}
          <Link className="button" to={`/attendance/${c.id}`} onClick={close}>
            Course attendance detail
          </Link>
        </div>
      </section>
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Check size={24} />
      <p>{children}</p>
    </div>
  );
}

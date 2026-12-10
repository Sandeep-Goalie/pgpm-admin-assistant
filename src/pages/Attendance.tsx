import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { courses, sessions, records, config } from "../lib/data";
import { useApp } from "../context";
import { summarise } from "../lib/attendance";
import { timestamp, dateLabel } from "../lib/format";
import {
  CourseCard,
  Legend,
  PolicyNote,
  Chip,
  Section,
} from "../components/ui";
const periods: Record<string, [string, string]> = {
  term: ["2026-10-01", "2027-01-31"],
  november: ["2026-11-01", "2026-11-30"],
  week: ["2026-12-07", "2026-12-13"],
};
export default function Attendance() {
  const { courseId } = useParams();
  const { state } = useApp();
  const [period, setPeriod] = useState("term");
  const range = periods[period];
  const course = courses.find((c) => c.id === courseId);
  if (course) {
    const s = summarise(course.id, state.studentId, sessions, records, config);
    return (
      <>
        <Link className="text-link" to="/attendance">
          Attendance (all courses)
        </Link>
        <div className="page-intro">
          <div>
            <span className="eyebrow">{course.code}</span>
            <h1>Course attendance detail</h1>
            <p>
              {course.title} · {course.faculty}
            </p>
          </div>
          <Link className="button" to={`/query/new?course=${course.id}`}>
            Raise a query
          </Link>
        </div>
        <Section
          title={`${s.recordedSessions} of ${s.heldSessions} held sessions recorded`}
        >
          <div className="detail-summary">
            <strong>
              {s.percent === null
                ? "No sessions yet"
                : s.percent.toFixed(1) + "%"}
            </strong>
            <Chip state={s.status} />
            {s.gap && <span className="gap-label">◇ Gap to review</span>}
          </div>
          <p>
            Last updated {timestamp(s.lastUpdated)}.{" "}
            {s.gap
              ? "The cause of this gap is not established. Request a review of the relevant records."
              : "The held sessions have marked records in this synthetic snapshot."}
          </p>
          <div className="progress">
            <i
              style={{
                width: `${s.heldSessions ? (s.recordedSessions / s.heldSessions) * 100 : 0}%`,
              }}
            />
          </div>
          <p>
            {s.sessionsNeededToStayAbove
              ? `Under the example counting rule, ${s.sessionsNeededToStayAbove} further attended and recorded sessions would reach the example threshold.`
              : "Continue attending upcoming sessions and checking record completeness."}
          </p>
          <PolicyNote />
          <div className="inline-links">
            <Link to="/leave/new">Apply for leave</Link>
            <Link to="/help#calculation">What counts</Link>
          </div>
        </Section>
        <Section title="Session-by-session records">
          <Legend />
          <p className="review-explainer">
            Record review status: <strong>Provisional</strong> means awaiting
            staff review. <strong>Final</strong> means demo review is complete,
            not a guarantee that no correction is needed. Query buttons are
            unavailable for sessions marked Present.
          </p>
          <div className="session-table">
            {sessions
              .filter((x) => x.courseId === course.id)
              .map((x) => {
                const r = records.find(
                  (r) =>
                    r.sessionId === x.id && r.studentId === state.studentId,
                );
                return (
                  <article key={x.id}>
                    <div>
                      <strong>Session {x.number}</strong>
                      <p>
                        {dateLabel(x.date)} · {x.start} IST
                      </p>
                    </div>
                    <div>
                      <Chip
                        state={
                          x.held === "class-not-conducted"
                            ? "class-not-conducted"
                            : r?.state || "scheduled"
                        }
                      />
                      {r && (
                        <small>
                          <span
                            title={
                              r.status === "final"
                                ? "Demo record review is complete."
                                : "Awaiting staff review of this record."
                            }
                          >
                            {r.status === "final"
                              ? "Final: reviewed"
                              : "Provisional: awaiting review"}
                          </span>
                        </small>
                      )}
                    </div>
                    {r?.state === "present" ? (
                      <button
                        className="button small"
                        disabled
                        title="This session is already marked Present."
                      >
                        Raise a query
                        <span className="sr-only">
                          : unavailable for Present records
                        </span>
                      </button>
                    ) : (
                      <Link
                        className="button small"
                        to={`/query/new?session=${x.id}`}
                      >
                        Raise a query
                      </Link>
                    )}
                  </article>
                );
              })}
          </div>
        </Section>
      </>
    );
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">THE WHOLE PICTURE</span>
          <h1>Attendance (all courses)</h1>
          <p>Recorded figures, with the context to read them confidently.</p>
        </div>
      </div>
      <Section title="Your attendance">
        <div className="filters">
          <label>
            Term
            <select aria-label="Term">
              <option>Term 3 (demo)</option>
            </select>
          </label>
          <label>
            Period
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="term">Full term</option>
              <option value="november">November 2026</option>
              <option value="week">Week of 7 Dec 2026</option>
            </select>
          </label>
        </div>
        <p className="range-caption" aria-live="polite">
          Showing {dateLabel(range[0])} to {dateLabel(range[1])}
        </p>
        <div className="course-grid three">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} range={range} />
          ))}
        </div>
        <PolicyNote />
      </Section>
      <Section title="Understand the states">
        <Legend />
        <p className="muted">
          Example counting rule: present, late and sanctioned leave count as
          attended. Unmarked records and classes not conducted are excluded from
          the percentage. A recording gap can make a percentage incomplete.
        </p>
      </Section>
    </>
  );
}

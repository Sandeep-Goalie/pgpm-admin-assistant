import { summarise } from "../lib/attendance";
import { records } from "../lib/data";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  Files,
  HelpCircle,
  Search,
  Sun,
} from "lucide-react";
import { useApp } from "../context";
import {
  courses,
  sessions,
  students,
  config,
  announcements,
  directory,
} from "../lib/data";
import { dateLabel } from "../lib/format";
import {
  Alerts,
  CourseCard,
  Section,
  SessionCard,
  SessionDetail,
  Empty,
  PolicyNote,
} from "../components/ui";
import type { Session } from "../types";
export function UpdatesList({ all = false }: { all?: boolean }) {
  const { state, set } = useApp();
  return (
    <div className="updates-list">
      {announcements.slice(0, all ? 10 : 3).map((a) => (
        <article key={a.id} className={state.read.includes(a.id) ? "read" : ""}>
          <span className="eyebrow">
            {a.source} · {dateLabel(a.postedAt)}
          </span>
          <h3>{a.title}</h3>
          {all && <p>{a.body}</p>}
          <button
            className="text-link"
            onClick={() =>
              set({
                read: state.read.includes(a.id)
                  ? state.read.filter((i) => i !== a.id)
                  : [...state.read, a.id],
              })
            }
          >
            {state.read.includes(a.id) ? "✓ Read" : "Mark as read"}
          </button>
        </article>
      ))}
    </div>
  );
}
export default function MyDay() {
  const { state } = useApp();
  const student = students.find((s) => s.id === state.studentId)!;
  const today = sessions.filter((s) => s.date === config.demoToday);
  const summaries = courses.map((c) =>
    summarise(c.id, state.studentId, sessions, records, config),
  );
  const marked = summaries.reduce((n, s) => n + s.recordedSessions, 0);
  const attended = summaries.reduce((n, s) => n + s.attendedSessions, 0);
  const gaps = summaries.filter((s) => s.gap).length;
  const [detail, setDetail] = useState<Session | null>(null);
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">
            <Sun size={15} /> THURSDAY,{" "}
            {dateLabel(config.demoToday).toUpperCase()}
          </span>
          <h1>A little clarity for your day.</h1>
          <p>
            Good morning, {student.displayName}. Your day and attendance,
            together.
          </p>
        </div>
        <Link className="button" to="/timetable">
          <CalendarDays size={17} /> Timetable
        </Link>
      </div>
      <div className="home-grid">
        <div className="main-column">
          <section className="day-glance" aria-label="Day at a glance">
            <div className="glance-intro">
              <span className="eyebrow">DAY AT A GLANCE</span>
              <h2>Everything important, in one place.</h2>
              <p>
                Use the signals below to decide what needs your attention first.
              </p>
            </div>
            <div>
              <strong>
                {marked
                  ? Math.round((attended / marked) * 100) + "%"
                  : "Not recorded"}
              </strong>
              <h3>Recorded attendance</h3>
              <p>
                {attended} attended / {marked} marked across 6 courses
              </p>
            </div>
            <div>
              <strong>{today.length}</strong>
              <h3>Sessions today</h3>
              <p>All times in IST</p>
            </div>
            <div>
              <strong>{gaps ? "◇" : "✓"}</strong>
              <h3>
                {gaps ? gaps + " gap to review" : "Records look complete"}
              </h3>
              <p>Based on synthetic demo data</p>
            </div>
          </section>
          <Alerts />
          <Section
            title="Today’s sessions"
            action={
              <span className="muted">{today.length} sessions · IST</span>
            }
          >
            <div className="desktop-sessions">
              {today.length ? (
                today.map((s) => (
                  <SessionCard key={s.id} session={s} onOpen={setDetail} />
                ))
              ) : (
                <Empty>No sessions today</Empty>
              )}
            </div>
            <div className="mobile-now-next">
              <span className="eyebrow">NOW / NEXT · FIXED DEMO VIEW</span>
              {today.length ? (
                <SessionCard
                  session={today.find((s) => s.start >= "13:00") || today[0]}
                  onOpen={setDetail}
                />
              ) : (
                <Empty>No sessions today</Empty>
              )}
              <Link className="text-link" to="/timetable">
                View all today’s sessions
              </Link>
            </div>
          </Section>
          <Section
            title="All courses"
            action={
              <Link className="text-link" to="/attendance">
                Attendance (all courses)
              </Link>
            }
          >
            <div className="section-subtitle">
              Your recorded attendance at a glance. Check freshness and
              completeness.
            </div>
            <div className="course-grid">
              {courses.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </div>
            <PolicyNote />
          </Section>
        </div>
        <aside className="side-column">
          <div className="day-note">
            <span className="eyebrow">YOUR PGPM CONTROL CENTRE</span>
            <h2>
              See what needs
              <br />
              your attention.
            </h2>
            <p>
              One view for the details that matter, with a clear next step when
              something needs a look.
            </p>
            <div className="note-line">
              <span>Term 3 (demo)</span>
              <span>Batch 22 (demo)</span>
            </div>
          </div>
          <Section
            title="This week"
            action={
              <Link to="/timetable" className="text-link">
                View all
              </Link>
            }
          >
            <p className="muted">7 Dec 2026 to 13 Dec 2026</p>
            {["2026-12-07", "2026-12-08", "2026-12-10", "2026-12-11"].map(
              (d) => (
                <Link
                  key={d}
                  to={`/timetable?day=${d}`}
                  className={`week-row ${d === config.demoToday ? "today" : ""}`}
                >
                  <span>
                    <strong>{dateLabel(d).slice(0, 6)}</strong>
                    <small>
                      {d === config.demoToday ? "Today" : "Sessions"}
                    </small>
                  </span>
                  <span>
                    {sessions.filter((s) => s.date === d).length} sessions
                  </span>
                </Link>
              ),
            )}
          </Section>
          <Section title="Quick actions">
            <div className="shortcuts">
              {[
                [ClipboardList, "Attendance", "/attendance"],
                [CalendarDays, "Apply for leave", "/leave/new"],
                [HelpCircle, "Raise a query", "/query/new"],
                [Files, "Where things live", "/directory"],
              ].map(([Icon, label, to]) => {
                const I = Icon as typeof Search;
                return (
                  <Link key={String(to)} to={String(to)}>
                    <I size={19} />
                    {String(label)}
                  </Link>
                );
              })}
              {directory.find((d) => d.whereItLives === "WiseNet")
                ?.externalUrl && (
                <a
                  href={
                    directory.find((d) => d.whereItLives === "WiseNet")!
                      .externalUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                >
                  <Files size={19} /> Open WiseNet
                  <span className="sr-only">
                    {" "}
                    (opens external site in a new tab)
                  </span>
                </a>
              )}
            </div>
          </Section>
          <Section
            title="Latest updates"
            action={
              <Link to="/updates" className="text-link">
                All updates
              </Link>
            }
          >
            <UpdatesList />
          </Section>
        </aside>
      </div>
      {detail && (
        <SessionDetail session={detail} close={() => setDetail(null)} />
      )}
    </>
  );
}

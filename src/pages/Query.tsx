import { useState } from "react";
import {
  useSearchParams,
  useNavigate,
  useParams,
  Link,
} from "react-router-dom";
import { Copy, Download, CheckCircle2 } from "lucide-react";
import { courses, sessions, records, config } from "../lib/data";
import { useApp } from "../context";
import { dateLabel, timestamp, download } from "../lib/format";
import { Section, stateLabels } from "../components/ui";
export const assistantNote =
  "This draft does not decide attendance. Authorised staff will review the relevant records.";
export default function QueryForm() {
  const [params] = useSearchParams();
  const { state, set } = useApp();
  const navigate = useNavigate();
  const pre = sessions.find((s) => s.id === params.get("session"));
  const [courseId, setCourse] = useState(
    pre?.courseId || params.get("course") || "c3",
  );
  const eligible = (id: string) =>
    sessions.find(
      (s) =>
        s.courseId === id &&
        records.some(
          (r) =>
            r.sessionId === s.id &&
            r.studentId === state.studentId &&
            r.state !== "present",
        ),
    )?.id || `${id}-s1`;
  const [sessionId, setSession] = useState(pre?.id || eligible(courseId));
  const [statement, setStatement] = useState("");
  const [action, setAction] = useState(
    "Please verify the relevant records and update if confirmed.",
  );
  const [preview, setPreview] = useState(false);
  const [message, setMessage] = useState("");
  const course = courses.find((c) => c.id === courseId)!;
  const session = sessions.find((s) => s.id === sessionId)!;
  const record = records.find(
    (r) => r.sessionId === sessionId && r.studentId === state.studentId,
  );
  const isPresent = record?.state === "present";
  const shown =
    session.held === "class-not-conducted"
      ? "Class Not Conducted"
      : stateLabels[record?.state || "scheduled"].slice(2);
  const draft = [
    `Course: ${course.title}`,
    `Session and date: Session ${session.number}, ${dateLabel(session.date)}`,
    `Shown in portal: ${shown}; ${record?.status || "not marked final"}`,
    `Student statement: ${statement}`,
    `Requested action: ${action}`,
    "Routing: PGPM Programme Office attendance owner (demo), through the approved query channel",
    `Assistant note: ${assistantNote}`,
  ].join("\n");
  function submit() {
    if (isPresent) {
      setMessage(
        "This session is marked Present. Choose another session to raise a query.",
      );
      return;
    }
    if (!statement.trim() || !action.trim()) {
      setMessage(
        "Add your student statement and requested action before continuing.",
      );
      return;
    }
    const ref = `DEMO-Q-${String(state.queries.length + 1).padStart(4, "0")}`;
    const at = `${config.demoToday}T10:00:00+05:30`;
    set({
      queries: [
        ...state.queries,
        {
          ref,
          courseId,
          sessionId,
          shownState: shown,
          studentStatement: statement,
          requestedAction: action,
          routedTo: "PGPM Programme Office attendance owner (demo)",
          timeline: [
            { step: "drafted", at },
            { step: "sent-demo", at },
          ],
        },
      ],
    });
    navigate(`/query/${ref}`);
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">A CLEAR ROUTE TO REVIEW</span>
          <h1>Raise an attendance query</h1>
          <p>A well-formed draft, ready for the approved channel.</p>
        </div>
      </div>
      <div className="form-layout">
        <Section
          title={
            preview ? "Preview your draft" : "Tell the owner what to review"
          }
        >
          <p className="notice">
            Synthetic demo only. Nothing will be sent. Do not enter real
            personal information.
          </p>
          {isPresent && (
            <p className="notice">
              This session is marked Present. Select a different session to
              raise an attendance query.
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPreview(true);
            }}
          >
            <label>
              Course *
              <select
                value={courseId}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setSession(eligible(e.target.value));
                  setPreview(false);
                }}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Session and date *
              <select
                value={sessionId}
                onChange={(e) => {
                  setSession(e.target.value);
                  setPreview(false);
                }}
              >
                {sessions
                  .filter((s) => s.courseId === courseId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      Session {s.number}, {dateLabel(s.date)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Shown in portal
              <input
                readOnly
                value={`${shown}; ${record?.status || "not marked final"}`}
              />
            </label>
            <label>
              Student statement *
              <textarea
                required
                value={statement}
                placeholder="Describe the session you want reviewed, using synthetic details only."
                onChange={(e) => {
                  setStatement(e.target.value);
                  setPreview(false);
                }}
              />
            </label>
            <p className="field-hint">
              Evidence hint: gate scanner time, if known. Evidence is not
              uploaded by this prototype.
            </p>
            <label>
              Requested action *
              <textarea
                required
                value={action}
                onChange={(e) => {
                  setAction(e.target.value);
                  setPreview(false);
                }}
              />
            </label>
            <div className="routing">
              <strong>Routing</strong>
              <p>
                PGPM Programme Office attendance owner (demo), through the
                approved query channel
              </p>
            </div>
            <p className="assistant-note">{assistantNote}</p>
            <button
              className="button primary"
              type="submit"
              disabled={isPresent}
            >
              Preview draft
            </button>
          </form>
          {preview && (
            <div className="draft-preview" aria-live="polite">
              <h3>Draft preview</h3>
              <pre>{draft}</pre>
              <div className="actions">
                <button
                  className="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(draft);
                      setMessage("Draft copied. Nothing was sent.");
                    } catch {
                      setMessage(
                        "Clipboard unavailable. Use Download .txt to keep the draft.",
                      );
                    }
                  }}
                >
                  <Copy size={16} /> Copy draft
                </button>
                <button
                  className="button"
                  onClick={() => download("attendance-query-draft.txt", draft)}
                >
                  <Download size={16} /> Download .txt
                </button>
                <button
                  className="button primary"
                  onClick={submit}
                  disabled={isPresent}
                >
                  Submit demo
                </button>
              </div>
            </div>
          )}
          <p role="status">{message}</p>
        </Section>
        <aside>
          <Section title="What happens next?">
            <ol className="steps">
              <li>Check the course and session.</li>
              <li>Explain what needs review.</li>
              <li>Preview, copy or download.</li>
              <li>Use the institution’s approved channel outside this demo.</li>
            </ol>
            <p className="muted">
              Example service expectation: acknowledgement in 2 working days;
              review in 5 working days.
            </p>
            <Link className="text-link" to="/help#query">
              Read the query guide
            </Link>
          </Section>
        </aside>
      </div>
    </>
  );
}
export function QueryStatus() {
  const { ref } = useParams();
  const { state } = useApp();
  const query = state.queries.find((q) => q.ref === ref);
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">LOCAL DEMONSTRATION</span>
          <h1>Query status (demo)</h1>
          <p>{query?.ref || "Query not found in this browser"}</p>
        </div>
      </div>
      <Section
        title={query ? "Your draft has a demo reference" : "No saved query"}
      >
        {query ? (
          <>
            <p className="notice">
              <CheckCircle2 size={20} /> Nothing was sent. No attendance record
              was changed. This reference and timeline exist only on this
              device.
            </p>
            <p>
              <strong>Owner role:</strong> {query.routedTo}
            </p>
            <p>
              Expected response: 2 working days for acknowledgement (example
              service expectation).
            </p>
            <ol className="timeline">
              {[
                "drafted",
                "sent-demo",
                "acknowledged",
                "with-owner",
                "resolved",
              ].map((step, i) => {
                const event = query.timeline.find((e) => e.step === step);
                return (
                  <li key={step} className={event ? "complete" : ""}>
                    <span className="timeline-dot">{event ? "✓" : i + 1}</span>
                    <div>
                      <strong>
                        {
                          [
                            "Drafted",
                            "Sent (demo)",
                            "Acknowledged",
                            "With owner",
                            "Resolved",
                          ][i]
                        }
                      </strong>
                      <p>
                        {event
                          ? timestamp(event.at)
                          : `Illustrative future step: ${dateLabel(i === 4 ? "2026-12-17" : "2026-12-14")}, ${i === 4 ? "16:00" : "10:00"} IST. Not actioned.`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p>{assistantNote}</p>
            <Link className="button" to="/query/new">
              Create another draft
            </Link>
          </>
        ) : (
          <Link to="/query/new">Raise an attendance query</Link>
        )}
      </Section>
    </>
  );
}

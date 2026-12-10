import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context";
import { config } from "../lib/data";
import { Section } from "../components/ui";
import { dateLabel, timestamp } from "../lib/format";
export default function Leave() {
  const { state, set } = useApp();
  const navigate = useNavigate();
  const [from, setFrom] = useState("2026-12-15"),
    [to, setTo] = useState("2026-12-15"),
    [type, setType] = useState("Medical"),
    [reason, setReason] = useState(""),
    [attachment, setAttachment] = useState(""),
    [message, setMessage] = useState(""),
    [draftRef, setDraftRef] = useState<string | null>(null);
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">PLAN AHEAD</span>
          <h1>Apply for leave</h1>
          <p>
            Prepare a draft, submit in the demo and follow its review journey.
          </p>
        </div>
      </div>
      <div className="form-layout">
        <Section title="Leave details">
          <p className="notice">
            Demo types and service times are placeholders. Nothing is sent to
            the Programme Office or uploaded.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (to < from) {
                setMessage("To date must be on or after From date.");
                return;
              }
              const submitted =
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) === "submit";
              const ref =
                draftRef ||
                `DEMO-L-${String(state.leaves.length + 1).padStart(4, "0")}`;
              const at = `${config.demoToday}T10:00:00+05:30`;
              const previous = state.leaves.find((l) => l.ref === ref);
              const timeline = previous?.timeline || [{ step: "drafted", at }];
              const leave = {
                ref,
                type,
                from,
                to,
                reason,
                attachmentName: attachment,
                approverRole: "Programme Office leave reviewer (demo)",
                expectedTurnaround: "2 working days (example)",
                status: submitted ? "Submitted (demo)" : "Draft saved locally",
                timeline: submitted
                  ? [...timeline, { step: "submitted-demo", at }]
                  : timeline,
              };
              set({
                leaves: [...state.leaves.filter((l) => l.ref !== ref), leave],
              });
              setDraftRef(ref);
              if (submitted) navigate(`/leave/${ref}`);
              else
                setMessage(
                  `${ref}: local leave draft saved for ${dateLabel(from)} to ${dateLabel(to)}. Nothing was sent.`,
                );
            }}
          >
            <div className="two-fields">
              <label>
                From date *
                <input
                  type="date"
                  required
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
                <span className="field-hint">{from && dateLabel(from)}</span>
              </label>
              <label>
                To date *
                <input
                  type="date"
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
                <span className="field-hint">{to && dateLabel(to)}</span>
              </label>
            </div>
            <label>
              Leave type *
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>Medical</option>
                <option>Personal</option>
              </select>
            </label>
            <label>
              Reason *
              <textarea
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Use a synthetic reason for this demonstration."
              />
            </label>
            <label>
              Supporting document (optional, local only)
              <input
                type="file"
                onChange={(e) => setAttachment(e.target.files?.[0]?.name || "")}
              />
            </label>
            <p className="field-hint">
              Only the filename is kept. File contents are never read or
              uploaded.
            </p>
            <div className="actions">
              <button className="button" type="submit" value="draft">
                Save demo leave draft
              </button>
              <button className="button primary" type="submit" value="submit">
                Submit leave demo
              </button>
            </div>
            <p role="status">{message}</p>
            {draftRef && (
              <Link className="text-link" to={`/leave/${draftRef}`}>
                View leave status
              </Link>
            )}
          </form>
        </Section>
        <aside>
          <Section title="Before you apply">
            <p>
              <strong>Approver role</strong>
              <br />
              Programme Office leave reviewer (demo)
            </p>
            <p>
              <strong>Expected turnaround</strong>
              <br />2 working days (example service expectation)
            </p>
            <Link className="text-link" to="/help#leave">
              Leave policy and process
            </Link>
            <p className="muted">
              A demo submission does not change attendance or grant leave. The
              approval stages are illustrative.
            </p>
          </Section>
          {state.leaves.length > 0 && (
            <Section title="Your local leave requests">
              {state.leaves.map((l) => (
                <Link
                  className="saved-leave"
                  key={l.ref}
                  to={`/leave/${l.ref}`}
                >
                  <strong>{l.ref}</strong>
                  <span>
                    {dateLabel(l.from)} · {l.status}
                  </span>
                </Link>
              ))}
            </Section>
          )}
        </aside>
      </div>
    </>
  );
}
export function LeaveStatus() {
  const { ref } = useParams();
  const { state, set } = useApp();
  const leave = state.leaves.find((l) => l.ref === ref);
  const submitted =
    leave?.timeline?.some((t) => t.step === "submitted-demo") ||
    leave?.status === "Submitted (demo)";
  function submitSaved() {
    if (!leave) return;
    set({
      leaves: state.leaves.map((l) =>
        l.ref === ref
          ? {
              ...l,
              status: "Submitted (demo)",
              timeline: [
                ...(l.timeline || [
                  { step: "drafted", at: `${config.demoToday}T10:00:00+05:30` },
                ]),
                {
                  step: "submitted-demo",
                  at: `${config.demoToday}T10:05:00+05:30`,
                },
              ],
            }
          : l,
      ),
    });
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">LOCAL DEMONSTRATION</span>
          <h1>Leave status (demo)</h1>
          <p>{ref}</p>
        </div>
        <Link className="button" to="/leave/new">
          Apply for leave
        </Link>
      </div>
      <Section
        title={
          leave
            ? "Your leave request has a demo reference"
            : "No leave request found"
        }
      >
        {leave ? (
          <>
            <p className="notice">
              Nothing was sent. No leave was approved and no attendance record
              was changed. This reference exists only in this browser.
            </p>
            <div className="leave-summary">
              <p>
                <strong>{leave.type} leave</strong>
                <br />
                {dateLabel(leave.from)} to {dateLabel(leave.to)}
              </p>
              <p>
                <strong>Owner role</strong>
                <br />
                {leave.approverRole}
              </p>
              <p>
                <strong>Expected turnaround</strong>
                <br />
                {leave.expectedTurnaround}, example service expectation
              </p>
            </div>
            <p>
              <strong>Student reason:</strong> {leave.reason}
            </p>
            {leave.attachmentName && (
              <p>
                Local attachment filename: {leave.attachmentName}. File contents
                were not uploaded.
              </p>
            )}
            <ol className="timeline">
              {[
                ["drafted", "Draft saved"],
                ["submitted-demo", "Submitted (demo)"],
                ["acknowledged", "Acknowledged"],
                ["with-approver", "With leave approver"],
                ["decision", "Decision communicated"],
              ].map(([step, label], i) => {
                const event = leave.timeline?.find((t) => t.step === step);
                const completed = !!event || i === 0;
                return (
                  <li key={step} className={completed ? "complete" : ""}>
                    <span className="timeline-dot">
                      {completed ? "✓" : i + 1}
                    </span>
                    <div>
                      <strong>{label}</strong>
                      <p>
                        {event
                          ? timestamp(event.at)
                          : i === 0
                            ? "Saved locally in this browser."
                            : i === 1
                              ? "Not submitted, draft only."
                              : "Illustrative future step. Not actioned; no institutional approval is implied."}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            {!submitted && (
              <button className="button primary" onClick={submitSaved}>
                Submit saved leave demo
              </button>
            )}
            <p className="muted">
              The prototype does not decide leave eligibility. Authorised staff
              would review a real request through the approved channel.
            </p>
          </>
        ) : (
          <Link to="/leave/new">Apply for leave</Link>
        )}
      </Section>
    </>
  );
}

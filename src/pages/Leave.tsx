import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context";
import { Section } from "../components/ui";
import { dateLabel } from "../lib/format";
export default function Leave() {
  const { state, set } = useApp();
  const [from, setFrom] = useState("2026-12-15");
  const [to, setTo] = useState("2026-12-15");
  const [type, setType] = useState("Medical");
  const [reason, setReason] = useState("");
  const [attachment, setAttachment] = useState("");
  const [message, setMessage] = useState("");
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">PLAN AHEAD</span>
          <h1>Apply for leave</h1>
          <p>A local demonstration of a clear, labelled leave journey.</p>
        </div>
      </div>
      <div className="form-layout">
        <Section title="Leave details">
          <p className="notice">
            Demo types and service times are placeholders. Current
            institution-approved leave types were not supplied. Nothing is
            submitted or uploaded.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (to < from) {
                setMessage("To date must be on or after From date.");
                return;
              }
              const ref = `DEMO-L-${String(state.leaves.length + 1).padStart(4, "0")}`;
              set({
                leaves: [
                  ...state.leaves,
                  {
                    ref,
                    type,
                    from,
                    to,
                    reason,
                    attachmentName: attachment,
                    approverRole: "Programme Office leave reviewer (demo)",
                    expectedTurnaround: "2 working days (example)",
                    status: "Draft saved locally",
                  },
                ],
              });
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
              </label>
              <label>
                To date *
                <input
                  type="date"
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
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
            <button className="button primary" type="submit">
              Save demo leave draft
            </button>
            <p role="status">{message}</p>
          </form>
        </Section>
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
            A leave draft does not change attendance or guarantee approval.
          </p>
        </Section>
      </div>
    </>
  );
}

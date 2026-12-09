import { useApp } from "../context";
import { students } from "../lib/data";
import { Section } from "../components/ui";
import { useState, useEffect } from "react";
import { download } from "../lib/format";
export default function Settings() {
  const { state, set, reset } = useApp();
  const [message, setMessage] = useState("");
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">MAKE IT YOURS</span>
          <h1>Settings</h1>
          <p>Local preferences and demonstration controls.</p>
        </div>
      </div>
      <div className="article-grid">
        <Section title="Demo persona">
          <label>
            Switch demo persona
            <select
              value={state.studentId}
              onChange={(e) =>
                set({ studentId: e.target.value, explained: false })
              }
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayName} · {s.persona}
                </option>
              ))}
            </select>
          </label>
          <p className="muted">
            Aarav: on track. Meera: two attendance nudges. Kabir: a recording
            gap.
          </p>
        </Section>
        <Section title="Your preferences">
          <label className="toggle-row">
            <span>
              Chat helper<small>Optional, all screens work without it.</small>
            </span>
            <input
              type="checkbox"
              checked={state.helper}
              onChange={(e) => set({ helper: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>
              Attendance alerts
              <small>Informational only, example policy.</small>
            </span>
            <input
              type="checkbox"
              checked={state.alerts}
              onChange={(e) => set({ alerts: e.target.checked })}
            />
          </label>
          <label>
            Theme
            <select
              value={state.theme}
              onChange={(e) => set({ theme: e.target.value })}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <label>
            Text size
            <select
              value={state.textSize}
              onChange={(e) => set({ textSize: e.target.value })}
            >
              <option value="normal">Normal</option>
              <option value="large">Large</option>
            </select>
          </label>
        </Section>
        <Section title="Pilot instruments">
          <label className="toggle-row">
            <span>
              Pilot mode
              <small>Off by default. Responses stay on this device.</small>
            </span>
            <input
              type="checkbox"
              checked={state.pilot}
              onChange={(e) => set({ pilot: e.target.checked })}
            />
          </label>
          <p>
            Six tasks, time on task, System Usability Scale and repeat ease
            questions. These are instruments for a future pilot, not results.
          </p>
        </Section>
        <Section title="Reset this demonstration">
          <p>
            Clear local preferences, query and leave drafts, read states and
            pilot responses. Synthetic source records stay unchanged.
          </p>
          <button
            className="button"
            onClick={() => {
              reset();
              setMessage("Local demo data reset.");
            }}
          >
            Reset demo data
          </button>
          <p role="status">{message}</p>
        </Section>
      </div>
    </>
  );
}
export const tasks = [
  "Find today's 14:00 session room.",
  "Find which course is closest to the example threshold.",
  "Find out what provisional means.",
  "Draft a query for Session 7 of Business Analytics.",
  "Find where Marketing slides live.",
  "Apply for one day of leave on 15 Dec 2026.",
];
export const susItems = [
  "I think that I would like to use this system frequently.",
  "I found the system unnecessarily complex.",
  "I thought the system was easy to use.",
  "I think that I would need the support of a technical person to be able to use this system.",
  "I found the various functions in this system were well integrated.",
  "I thought there was too much inconsistency in this system.",
  "I would imagine that most people would learn to use this system very quickly.",
  "I found the system very cumbersome to use.",
  "I felt very confident using the system.",
  "I needed to learn a lot of things before I could get going with this system.",
];
type PilotState = {
  code: string;
  step: number;
  startedAt: number;
  times: { task: number; completed: boolean; seconds: number }[];
  sus: string[];
  ease: string;
  attendanceEase: string;
  problem: string;
  done: boolean;
};
function loadPilot(): PilotState {
  try {
    const saved = localStorage.getItem("pgpm-pilot");
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    code: "P01",
    step: 0,
    startedAt: 0,
    times: [],
    sus: Array(10).fill(""),
    ease: "",
    attendanceEase: "",
    problem: "",
    done: false,
  };
}
export function Pilot() {
  const { state } = useApp();
  const [pilot, setPilot] = useState(loadPilot);
  const [expanded, setExpanded] = useState(true);
  const [error, setError] = useState("");
  useEffect(
    () => localStorage.setItem("pgpm-pilot", JSON.stringify(pilot)),
    [pilot],
  );
  useEffect(() => {
    if (state.pilot) setPilot(loadPilot());
  }, [state.pilot]);
  if (!state.pilot) return null;
  function record(completed: boolean) {
    setPilot((p) => ({
      ...p,
      step: p.step + 1,
      startedAt: 0,
      times: [
        ...p.times,
        {
          task: p.step + 1,
          completed,
          seconds: Math.round((Date.now() - p.startedAt) / 100) / 10,
        },
      ],
    }));
  }
  function csv() {
    const lines = [
      ["participant", "measure", "value", "completed", "seconds"],
      ...pilot.times.map((t) => [
        pilot.code,
        `task_${t.task}`,
        tasks[t.task - 1],
        String(t.completed),
        String(t.seconds),
      ]),
      ...pilot.sus.map((s, i) => [pilot.code, `sus_${i + 1}`, s, "", ""]),
      [pilot.code, "portal_ease", pilot.ease, "", ""],
      [pilot.code, "attendance_ease", pilot.attendanceEase, "", ""],
      [pilot.code, "biggest_problem", pilot.problem, "", ""],
    ];
    download(
      "pilot-responses.csv",
      lines
        .map((r) => r.map((v) => '"' + v.replaceAll('"', '""') + '"').join(","))
        .join("\n"),
      "text/csv",
    );
  }
  return (
    <aside
      className={`pilot-panel ${expanded ? "expanded" : ""}`}
      aria-label="Pilot mode"
    >
      <button className="pilot-bar" onClick={() => setExpanded(!expanded)}>
        Pilot mode ·{" "}
        {pilot.step < 6
          ? `Task ${pilot.step + 1} of 6`
          : "Post-task questionnaire"}{" "}
        <span>{expanded ? "Minimise" : "Expand"}</span>
      </button>
      {expanded && (
        <div className="pilot-body">
          <p className="muted">
            Local pilot instrument. No personal details. Completion is
            facilitator-confirmed; timing includes navigation.
          </p>
          {pilot.step < 6 ? (
            <>
              <label>
                Participant code
                <input
                  value={pilot.code}
                  pattern="P[0-9]{2,4}"
                  onChange={(e) => setPilot({ ...pilot, code: e.target.value })}
                />
              </label>
              <h3>{tasks[pilot.step]}</h3>
              {!pilot.startedAt ? (
                <button
                  className="button primary"
                  onClick={() => {
                    if (!/^P\d{2,4}$/.test(pilot.code)) {
                      setError("Use a participant code such as P01.");
                      return;
                    }
                    setError("");
                    setPilot({ ...pilot, startedAt: Date.now() });
                  }}
                >
                  Start task
                </button>
              ) : (
                <div className="actions">
                  <button
                    className="button primary"
                    onClick={() => record(true)}
                  >
                    Mark completed
                  </button>
                  <button className="button" onClick={() => record(false)}>
                    Could not complete
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <h3>System Usability Scale</h3>
              <p>
                1 = strongly disagree, 5 = strongly agree. Standard SUS items,
                Brooke (1996).
              </p>
              {susItems.map((s, i) => (
                <label key={s}>
                  {i + 1}. {s}
                  <select
                    value={pilot.sus[i]}
                    onChange={(e) =>
                      setPilot({
                        ...pilot,
                        sus: pilot.sus.map((x, j) =>
                          i === j ? e.target.value : x,
                        ),
                      })
                    }
                  >
                    <option value="">Select a rating</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                Q2. Ease of using the portal (1 = difficult, 5 = easy)
                <select
                  value={pilot.ease}
                  onChange={(e) => setPilot({ ...pilot, ease: e.target.value })}
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Q4. Ease of checking attendance (1 = difficult, 5 = easy)
                <select
                  value={pilot.attendanceEase}
                  onChange={(e) =>
                    setPilot({ ...pilot, attendanceEase: e.target.value })
                  }
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Q7. Biggest problem
                <input
                  value={pilot.problem}
                  onChange={(e) =>
                    setPilot({ ...pilot, problem: e.target.value })
                  }
                  placeholder="No personal information"
                />
              </label>
              <button
                className="button primary"
                onClick={() => {
                  if (
                    pilot.sus.some((s) => !s) ||
                    !pilot.ease ||
                    !pilot.attendanceEase ||
                    !pilot.problem.trim()
                  ) {
                    setError(
                      "Please answer all questionnaire items before exporting.",
                    );
                    return;
                  }
                  setError("");
                  setPilot({ ...pilot, done: true });
                  csv();
                }}
              >
                Export results CSV
              </button>
              {pilot.done && (
                <p role="status">
                  Responses exported locally. No data was sent.
                </p>
              )}
            </>
          )}
          <p role="alert">{error}</p>
        </div>
      )}
    </aside>
  );
}

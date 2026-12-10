import { useEffect, useState } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import {
  Search as SearchIcon,
  ExternalLink,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { articles, directory } from "../lib/data";
import { dateLabel } from "../lib/format";
import { search } from "../lib/search";
import { Section } from "../components/ui";
import { useApp } from "../context";
export function Help() {
  const location = useLocation();
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [location.hash]);
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">ANSWERS WITH A SOURCE</span>
          <h1>Policies and FAQ</h1>
          <p>
            Demo approved-content library. Real content would come from the
            Programme Office.
          </p>
        </div>
        <BookOpen size={32} />
      </div>
      <p className="notice">
        Every article below is a synthetic policy placeholder. It is not
        institutional policy.
      </p>
      <div className="article-grid">
        {articles.map((a) => (
          <article className="panel help-article" id={a.id} key={a.id}>
            <span className="eyebrow">DEMO GUIDANCE</span>
            <h2>{a.title}</h2>
            <p>{a.body}</p>
            <p className="source">
              Source: {a.sourceDoc}, last reviewed {dateLabel(a.lastReviewed)}
            </p>
            {a.route !== "/help" && (
              <Link className="text-link" to={a.route}>
                Open related screen
              </Link>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
export function Directory() {
  const [placeholder, setPlaceholder] = useState("");
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">LESS LOOKING, MORE FINDING</span>
          <h1>Where things live</h1>
          <p>A map to the channels you need, all in one place.</p>
        </div>
      </div>
      <Section title="Your resource directory">
        <p className="muted">
          WiseNet opens its external sign-in page in a new tab. Other links
          preview demo destinations.
        </p>
        <div className="directory-list">
          {directory.map((d) => (
            <article key={d.need}>
              <div>
                <h3>{d.need}</h3>
                <p>{d.howToGetThere}</p>
              </div>
              <span className="chip">{d.whereItLives}</span>
              {d.externalUrl ? (
                <a
                  className="button"
                  href={d.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                >
                  <ExternalLink size={16} /> Open WiseNet
                  <span className="sr-only">
                    {" "}
                    (opens external site in a new tab)
                  </span>
                </a>
              ) : (
                <button
                  className="button"
                  onClick={() =>
                    setPlaceholder(
                      `This would link to ${d.whereItLives}. Demo destination: ${d.howToGetThere}. No external system was opened.`,
                    )
                  }
                >
                  <ExternalLink size={16} /> Open demo link
                </button>
              )}
            </article>
          ))}
        </div>
        <p className="notice" role="status">
          {placeholder || "Select a demo link to preview its destination."}
        </p>
      </Section>
    </>
  );
}
function Highlight({ text, q }: { text: string; q: string }) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const parts = text.split(/(\b[\w]+\b)/);
  return (
    <>
      {parts.map((p, i) =>
        terms.some((t) => p.toLowerCase().includes(t)) ? (
          <mark key={i}>{p}</mark>
        ) : (
          p
        ),
      )}
    </>
  );
}
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const results = search(q);
  const { state } = useApp();
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">ONE SEARCH, MANY ANSWERS</span>
          <h1>Search results</h1>
          <p>Pages, courses, sessions, policy articles and resource entries.</p>
        </div>
      </div>
      <label className="search-large">
        <SearchIcon size={22} />
        <input
          aria-label="Find anything"
          value={q}
          onChange={(e) => setParams({ q: e.target.value }, { replace: true })}
          placeholder="Try medical leave, Marketing slides or a room"
        />
      </label>
      <p className="muted" aria-live="polite">
        {q
          ? `${results.length} results for “${q}”`
          : "Start typing to search the local demo library."}
      </p>
      {[...new Set(results.map((r) => r.type))].map((type) => (
        <Section key={type} title={type}>
          {results
            .filter((r) => r.type === type)
            .slice(0, 18)
            .map((r, i) => (
              <Link className="search-result" to={r.route} key={r.route + i}>
                <h3>
                  <Highlight text={r.title} q={q} />
                </h3>
                <p>
                  <Highlight text={r.body.slice(0, 200)} q={q} />
                </p>
              </Link>
            ))}
        </Section>
      ))}
      <div className="empty">
        <p>
          No results?{" "}
          {state.helper && (
            <>
              <Link to="/assistant">Ask the helper</Link> or{" "}
            </>
          )}
          see <Link to="/directory">Where things live</Link>.
        </p>
      </div>
    </>
  );
}
const comparison = [
  [
    "See attendance",
    "Select each course one at a time",
    "All courses on My Day, one screen",
  ],
  [
    "Know if attendance is current",
    "No last-updated marker or final status observed in the new portal",
    "Last updated and Provisional / Final status per course",
  ],
  [
    "Spot missing sessions",
    "Not visible; a participant reported 8 of 16 sessions",
    "Held vs recorded and a gap to review flag",
  ],
  [
    "Understand states",
    "0% on no-session days; legend dropped",
    "Full state legend and No sessions today",
  ],
  [
    "Filter by period",
    "Visible dates did not follow period buttons",
    "Exact applied date range and recalculated figures",
  ],
  [
    "Correct a record",
    "Email the Programme Office without a tracked reference",
    "Structured local draft and demo timeline",
  ],
  [
    "Find information",
    "44% of 25 survey respondents said hard to find things",
    "Search, Policies and FAQ, resource directory",
  ],
  [
    "Avoid missed updates",
    "84% of 25 respondents missed an update",
    "Source-labelled updates panel",
  ],
  [
    "Get early warning",
    "Alert correction status was unclear",
    "Actionable alerts with next steps and source",
  ],
  [
    "Use on a phone",
    "Sidebar covered much of a narrow viewport",
    "Bottom navigation and single column",
  ],
  ["Read dates", "Ambiguous numeric date formats", "10 Dec 2026"],
];
export function Compare() {
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">A CONCEPT FOR A CLEARER JOURNEY</span>
          <h1>Before vs after</h1>
          <p>
            Student-side evidence informs the design. Benefits remain hypotheses
            for a future pilot.
          </p>
        </div>
      </div>
      <Section title="From friction to a next step">
        <p className="muted">
          Source: Group B-5 walkthrough observations and anonymous convenience
          survey (25 responses, 9 Dec 2026). Participant accounts are unverified
          and are not institution-wide findings.
        </p>
        <div className="comparison">
          <div className="comparison-head">
            <strong>Student task</strong>
            <strong>Today, from team evidence</strong>
            <strong>Prototype</strong>
          </div>
          {comparison.map(([task, before, after]) => (
            <article key={task}>
              <h3>{task}</h3>
              <p>{before}</p>
              <p>{after}</p>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
export function About() {
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">TRANSPARENT BY DESIGN</span>
          <h1>About this prototype</h1>
          <p>
            An independent student consulting concept by Group B-5, PGPM Batch
            22.
          </p>
        </div>
        <ShieldCheck size={34} />
      </div>
      <Section title="A demonstration, with clear boundaries">
        <p>
          Prototype for a student consulting project. Synthetic demo data. Not
          an official SPJIMR system.
        </p>
        <p>
          Designed to explore whether students can find, understand and query
          attendance with less effort. No claims of improved attendance, saved
          time or fewer emails have been measured.
        </p>
        <ul className="plain-list">
          <li>
            Fictional names and records only. No institutional logos or portal
            connections.
          </li>
          <li>
            Read-only demonstration. No backend, login, scraping or attendance
            write-back.
          </li>
          <li>
            Queries and leave requests are drafts kept on this device. Nothing
            is sent.
          </li>
          <li>
            The helper retrieves local source extracts and never decides
            attendance.
          </li>
          <li>
            All policy types, counting rules, thresholds and service times are
            examples.
          </li>
          <li>
            No external AI, analytics, trackers or cookies. Hosting serves
            static assets only.
          </li>
          <li>
            Dates and session times use IST. Demo today is fixed at 10 Dec 2026.
          </li>
        </ul>
        <Link className="button" to="/compare">
          Before vs after
        </Link>
      </Section>
      <Section title="AI governance: NIST AI RMF">
        <div className="governance-grid">
          {[
            [
              "Govern",
              "The Programme Office would own approved content; IT would own the environment.",
            ],
            [
              "Map",
              "Scope is navigation, policy answers and query drafts. Attendance decisions are out of scope.",
            ],
            [
              "Measure",
              "Answers are checked on the included test set before any pilot user sees them. Test metrics are engineering checks, not pilot findings.",
            ],
            [
              "Manage",
              "Questions without an approved source are handed to staff. Content is reviewed whenever policy changes.",
            ],
          ].map(([title, body]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <p className="source">
          Source: project prompt’s governance mapping to NIST AI RMF. This is a
          design mapping, not certification.
        </p>
      </Section>
      <div className="article-grid">
        <Section title="Data protection mindset">
          <p>
            Designed in the spirit of India’s Digital Personal Data Protection
            Act, 2023: minimise data, make purpose clear and keep demo
            information on the device. This is a design intention, not a legal
            compliance assessment.
          </p>
          <p>
            Local storage holds preferences, synthetic drafts and optional pilot
            responses. Reset demo data removes them. Attachments are not read or
            uploaded. Do not use real personal data.
          </p>
        </Section>
        <Section title="Future concepts, outside this prototype">
          <h3>Reconciliation Copilot</h3>
          <p>Future concept, not in this prototype.</p>
          <h3>Bottleneck Radar</h3>
          <p>Future concept, not in this prototype.</p>
        </Section>
      </div>
    </>
  );
}

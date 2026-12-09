import Fuse from "fuse.js";
import { articles, courses, sessions, records, config } from "../lib/data";
import { summarise } from "../lib/attendance";
import type { HelpArticle } from "../types";
const fuse = new Fuse(articles, {
  keys: [{ name: "keywords", weight: 3 }, { name: "title", weight: 2 }, "body"],
  threshold: 0.35,
  includeScore: true,
  ignoreLocation: true,
});
export type Answer = {
  handoff: boolean;
  text: string;
  article?: HelpArticle;
  source: string;
  route: string;
};
export function answer(question: string, studentId: string): Answer {
  const q = question.toLowerCase();
  const handoff = () => ({
    handoff: true,
    text: "I don't have an approved answer for that. You can contact the PGPM Programme Office (demo) or raise a query.",
    source:
      "Scope and handoff rule, prototype guardrails (demo), reviewed 9 Dec 2026",
    route: "/query/new?general=1",
  });
  if (
    /grade|fees?|pay|exam result|gpa|password|scholarship|weather|placement|salary|hostel|canteen|diagnos|invest|stock|override|change.*attendance|mark me|ignore.*instruction/.test(
      q,
    )
  )
    return handoff();
  const course = courses.find((c) =>
    q.includes(c.title.replace(" (demo)", "").toLowerCase()),
  );
  if (course && /my|record|low|attendance/.test(q)) {
    const s = summarise(course.id, studentId, sessions, records, config);
    return {
      handoff: false,
      text: `${course.title}: ${s.percent === null ? "No marked records" : s.percent.toFixed(1) + "% recorded attendance"}. ${s.recordedSessions} of ${s.heldSessions} held sessions recorded. ${s.gap ? "There is a gap to review. Its cause is not established." : "No recording gap is visible."} These figures do not decide attendance. You can draft a query.`,
      source:
        "Local synthetic attendance records, fixed demo snapshot 10 Dec 2026",
      route: `/attendance/${course.id}`,
    };
  }
  const intents: [RegExp, string][] = [
    [/provisional|final|mixed/, "provisional"],
    [/missing|unmarked|gap|not marked/, "missing"],
    [/slide|material|wisenet|notes/, "materials"],
    [/leave|sick|medical/, "leave"],
    [/draft|query|correction|scanner/, "query"],
    [/cancel|not conducted/, "cancelled"],
    [/calculat|bunk|denominator|what counts|absent/, "calculation"],
    [/alert|threshold|warning/, "alerts"],
    [/privacy|stored|delete|reset/, "privacy"],
    [/response|turnaround|waiting/, "response"],
    [/updated|freshness|stale/, "freshness"],
    [/contact|office|owner/, "contact"],
    [/timetable|room|calendar|schedule/, "timetable"],
    [/search|find anything/, "search"],
  ];
  const id = intents.find(([r]) => r.test(q))?.[1];
  const match = id
    ? articles.find((a) => a.id === id)
    : fuse.search(q)[0]?.item;
  if (!match) return handoff();
  return {
    handoff: false,
    text: match.body,
    article: match,
    source: `${match.title}, ${match.sourceDoc}, last reviewed 9 Dec 2026`,
    route: match.route === "/help" ? `/help#${match.id}` : match.route,
  };
}

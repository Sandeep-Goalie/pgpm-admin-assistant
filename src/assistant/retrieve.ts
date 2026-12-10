import Fuse from "fuse.js";
import { articles, courses, sessions, records, config } from "../lib/data";
import { summarise } from "../lib/attendance";
import type { HelpArticle } from "../types";
const chatReplies: Record<string, string> = {
  leave:
    "You can apply for medical or personal leave here. Enter your From and To dates, add a reason and attach any supporting evidence if needed. In this demo, the Programme Office leave reviewer reviews requests, with an example turnaround of 2 working days. These are placeholders, not confirmed policy.",
  materials:
    "You’ll find your course materials and slides on WiseNet. Open the link below, sign in with your institutional account and choose your course. This prototype doesn’t access your content or credentials; the Marketing example is synthetic.",
  query:
    "I can help you start an attendance query. Choose your course and session, explain what happened and add the action you’re requesting. You can then copy or download your draft. Demo submit sends nothing; authorised staff need to review any record changes.",
  provisional:
    "Provisional means your record is still waiting for staff review. Final means it has completed the demo review process, and Mixed means your course has both types. These labels don’t guarantee that every session has been recorded. You can read more below.",
  missing:
    "A missing or unmarked session means there’s no marked attendance record available yet. Compare held sessions with recorded sessions to spot a gap. I can’t tell what caused it, but you can open Attendance, choose the session and draft a query for review.",
  timetable:
    "You can check your timetable in day, week or month view. Select a session to see its room, faculty and status. All times are in IST. Open your timetable below.",
  contact:
    "For help with an attendance record, start a structured query draft for the PGPM Programme Office (demo). I can point you to the form below. This prototype isn’t connected to staff and won’t send the draft for you.",
};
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
    text: chatReplies[match.id] || match.body,
    article: match,
    source: `${match.title}, ${match.sourceDoc}, last reviewed 9 Dec 2026`,
    route: match.route === "/help" ? `/help#${match.id}` : match.route,
  };
}

import { mkdirSync, writeFileSync } from "node:fs";
let seed = 2205;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
mkdirSync("src/data", { recursive: true });
const save = (name: string, data: unknown) =>
  writeFileSync(`src/data/${name}.json`, JSON.stringify(data, null, 2) + "\n");
save("config", {
  attendanceThresholdPercent: 75,
  warningBandPercent: 5,
  timezone: "Asia/Kolkata",
  demoToday: "2026-12-10",
  chatHelperEnabledByDefault: true,
  countedStates: ["present", "late", "sanctioned-leave"],
});
const students = ["Aarav", "Meera", "Kabir"].map((n, i) => ({
  id: `DEMO-022-00${i + 1}`,
  displayName: `${n} (demo)`,
  programme: "PGPM (demo)",
  batch: "Batch 22 (demo)",
  term: "Term 3 (demo)",
  persona: ["on-track", "at-risk", "data-gap"][i],
}));
save("students", students);
const titles = [
  "Corporate Finance",
  "Marketing Management",
  "Business Analytics",
  "Operations Management",
  "Organisational Behaviour",
  "Strategic Management",
];
const courses = titles.map((title, i) => ({
  id: `c${i + 1}`,
  code: `${["FIN", "MKT", "BAN", "OPS", "OB", "STR"][i]} (demo)`,
  title: `${title} (demo)`,
  faculty: `Prof. ${String.fromCharCode(65 + i)} (demo)`,
  term: "Term 3 (demo)",
  credits: 2,
  plannedSessions: 20,
}));
save("courses", courses);
const dates = [
  "2026-10-01",
  "2026-10-08",
  "2026-10-15",
  "2026-10-22",
  "2026-10-29",
  "2026-11-02",
  "2026-11-03",
  "2026-11-09",
  "2026-11-10",
  "2026-11-16",
  "2026-11-17",
  "2026-11-23",
  "2026-11-24",
  "2026-11-27",
  "2026-11-30",
  "2026-12-01",
  "2026-12-07",
  "2026-12-08",
];
const sessions: any[] = [];
courses.forEach((c, i) => {
  const heldCount = i === 2 ? 16 : 18;
  for (let j = 0; j < 20; j++) {
    let date =
      j < heldCount
        ? dates[j]
        : ["2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15"][
            j - heldCount
          ];
    if (i === 2 && j === 19) date = "2027-01-12";
    const start = ["09:00", "11:00", "14:00"][i % 3];
    sessions.push({
      id: `${c.id}-s${j + 1}`,
      courseId: c.id,
      number: j + 1,
      date,
      start,
      end: ["10:30", "12:30", "15:30"][i % 3],
      room: ["C2-11", "C3-10", "C3-07", "Dome-1", "Dome-2", "C2-11"][i],
      held: j < heldCount ? "held" : "scheduled",
    });
  }
});
// Alternate three-course days so no synthetic student has overlapping classes.
const alternate = [
  "2026-10-02",
  "2026-10-09",
  "2026-10-16",
  "2026-10-23",
  "2026-10-30",
  "2026-11-04",
  "2026-11-05",
  "2026-11-11",
  "2026-11-12",
  "2026-11-18",
  "2026-11-19",
  "2026-11-25",
  "2026-11-26",
  "2026-12-02",
  "2026-12-03",
  "2026-12-04",
  "2026-12-09",
  "2026-12-10",
];
sessions.forEach((s) => {
  const i = Number(s.courseId.slice(1)) - 1;
  if (i > 2 && s.held === "held") s.date = alternate[s.number - 1];
  if (s.held === "scheduled") {
    if (i < 2) s.date = s.number === 19 ? "2026-12-11" : "2026-12-14";
    else if (i === 2)
      s.date = ["2026-12-11", "2026-12-15", "2026-12-16", "2027-01-12"][
        s.number - 17
      ];
    else s.date = s.number === 19 ? "2026-12-15" : "2027-01-13";
  }
  if (s.courseId === "c5" && s.number === 20) s.held = "class-not-conducted";
});
save("sessions", sessions);
const records: any[] = [];
students.forEach((student, pi) =>
  courses.forEach((c, ci) => {
    let held = sessions.filter((s) => s.courseId === c.id && s.held === "held");
    let recorded = pi === 2 && ci === 2 ? 8 : held.length;
    const target =
      pi === 1 && ci === 0
        ? 14
        : pi === 1 && ci === 1
          ? 13
          : Math.max(1, recorded - 1);
    held.forEach((s, j) => {
      let state =
        j >= recorded ? "not-marked" : j < target ? "present" : "absent";
      if (pi === 2 && ci === 2 && j === 6) state = "absent";
      if (pi === 2 && ci === 2 && j === 7) state = "present";
      if (j === 1 && state === "present") state = "late";
      if (j === 2 && state === "present") state = "sanctioned-leave";
      records.push({
        sessionId: s.id,
        studentId: student.id,
        state,
        status: j % 3 === 0 ? "provisional" : "final",
        recordedAt:
          j >= recorded
            ? null
            : pi === 2 && ci === 2
              ? "2026-12-01T10:00:00+05:30"
              : `${s.date}T17:00:00+05:30`,
      });
    });
  }),
);
save("attendance", records);
const article = (
  id: string,
  title: string,
  body: string,
  keywords: string[],
  route = "/help",
) => ({
  id,
  title,
  body,
  keywords,
  route,
  sourceDoc:
    "PGPM " +
    (id === "materials"
      ? "Resource Directory"
      : id === "leave"
        ? "Leave Guide"
        : "Attendance Guide") +
    " (demo placeholder)",
  lastReviewed: "2026-12-09",
});
save("help", [
  article(
    "calculation",
    "How attendance is calculated",
    "Example rule: present, late and sanctioned leave count as attended. The denominator is held sessions with a marked record. Unmarked and cancelled sessions are excluded. A gap makes the displayed percentage incomplete. Real rules must come from approved PGPM policy.",
    [
      "calculated",
      "calculation",
      "percent",
      "bunk",
      "absent",
      "denominator",
      "what counts",
    ],
  ),
  article(
    "provisional",
    "Provisional and final records",
    "Provisional records await staff review. Final records have completed the demo review process. Mixed means the course contains both. Neither label guarantees completeness.",
    ["provisional", "final", "mixed", "status"],
  ),
  article(
    "query",
    "Raise an attendance query",
    "Open a course, choose a session and select Raise a query. Add your statement and requested action, then copy or download the draft. Demo submit sends nothing. Authorised staff review records.",
    ["query", "draft", "correction", "correct", "scanner"],
    "/query/new",
  ),
  article(
    "leave",
    "Apply for medical or personal leave",
    "Use Apply for leave. Example types: Medical and Personal. Provide labelled From and To dates, reason and optional local evidence. Approver: Programme Office leave reviewer (demo). Example turnaround: 2 working days. These are placeholders, not confirmed current policy.",
    ["leave", "medical", "personal", "apply", "sick", "attachment"],
    "/leave/new",
  ),
  article(
    "materials",
    "Where course materials live",
    "Course materials live in WiseNet, also called eKOSH. Open Where things live and choose Open WiseNet for the external institutional sign-in page. Sign in there with your institutional account. The prototype does not access course content or credentials. The Marketing course example here is synthetic.",
    ["marketing", "slides", "materials", "wisenet", "notes"],
    "/directory",
  ),
  article(
    "cancelled",
    "Class Not Conducted",
    "A Class Not Conducted session is excluded from held and recorded session counts. It is not an absence.",
    ["cancelled", "conducted", "cancellation"],
  ),
  article(
    "missing",
    "Missing or unmarked sessions",
    "Attendance Not Marked means no marked record is available. Compare held with recorded sessions. A gap needs review; the prototype does not establish its cause. Open the session to draft a query.",
    [
      "missing",
      "unmarked",
      "gap",
      "not marked",
      "incomplete",
      "sessions missing",
    ],
  ),
  article(
    "contact",
    "Who to contact",
    "Contact PGPM Programme Office (demo) through the approved query channel. This prototype has no staff connection. Use a structured draft for an attendance query.",
    ["contact", "owner", "office", "helpdesk", "email"],
    "/query/new",
  ),
  article(
    "response",
    "Query response expectations",
    "Example service expectation: acknowledgement within 2 working days and review within 5 working days. These are demonstration values, not an institutional commitment.",
    ["response", "turnaround", "acknowledge", "waiting", "days"],
  ),
  article(
    "alerts",
    "How alerts work",
    "Alerts compare recorded attendance with the configurable example threshold and warning band. They are informational, may be incomplete when records are missing and never change attendance. Check sessions, eligibility for leave or raise a query.",
    ["alert", "warning", "threshold", "low", "risk"],
  ),
  article(
    "privacy",
    "Your data in this prototype",
    "Only synthetic records are included. Preferences, query drafts, leave drafts and pilot responses stay in this browser. No trackers, external AI or write-back. Reset demo data clears local storage.",
    ["privacy", "data", "reset", "stored", "delete"],
    "/about",
  ),
  article(
    "timetable",
    "Find your timetable",
    "Open Timetable for day, week and month views. Select a session for its room, faculty and status. All displayed times are IST.",
    ["timetable", "room", "schedule", "calendar", "time"],
    "/timetable",
  ),
  article(
    "freshness",
    "Understand last updated",
    "Last updated is the latest recorded timestamp for the displayed course and period. An old timestamp does not establish why records lag. A missing timestamp means no records have been marked.",
    ["updated", "freshness", "current", "stale"],
  ),
  article(
    "search",
    "Find anything",
    "Use Search for courses, sessions, policies, FAQs, pages and resource entries. Normal screens remain available when the helper is disabled.",
    ["search", "find", "navigation"],
    "/search",
  ),
]);
save("directory", [
  {
    need: "Course materials and Marketing slides",
    whereItLives: "WiseNet",
    howToGetThere:
      "Open WiseNet / eKOSH, sign in, then choose your course materials.",
    externalUrl: "https://ekosh.spjimr.org/login/index.php",
  },
  {
    need: "Attendance records",
    whereItLives: "Student portal",
    howToGetThere: "Student portal > Attendance",
  },
  {
    need: "Medical leave application",
    whereItLives: "Student portal",
    howToGetThere: "Student portal > Apply for leave",
  },
  {
    need: "Timetable and rooms",
    whereItLives: "Student portal",
    howToGetThere: "Student portal > Timetable",
  },
  {
    need: "Course announcements",
    whereItLives: "Course email",
    howToGetThere: "Course email > course updates",
  },
  {
    need: "Attendance query ownership",
    whereItLives: "Programme Office",
    howToGetThere: "Approved query channel > attendance owner (demo)",
  },
]);
const announcements = [
  "Tomorrow’s room update",
  "December timetable is ready",
  "Operations case materials",
  "Leave evidence reminder",
  "Programme Office consultation hours",
  "Marketing slides available",
  "Attendance review window",
  "Analytics practice workbook",
  "Next week’s schedule",
  "Term resource directory",
];
save(
  "announcements",
  announcements.map((title, i) => ({
    id: `u${i + 1}`,
    title,
    body: [
      "Check the timetable for the latest room and session details.",
      "Synthetic announcement for this demonstration. Open the directory to find the relevant channel.",
    ][i % 2],
    source: ["Portal", "Course email", "WiseNet", "Programme Office"][i % 4],
    postedAt: `2026-12-${String(10 - Math.floor(random() * 5)).padStart(2, "0")}T08:00:00+05:30`,
    read: i > 3,
  })),
);
console.log("Generated seeded synthetic dataset (seed 2205).");

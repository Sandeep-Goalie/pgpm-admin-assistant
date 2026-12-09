import Fuse from "fuse.js";
import { courses, sessions, articles, directory } from "./data";
import { dateLabel } from "./format";
export const pages = [
  ["My Day", "/"],
  ["Attendance (all courses)", "/attendance"],
  ["Timetable", "/timetable"],
  ["Apply for leave", "/leave/new"],
  ["Raise an attendance query", "/query/new"],
  ["Policies and FAQ", "/help"],
  ["Where things live", "/directory"],
  ["Updates", "/updates"],
  ["Settings", "/settings"],
  ["About this prototype", "/about"],
  ["Before vs after", "/compare"],
];
export const searchItems = [
  ...pages.map(([title, route]) => ({
    type: "Pages",
    title,
    body:
      title === "Apply for leave"
        ? "Medical leave personal leave application"
        : "",
    route,
  })),
  ...courses.map((c) => ({
    type: "Courses",
    title: c.title,
    body: c.code,
    route: `/attendance/${c.id}`,
  })),
  ...sessions.map((s) => ({
    type: "Sessions",
    title: `${courses.find((c) => c.id === s.courseId)!.title}, Session ${s.number}`,
    body: `${dateLabel(s.date)} ${s.start} ${s.room}`,
    route: `/timetable?session=${s.id}&day=${s.date}`,
  })),
  ...articles.map((a) => ({
    type: "Help articles",
    title: a.title,
    body: a.body,
    route: `/help#${a.id}`,
  })),
  ...directory.map((d) => ({
    type: "Directory",
    title: d.need,
    body: d.whereItLives + " " + d.howToGetThere,
    route: "/directory",
  })),
];
const index = new Fuse(searchItems, {
  keys: ["title", "body"],
  threshold: 0.32,
  ignoreLocation: true,
});
export const search = (q: string) =>
  q.trim() ? index.search(q).map((r) => r.item) : [];

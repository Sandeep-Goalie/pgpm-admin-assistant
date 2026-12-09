import configJson from "../data/config.json";
import studentJson from "../data/students.json";
import courseJson from "../data/courses.json";
import sessionJson from "../data/sessions.json";
import recordJson from "../data/attendance.json";
import helpJson from "../data/help.json";
import directoryJson from "../data/directory.json";
import announcementJson from "../data/announcements.json";
import type {
  Config,
  Student,
  Course,
  Session,
  AttendanceRecord,
  HelpArticle,
  DirectoryEntry,
  Announcement,
} from "../types";
export const config = configJson as Config,
  students = studentJson as Student[],
  courses = courseJson as Course[],
  sessions = sessionJson as Session[],
  records = recordJson as AttendanceRecord[],
  articles = helpJson as HelpArticle[],
  directory = directoryJson as DirectoryEntry[],
  announcements = announcementJson as Announcement[];

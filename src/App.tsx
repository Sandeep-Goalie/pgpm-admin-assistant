import { useFocusTrap } from "./lib/useFocusTrap";
import { useState, useEffect, useCallback } from "react";
import {
  HashRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  Search,
  MessageCircle,
  MoreHorizontal,
  Settings as SettingsIcon,
  BookOpen,
  FolderOpen,
  Bell,
  Leaf,
  Moon,
  Sun,
  Info,
  Menu,
  X,
  ClipboardList,
} from "lucide-react";
import { Provider, useApp } from "./context";
import { students, announcements } from "./lib/data";
import MyDay, { UpdatesList } from "./pages/MyDay";
import Attendance from "./pages/Attendance";
import Timetable from "./pages/Timetable";
import QueryForm, { QueryStatus } from "./pages/Query";
import Leave, { LeaveStatus } from "./pages/Leave";
import {
  Help,
  Directory,
  SearchPage,
  Compare,
  About,
} from "./pages/Information";
import Assistant from "./pages/Assistant";
import Settings, { Pilot } from "./pages/Settings";
import { Section } from "./components/ui";
const nav = [
  ["/", LayoutDashboard, "My Day"],
  ["/attendance", BarChart3, "Attendance"],
  ["/timetable", CalendarDays, "Timetable"],
  ["/leave/new", ClipboardList, "Apply for leave"],
  ["/help", BookOpen, "Policies and FAQ"],
  ["/directory", FolderOpen, "Where things live"],
  ["/updates", Bell, "Updates"],
] as const;
function Shell() {
  const { state, set } = useApp();
  const [drawer, setDrawer] = useState(false);
  const [more, setMore] = useState(false);
  const [rail, setRail] = useState(false);
  const [banner, setBanner] = useState(false);
  const [q, setQ] = useState("");
  const closeMore = useCallback(() => setMore(false), []);
  useFocusTrap(more, ".more-sheet", closeMore);
  const location = useLocation();
  const navigate = useNavigate();
  const student = students.find((s) => s.id === state.studentId)!;
  useEffect(() => {
    setDrawer(false);
    setMore(false);
    setRail(false);
    if (
      document.activeElement?.getAttribute("aria-label") !== "Search everything"
    )
      document.getElementById("main")?.focus();
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawer(false);
        setMore(false);
        setRail(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const unread = announcements.filter((a) => !state.read.includes(a.id)).length;
  return (
    <>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <div className={`demo-banner ${banner ? "expanded" : ""}`}>
        <Info size={14} />
        <span>
          Prototype for a student consulting project. Synthetic demo data. Not
          an official SPJIMR system.
        </span>
        <button
          aria-label="Expand demo notice"
          onClick={() => setBanner(!banner)}
        >
          {banner ? "Less" : "Details"}
        </button>
      </div>
      <aside className={`rail ${rail ? "rail-expanded" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Leaf size={23} />
          </span>
          <span>
            PGPM<span>Admin Assistant</span>
          </span>
        </Link>
        <span className="rail-label">STUDENT WORKSPACE</span>
        <nav aria-label="Main navigation">
          {nav.map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              <Icon size={20} />
              <span>{label}</span>
              {to === "/updates" && unread > 0 && <small>{unread}</small>}
            </NavLink>
          ))}
        </nav>
        <div className="rail-bottom">
          <div className="concept-tag">
            <span className="chip">Student concept</span>
            <p>
              A little less admin.
              <br />A little more clarity.
            </p>
          </div>
          <NavLink to="/settings">
            <SettingsIcon size={19} />
            <span>Settings</span>
          </NavLink>
          <NavLink to="/about">
            <Info size={19} />
            <span>About this prototype</span>
          </NavLink>
        </div>
      </aside>
      <div className="app-shell">
        <header className="topbar">
          <button
            className="tablet-menu icon-button"
            aria-label="Toggle navigation"
            onClick={() => setRail(!rail)}
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumb">
            Student workspace <span>/</span>{" "}
            {location.pathname === "/"
              ? "My Day"
              : location.pathname.split("/")[1]}
          </div>
          <form
            className="global-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/search?q=${encodeURIComponent(q)}`);
            }}
          >
            <Search size={17} />
            <input
              aria-label="Search everything"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                if (e.target.value.length >= 3)
                  navigate(`/search?q=${encodeURIComponent(e.target.value)}`, {
                    replace: true,
                  });
              }}
              placeholder="Search anything…"
            />
            <kbd>↵</kbd>
          </form>
          <button
            className="theme-toggle icon-button"
            aria-label={
              state.theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            aria-pressed={state.theme === "dark"}
            title={
              state.theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            onClick={() =>
              set({ theme: state.theme === "dark" ? "light" : "dark" })
            }
          >
            {state.theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <Link
            to="/updates"
            className="icon-button notification"
            aria-label={`${unread} unread updates`}
          >
            <Bell size={20} />
            {unread > 0 && <i />}
          </Link>
          <Link className="profile" to="/settings">
            <span className="avatar">{student.displayName.slice(0, 1)}</span>
            <span>
              {student.displayName}
              <small>PGPM · Batch 22 (demo)</small>
            </span>
          </Link>
        </header>
        <main id="main" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<MyDay />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/attendance/:courseId" element={<Attendance />} />
            <Route path="/timetable" element={<Timetable />} />
            <Route
              path="/query/new"
              element={<QueryForm key={location.search} />}
            />
            <Route path="/query/:ref" element={<QueryStatus />} />
            <Route path="/leave/new" element={<Leave />} />
            <Route path="/leave/:ref" element={<LeaveStatus />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/help" element={<Help />} />
            <Route path="/directory" element={<Directory />} />
            <Route
              path="/updates"
              element={
                <>
                  <div className="page-intro">
                    <div>
                      <span className="eyebrow">STAY IN THE LOOP</span>
                      <h1>Updates</h1>
                      <p>Synthetic announcements from the channels you use.</p>
                    </div>
                  </div>
                  <Section title="All announcements">
                    <UpdatesList all />
                  </Section>
                </>
              }
            />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="/compare" element={<Compare />} />
            <Route
              path="*"
              element={
                <Section title="Page not found">
                  <Link to="/">Back to My Day</Link>
                </Section>
              }
            />
          </Routes>
          <footer>
            Built for a clearer student day.{" "}
            <Link to="/about">About this prototype</Link>
            <span>Synthetic demo data only</span>
          </footer>
        </main>
      </div>
      {state.helper && location.pathname !== "/assistant" && (
        <button
          className="helper-fab"
          onClick={() => setDrawer(!drawer)}
          aria-label="Open chat helper"
        >
          <MessageCircle size={21} /> Chat helper
        </button>
      )}
      {drawer && state.helper && (
        <aside className="helper-drawer" aria-label="Chat helper drawer">
          <div className="drawer-heading">
            <h2>Chat helper</h2>
            <button
              className="icon-button"
              autoFocus
              onClick={() => setDrawer(false)}
              aria-label="Close chat helper"
            >
              <X size={21} />
            </button>
          </div>
          <Assistant drawer />
        </aside>
      )}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <NavLink to="/" end>
          <LayoutDashboard size={20} />
          My Day
        </NavLink>
        <NavLink to="/attendance">
          <BarChart3 size={20} />
          Attendance
        </NavLink>
        <NavLink to="/search">
          <Search size={20} />
          Search
        </NavLink>
        {state.helper && (
          <NavLink to="/assistant">
            <MessageCircle size={20} />
            Helper
          </NavLink>
        )}
        <button onClick={() => setMore(!more)} aria-expanded={more}>
          <MoreHorizontal size={20} />
          More
        </button>
      </nav>
      {more && (
        <div className="overlay" onClick={() => setMore(false)}>
          <section
            className="more-sheet sheet"
            role="dialog"
            aria-modal="true"
            aria-label="More screens"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              autoFocus
              onClick={() => setMore(false)}
              aria-label="Close more screens"
            >
              ×
            </button>
            <h2>More</h2>
            {[
              ["Timetable", "/timetable"],
              ["Apply for leave", "/leave/new"],
              ["Raise an attendance query", "/query/new"],
              ["Policies and FAQ", "/help"],
              ["Where things live", "/directory"],
              ["Updates", "/updates"],
              ["Settings", "/settings"],
              ["About this prototype", "/about"],
              ["Before vs after", "/compare"],
            ].map(([label, to]) => (
              <Link key={to} to={to}>
                {label}
              </Link>
            ))}
          </section>
        </div>
      )}
      <Pilot />
    </>
  );
}
export default function App() {
  return (
    <Provider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </Provider>
  );
}

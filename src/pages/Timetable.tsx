import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  addDays,
  startOfWeek,
  endOfWeek,
  format,
  eachDayOfInterval,
  endOfMonth,
  startOfMonth,
} from "date-fns";
import { sessions, config, courses } from "../lib/data";
import { dateLabel } from "../lib/format";
import { Section, SessionCard, SessionDetail, Empty } from "../components/ui";
import type { Session } from "../types";
export default function Timetable() {
  const [params, setParams] = useSearchParams();
  const day = params.get("day") || config.demoToday;
  const [view, setView] = useState("day");
  const [detail, setDetail] = useState<Session | null>(
    sessions.find((s) => s.id === params.get("session")) || null,
  );
  const date = new Date(day + "T12:00:00");
  const range =
    view === "day"
      ? [date, date]
      : view === "week"
        ? [
            startOfWeek(date, { weekStartsOn: 1 }),
            endOfWeek(date, { weekStartsOn: 1 }),
          ]
        : [startOfMonth(date), endOfMonth(date)];
  const days = eachDayOfInterval({ start: range[0], end: range[1] });
  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">MAKE ROOM FOR YOUR DAY</span>
          <h1>Timetable</h1>
          <p>Session times, rooms and details. All times in IST.</p>
        </div>
        <div className="segmented">
          {["day", "week", "month"].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <Section
        title={
          view === "day"
            ? dateLabel(day)
            : `${dateLabel(format(range[0], "yyyy-MM-dd"))} to ${dateLabel(format(range[1], "yyyy-MM-dd"))}`
        }
      >
        <div className="filters">
          <button
            className="button"
            onClick={() =>
              setParams({
                day: format(
                  addDays(
                    date,
                    view === "day" ? -1 : view === "week" ? -7 : -30,
                  ),
                  "yyyy-MM-dd",
                ),
              })
            }
          >
            Previous
          </button>
          <label>
            Date
            <input
              type="date"
              value={day}
              onChange={(e) =>
                e.target.value && setParams({ day: e.target.value })
              }
            />
          </label>
          <button
            className="button"
            onClick={() =>
              setParams({
                day: format(
                  addDays(date, view === "day" ? 1 : view === "week" ? 7 : 30),
                  "yyyy-MM-dd",
                ),
              })
            }
          >
            Next
          </button>
          <button
            className="text-link"
            onClick={() => setParams({ day: config.demoToday })}
          >
            Demo today
          </button>
        </div>
        <div className={view === "month" ? "month-grid" : ""}>
          {days.map((d) => {
            const key = format(d, "yyyy-MM-dd");
            const list = sessions
              .filter((s) => s.date === key)
              .sort((a, b) => a.start.localeCompare(b.start));
            return (
              <div key={key} className={view === "month" ? "calendar-day" : ""}>
                {view !== "day" && (
                  <h3>
                    {view === "month" ? format(d, "EEE d MMM") : dateLabel(key)}
                  </h3>
                )}
                {list.length ? (
                  list.map((s) =>
                    view === "month" ? (
                      <button
                        key={s.id}
                        onClick={() => setDetail(s)}
                        className="calendar-session"
                      >
                        <span>{s.start} IST</span>
                        {courses.find((c) => c.id === s.courseId)!.code}
                      </button>
                    ) : (
                      <SessionCard key={s.id} session={s} onOpen={setDetail} />
                    ),
                  )
                ) : view === "month" ? (
                  <small>No sessions</small>
                ) : (
                  <Empty>No sessions today</Empty>
                )}
              </div>
            );
          })}
        </div>
      </Section>
      {detail && (
        <SessionDetail session={detail} close={() => setDetail(null)} />
      )}
    </>
  );
}

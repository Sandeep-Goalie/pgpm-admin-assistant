import { describe, it, expect } from "vitest";
import { summarise, upcomingBuffer } from "../src/lib/attendance";
import { config, sessions, records, students } from "../src/lib/data";
describe("attendance calculations", () => {
  it("derives the 16 held / 8 recorded gap without treating unmarked as absent", () => {
    const s = summarise("c3", students[2].id, sessions, records, config);
    expect(s.heldSessions).toBe(16);
    expect(s.recordedSessions).toBe(8);
    expect(s.gap).toBe(true);
    expect(s.status).toBe("mixed");
    expect(s.lastUpdated).toBe("2026-12-01T10:00:00+05:30");
    expect(s.percent).toBe(87.5);
  });
  it("derives near and below example threshold scenarios", () => {
    expect(
      summarise("c1", students[1].id, sessions, records, config).percent,
    ).toBeCloseTo(77.78, 1);
    expect(
      summarise("c1", students[1].id, sessions, records, config).alert,
    ).toBe("near-threshold");
    expect(
      summarise("c2", students[1].id, sessions, records, config).percent,
    ).toBeCloseTo(72.22, 1);
    expect(
      summarise("c2", students[1].id, sessions, records, config).alert,
    ).toBe("below-threshold");
  });
  it("shows null rather than zero when no sessions are held or none are marked", () => {
    expect(
      summarise("c1", students[0].id, [], records, config).percent,
    ).toBeNull();
    expect(
      summarise("c3", students[2].id, sessions, [], config).percent,
    ).toBeNull();
  });
  it("counts late and sanctioned leave under the configurable example rule", () => {
    const normal = summarise("c1", students[0].id, sessions, records, config);
    const strict = summarise("c1", students[0].id, sessions, records, {
      ...config,
      countedStates: ["present"],
    });
    expect(normal.attendedSessions - strict.attendedSessions).toBe(2);
  });
  it("changes alert bands when only config changes", () => {
    const s = summarise("c1", students[1].id, sessions, records, {
      ...config,
      attendanceThresholdPercent: 80,
    });
    expect(s.alert).toBe("below-threshold");
  });
  it("computes further attended sessions to reach the threshold", () => {
    const s = summarise("c2", students[1].id, sessions, records, config);
    expect(s.sessionsNeededToStayAbove).toBe(2);
    expect(
      ((s.attendedSessions + 2) / (s.recordedSessions + 2)) * 100,
    ).toBeGreaterThanOrEqual(config.attendanceThresholdPercent);
    expect(upcomingBuffer(14, 18, config.attendanceThresholdPercent)).toBe(0);
  });
  it("filters both held and recorded counts using exact dates", () => {
    const term = summarise("c1", students[0].id, sessions, records, config);
    const nov = summarise("c1", students[0].id, sessions, records, config, [
      "2026-11-01",
      "2026-11-30",
    ]);
    const week = summarise("c1", students[0].id, sessions, records, config, [
      "2026-12-07",
      "2026-12-13",
    ]);
    expect(nov.heldSessions).toBe(10);
    expect(week.heldSessions).toBe(2);
    expect(term.heldSessions).not.toBe(nov.heldSessions);
  });
  it("excludes a class not conducted from denominator", () => {
    const s = summarise("c5", students[0].id, sessions, records, {
      ...config,
      demoToday: "2027-01-31",
    });
    expect(s.heldSessions).toBe(18);
  });
});

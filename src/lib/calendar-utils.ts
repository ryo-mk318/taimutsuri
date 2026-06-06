import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  format,
  parseISO,
} from "date-fns";
import type { AppEvent } from "./types";

export const WEEKDAYS_JA = ["日", "月", "火", "水", "木", "金", "土"];

// 月表示の 6 週 × 7 日 = 42 マスを生成（週は日曜始まり）
export function getMonthGrid(anchor: Date): Date[] {
  const start = startOfWeek(startOfMonth(anchor), { weekStartsOn: 0 });
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(addDays(start, i));
  }
  return days;
}

// 週表示の 7 日を生成
export function getWeekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor, { weekStartsOn: 0 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

// 月グリッドが必要とする時間範囲（API クエリ用）
export function getMonthRange(anchor: Date): { timeMin: string; timeMax: string } {
  const timeMin = startOfWeek(startOfMonth(anchor), {
    weekStartsOn: 0,
  }).toISOString();
  const timeMax = endOfWeek(endOfMonth(anchor), {
    weekStartsOn: 0,
  }).toISOString();
  return { timeMin, timeMax };
}

export function getWeekRange(anchor: Date): { timeMin: string; timeMax: string } {
  return {
    timeMin: startOfWeek(anchor, { weekStartsOn: 0 }).toISOString(),
    timeMax: endOfWeek(anchor, { weekStartsOn: 0 }).toISOString(),
  };
}

// 終日予定は end が翌日になっているため、表示判定では end を 1 日戻す
function eventDateRange(ev: AppEvent): { start: Date; end: Date } {
  const start = ev.allDay ? parseISO(ev.start) : parseISO(ev.start);
  let end = ev.allDay ? addDays(parseISO(ev.end), -1) : parseISO(ev.end);
  if (end < start) end = start;
  return { start, end };
}

// 指定日に表示すべき予定を返す（終日・複数日対応）
export function eventsForDay(events: AppEvent[], day: Date): AppEvent[] {
  return events
    .filter((ev) => {
      const { start, end } = eventDateRange(ev);
      // day が [start日, end日] の範囲に含まれるか（日単位）
      const dayStart = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate()
      );
      const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      return dayStart >= s && dayStart <= e;
    })
    .sort((a, b) => {
      // 終日を先に、その後は開始時刻順
      if (a.allDay && !b.allDay) return -1;
      if (!a.allDay && b.allDay) return 1;
      return parseISO(a.start).getTime() - parseISO(b.start).getTime();
    });
}

export function formatEventTime(ev: AppEvent): string {
  if (ev.allDay) return "終日";
  return format(parseISO(ev.start), "HH:mm");
}

export { isSameDay, format, parseISO };

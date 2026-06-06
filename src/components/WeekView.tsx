"use client";

import {
  getWeekDays,
  eventsForDay,
  WEEKDAYS_JA,
} from "@/lib/calendar-utils";
import { isToday, parseISO, format } from "date-fns";
import type { AppEvent } from "@/lib/types";

type Props = {
  anchor: Date;
  events: AppEvent[];
  colorMap: Record<string, string>;
  onEventClick: (ev: AppEvent) => void;
  onDayClick: (day: Date) => void;
};

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 48; // px

export default function WeekView({
  anchor,
  events,
  colorMap,
  onEventClick,
  onDayClick,
}: Props) {
  const days = getWeekDays(anchor);

  return (
    <div className="flex h-full flex-col">
      {/* 終日行 + 曜日ヘッダー */}
      <div className="sticky top-0 z-10 grid grid-cols-[3rem_repeat(7,1fr)] border-b border-gray-200 bg-white">
        <div className="border-r border-gray-100" />
        {days.map((day) => {
          const today = isToday(day);
          const dow = day.getDay();
          return (
            <div
              key={day.toISOString()}
              className="border-r border-gray-100 py-1 text-center"
            >
              <div
                className={`text-[11px] ${
                  dow === 0
                    ? "text-red-400"
                    : dow === 6
                      ? "text-blue-400"
                      : "text-gray-400"
                }`}
              >
                {WEEKDAYS_JA[dow]}
              </div>
              <div className="flex justify-center">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                    today ? "bg-brand text-white" : "text-gray-700"
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 終日予定の帯 */}
      <div className="grid grid-cols-[3rem_repeat(7,1fr)] border-b border-gray-200 bg-white">
        <div className="flex items-center justify-end pr-1 text-[10px] text-gray-400">
          終日
        </div>
        {days.map((day) => {
          const allDay = eventsForDay(events, day).filter((e) => e.allDay);
          return (
            <div
              key={day.toISOString()}
              className="min-h-[1.75rem] space-y-0.5 border-r border-gray-100 p-0.5"
              onClick={() => onDayClick(day)}
            >
              {allDay.map((ev) => {
                const color = colorMap[ev.calendarId] ?? "#3aa17e";
                return (
                  <button
                    key={ev.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick(ev);
                    }}
                    className="block w-full truncate rounded px-1 text-left text-[10px] text-white"
                    style={{ backgroundColor: color }}
                  >
                    {ev.title}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* 時間グリッド */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-[3rem_repeat(7,1fr)]">
          {/* 時刻ラベル */}
          <div className="relative">
            {HOURS.map((h) => (
              <div
                key={h}
                style={{ height: HOUR_HEIGHT }}
                className="relative border-r border-gray-100"
              >
                <span className="absolute -top-1.5 right-1 text-[10px] text-gray-400">
                  {h > 0 ? `${h}:00` : ""}
                </span>
              </div>
            ))}
          </div>

          {/* 各曜日の列 */}
          {days.map((day) => {
            const timed = eventsForDay(events, day).filter((e) => !e.allDay);
            return (
              <div
                key={day.toISOString()}
                className="relative border-r border-gray-100"
                onClick={() => onDayClick(day)}
              >
                {HOURS.map((h) => (
                  <div
                    key={h}
                    style={{ height: HOUR_HEIGHT }}
                    className="border-b border-gray-100"
                  />
                ))}

                {timed.map((ev) => {
                  const color = colorMap[ev.calendarId] ?? "#3aa17e";
                  const start = parseISO(ev.start);
                  const end = parseISO(ev.end);
                  const top =
                    (start.getHours() + start.getMinutes() / 60) * HOUR_HEIGHT;
                  const rawHeight =
                    ((end.getTime() - start.getTime()) / 3600000) * HOUR_HEIGHT;
                  const height = Math.max(rawHeight, 18);
                  return (
                    <button
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(ev);
                      }}
                      className="absolute left-0.5 right-0.5 overflow-hidden rounded px-1 py-0.5 text-left text-[10px] leading-tight text-white shadow-sm"
                      style={{
                        top,
                        height,
                        backgroundColor: color,
                      }}
                    >
                      <span className="font-semibold">{format(start, "HH:mm")}</span>{" "}
                      {ev.title}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  getMonthGrid,
  eventsForDay,
  formatEventTime,
  WEEKDAYS_JA,
} from "@/lib/calendar-utils";
import { isSameMonth, isToday } from "date-fns";
import type { AppEvent } from "@/lib/types";

type Props = {
  anchor: Date;
  events: AppEvent[];
  colorMap: Record<string, string>;
  onEventClick: (ev: AppEvent) => void;
  onDayClick: (day: Date) => void;
};

const MAX_VISIBLE = 3;

export default function MonthView({
  anchor,
  events,
  colorMap,
  onEventClick,
  onDayClick,
}: Props) {
  const days = getMonthGrid(anchor);

  return (
    <div className="flex h-full flex-col">
      {/* 曜日ヘッダー */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-white">
        {WEEKDAYS_JA.map((wd, i) => (
          <div
            key={wd}
            className={`py-2 text-center text-xs font-semibold ${
              i === 0 ? "text-red-400" : i === 6 ? "text-blue-400" : "text-gray-400"
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* 日付グリッド */}
      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {days.map((day, idx) => {
          const dayEvents = eventsForDay(events, day);
          const inMonth = isSameMonth(day, anchor);
          const today = isToday(day);
          const dow = day.getDay();

          return (
            <div
              key={idx}
              onClick={() => onDayClick(day)}
              className={`group flex min-h-0 cursor-pointer flex-col border-b border-r border-gray-100 p-1 ${
                inMonth ? "bg-white" : "bg-gray-50"
              } hover:bg-brand-light/40`}
            >
              <div className="flex justify-center">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                    today
                      ? "bg-brand text-white"
                      : inMonth
                        ? dow === 0
                          ? "text-red-500"
                          : dow === 6
                            ? "text-blue-500"
                            : "text-gray-700"
                        : "text-gray-300"
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>

              <div className="mt-0.5 space-y-0.5 overflow-hidden">
                {dayEvents.slice(0, MAX_VISIBLE).map((ev) => {
                  const color = colorMap[ev.calendarId] ?? "#3aa17e";
                  return (
                    <button
                      key={ev.id + ev.calendarId}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(ev);
                      }}
                      className="block w-full truncate rounded px-1 py-0.5 text-left text-[11px] leading-tight transition hover:opacity-80"
                      style={
                        ev.allDay
                          ? { backgroundColor: color, color: "#fff" }
                          : { color: "#374151" }
                      }
                    >
                      {!ev.allDay && (
                        <span
                          className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle"
                          style={{ backgroundColor: color }}
                        />
                      )}
                      {!ev.allDay && (
                        <span className="mr-1 text-gray-400">
                          {formatEventTime(ev)}
                        </span>
                      )}
                      {ev.title}
                    </button>
                  );
                })}
                {dayEvents.length > MAX_VISIBLE && (
                  <div className="px-1 text-[10px] font-medium text-gray-400">
                    ほか {dayEvents.length - MAX_VISIBLE} 件
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

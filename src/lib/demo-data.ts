import { addDays, format, setHours, setMinutes, startOfDay } from "date-fns";
import type { AppCalendar, AppEvent } from "./types";

export const DEMO_CALENDARS: AppCalendar[] = [
  {
    id: "family",
    summary: "家族",
    description: null,
    backgroundColor: "#3aa17e",
    foregroundColor: "#ffffff",
    primary: true,
    accessRole: "owner",
    writable: true,
  },
  {
    id: "work",
    summary: "仕事",
    description: null,
    backgroundColor: "#4285f4",
    foregroundColor: "#ffffff",
    primary: false,
    accessRole: "owner",
    writable: true,
  },
  {
    id: "shared",
    summary: "友達グループ",
    description: null,
    backgroundColor: "#f4b400",
    foregroundColor: "#ffffff",
    primary: false,
    accessRole: "writer",
    writable: true,
  },
];

function dt(base: Date, hour: number, minute = 0) {
  return setMinutes(setHours(base, hour), minute).toISOString();
}

function dateStr(d: Date) {
  return format(d, "yyyy-MM-dd");
}

export function makeDemoEvents(): AppEvent[] {
  const today = startOfDay(new Date());
  const events: AppEvent[] = [
    // 今日
    {
      id: "demo-1",
      calendarId: "work",
      title: "チームミーティング",
      description: "週次の進捗確認",
      location: "会議室A",
      start: dt(today, 10),
      end: dt(today, 11),
      allDay: false,
      color: null,
      htmlLink: null,
      creator: "demo@example.com",
    },
    {
      id: "demo-2",
      calendarId: "family",
      title: "ランチ 🍱",
      description: null,
      location: null,
      start: dt(today, 12),
      end: dt(today, 13),
      allDay: false,
      color: null,
      htmlLink: null,
      creator: "demo@example.com",
    },
    // 明日
    {
      id: "demo-3",
      calendarId: "shared",
      title: "BBQ 🔥",
      description: "みんなで河原でBBQ！",
      location: "○○公園",
      start: dateStr(addDays(today, 1)),
      end: dateStr(addDays(today, 2)),
      allDay: true,
      color: null,
      htmlLink: null,
      creator: "friend@example.com",
    },
    {
      id: "demo-4",
      calendarId: "work",
      title: "プレゼン資料作成",
      description: null,
      location: null,
      start: dt(addDays(today, 1), 14),
      end: dt(addDays(today, 1), 17),
      allDay: false,
      color: null,
      htmlLink: null,
      creator: "demo@example.com",
    },
    // 3日後
    {
      id: "demo-5",
      calendarId: "family",
      title: "歯医者 🦷",
      description: null,
      location: "○○歯科クリニック",
      start: dt(addDays(today, 3), 11),
      end: dt(addDays(today, 3), 12),
      allDay: false,
      color: null,
      htmlLink: null,
      creator: "demo@example.com",
    },
    // 来週
    {
      id: "demo-6",
      calendarId: "family",
      title: "誕生日パーティー 🎂",
      description: "ケーキを忘れずに！",
      location: "自宅",
      start: dt(addDays(today, 7), 18),
      end: dt(addDays(today, 7), 21),
      allDay: false,
      color: null,
      htmlLink: null,
      creator: "demo@example.com",
    },
    {
      id: "demo-7",
      calendarId: "work",
      title: "出張 ✈️",
      description: "大阪オフィス訪問",
      location: "大阪",
      start: dateStr(addDays(today, 8)),
      end: dateStr(addDays(today, 10)),
      allDay: true,
      color: null,
      htmlLink: null,
      creator: "demo@example.com",
    },
    {
      id: "demo-8",
      calendarId: "shared",
      title: "映画 🎬",
      description: null,
      location: "○○シネマ",
      start: dt(addDays(today, 5), 19),
      end: dt(addDays(today, 5), 21, 30),
      allDay: false,
      color: null,
      htmlLink: null,
      creator: "friend@example.com",
    },
  ];

  return events;
}

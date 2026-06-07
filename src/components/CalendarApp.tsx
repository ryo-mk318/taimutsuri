"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { addMonths, addWeeks, format } from "date-fns";
import type { AppCalendar, AppEvent } from "@/lib/types";
import {
  getMonthRange,
  getWeekRange,
} from "@/lib/calendar-utils";
import Header from "./Header";
import CalendarSidebar from "./CalendarSidebar";
import MonthView from "./MonthView";
import WeekView from "./WeekView";
import EventModal from "./EventModal";
import { DEMO_CALENDARS, makeDemoEvents } from "@/lib/demo-data";

type ViewMode = "month" | "week";

type User = { name: string; email: string; image: string | null };

export default function CalendarApp({
  user,
  demo = false,
}: {
  user: User;
  demo?: boolean;
}) {
  const [calendars, setCalendars] = useState<AppCalendar[]>(
    demo ? DEMO_CALENDARS : []
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    demo ? new Set(DEMO_CALENDARS.map((c) => c.id)) : new Set()
  );
  const [events, setEvents] = useState<AppEvent[]>(
    demo ? makeDemoEvents() : []
  );
  const [anchor, setAnchor] = useState<Date>(new Date());
  const [view, setView] = useState<ViewMode>("month");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // モーダル: 新規作成 or 編集対象
  const [modalEvent, setModalEvent] = useState<AppEvent | null>(null);
  const [modalDate, setModalDate] = useState<Date | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // カレンダーの色マップ
  const colorMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of calendars) m[c.id] = c.backgroundColor;
    return m;
  }, [calendars]);

  const STORAGE_KEY = `taimutsuri:selected:${user.email}`;

  // カレンダー一覧を取得（デモ時はスキップ）
  useEffect(() => {
    if (demo) return;
    (async () => {
      try {
        const res = await fetch("/api/calendars");
        if (!res.ok) return;
        const data = await res.json();
        const cals: AppCalendar[] = data.calendars ?? [];
        setCalendars(cals);

        // localStorage に保存済みの選択状態を復元。
        // 初回（保存なし）は全カレンダーを選択する。
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: string[] = JSON.parse(saved);
          // 取得したカレンダーのIDのうち保存済みのものだけを選択
          const valid = parsed.filter((id) => cals.some((c) => c.id === id));
          setSelectedIds(new Set(valid.length > 0 ? valid : cals.map((c) => c.id)));
        } else {
          setSelectedIds(new Set(cals.map((c) => c.id)));
        }
      } catch (e) {
        console.error(e);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);

  // 予定を取得（デモ時はスキップ）
  const fetchEvents = useCallback(async () => {
    if (demo) return;
    if (selectedIds.size === 0) {
      setEvents([]);
      return;
    }
    setLoading(true);
    try {
      const { timeMin, timeMax } =
        view === "month" ? getMonthRange(anchor) : getWeekRange(anchor);
      const params = new URLSearchParams({
        calendarIds: Array.from(selectedIds).join(","),
        timeMin,
        timeMax,
      });
      const res = await fetch(`/api/events?${params}`);
      if (!res.ok) {
        setEvents([]);
        return;
      }
      const data = await res.json();
      setEvents(data.events ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [anchor, view, selectedIds, demo]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // ナビゲーション
  const goPrev = () =>
    setAnchor((d) => (view === "month" ? addMonths(d, -1) : addWeeks(d, -1)));
  const goNext = () =>
    setAnchor((d) => (view === "month" ? addMonths(d, 1) : addWeeks(d, 1)));
  const goToday = () => setAnchor(new Date());

  const toggleCalendar = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      if (!demo) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      }
      return next;
    });
  };

  // 予定をクリック → 編集モーダル
  const openEvent = (ev: AppEvent) => {
    setModalEvent(ev);
    setModalDate(null);
    setModalOpen(true);
  };

  // 日付をクリック → 新規作成モーダル
  const openNewOnDate = (day: Date) => {
    setModalEvent(null);
    setModalDate(day);
    setModalOpen(true);
  };

  const openNew = () => {
    setModalEvent(null);
    setModalDate(anchor);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalEvent(null);
    setModalDate(null);
  };

  const writableCalendars = demo ? DEMO_CALENDARS : calendars.filter((c) => c.writable);

  const title = format(anchor, "yyyy年 M月");

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <Header
        title={title}
        view={view}
        user={user}
        loading={loading}
        onPrev={goPrev}
        onNext={goNext}
        onToday={goToday}
        onChangeView={setView}
        onNew={openNew}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
      />

      <div className="flex flex-1 overflow-hidden">
        <CalendarSidebar
          calendars={calendars}
          selectedIds={selectedIds}
          onToggle={toggleCalendar}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 overflow-auto">
          {view === "month" ? (
            <MonthView
              anchor={anchor}
              events={events}
              colorMap={colorMap}
              onEventClick={openEvent}
              onDayClick={openNewOnDate}
            />
          ) : (
            <WeekView
              anchor={anchor}
              events={events}
              colorMap={colorMap}
              onEventClick={openEvent}
              onDayClick={openNewOnDate}
            />
          )}
        </main>
      </div>

      {modalOpen && (
        <EventModal
          event={modalEvent}
          initialDate={modalDate}
          calendars={writableCalendars}
          currentUserEmail={user.email}
          onClose={closeModal}
          onSaved={() => {
            closeModal();
            fetchEvents();
          }}
          onDeleted={() => {
            closeModal();
            fetchEvents();
          }}
        />
      )}
    </div>
  );
}

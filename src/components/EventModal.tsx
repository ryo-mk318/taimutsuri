"use client";

import { useMemo, useState } from "react";
import { addHours, addDays, format, parseISO, setHours, setMinutes } from "date-fns";
import type { AppCalendar, AppEvent } from "@/lib/types";
import CommentThread from "./CommentThread";

type Props = {
  event: AppEvent | null; // null = 新規作成
  initialDate: Date | null;
  calendars: AppCalendar[]; // 書き込み可能なカレンダー
  currentUserEmail: string;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
};

function toLocalInput(d: Date): string {
  return format(d, "yyyy-MM-dd'T'HH:mm");
}
function toDateInput(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export default function EventModal({
  event,
  initialDate,
  calendars,
  currentUserEmail,
  onClose,
  onSaved,
  onDeleted,
}: Props) {
  const isEdit = Boolean(event);

  // 編集対象カレンダーが書き込み可能か
  const calendarWritable = useMemo(() => {
    if (!event) return calendars.length > 0;
    return calendars.some((c) => c.id === event.calendarId);
  }, [event, calendars]);

  // 初期値の算出
  const init = useMemo(() => {
    if (event) {
      if (event.allDay) {
        const start = parseISO(event.start);
        const endExclusive = parseISO(event.end);
        const endInclusive = addDays(endExclusive, -1);
        return {
          calendarId: event.calendarId,
          title: event.title === "(タイトルなし)" ? "" : event.title,
          location: event.location ?? "",
          description: event.description ?? "",
          allDay: true,
          start: toDateInput(start),
          end: toDateInput(endInclusive < start ? start : endInclusive),
        };
      }
      return {
        calendarId: event.calendarId,
        title: event.title === "(タイトルなし)" ? "" : event.title,
        location: event.location ?? "",
        description: event.description ?? "",
        allDay: false,
        start: toLocalInput(parseISO(event.start)),
        end: toLocalInput(parseISO(event.end)),
      };
    }
    // 新規: 指定日の次の正時から 1 時間
    const base = initialDate ?? new Date();
    const now = new Date();
    const startBase = setMinutes(
      setHours(base, base.toDateString() === now.toDateString() ? now.getHours() + 1 : 10),
      0
    );
    return {
      calendarId: calendars[0]?.id ?? "primary",
      title: "",
      location: "",
      description: "",
      allDay: false,
      start: toLocalInput(startBase),
      end: toLocalInput(addHours(startBase, 1)),
    };
  }, [event, initialDate, calendars]);

  const [calendarId, setCalendarId] = useState(init.calendarId);
  const [title, setTitle] = useState(init.title);
  const [location, setLocation] = useState(init.location);
  const [description, setDescription] = useState(init.description);
  const [allDay, setAllDay] = useState(init.allDay);
  const [start, setStart] = useState(init.start);
  const [end, setEnd] = useState(init.end);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 終日トグル時に入力形式を変換
  const toggleAllDay = (next: boolean) => {
    if (next) {
      // datetime-local → date
      const s = start ? new Date(start) : new Date();
      const e = end ? new Date(end) : new Date();
      setStart(toDateInput(s));
      setEnd(toDateInput(e));
    } else {
      const s = start ? new Date(start + "T00:00") : new Date();
      setStart(toLocalInput(setHours(s, 10)));
      setEnd(toLocalInput(setHours(s, 11)));
    }
    setAllDay(next);
  };

  const save = async () => {
    setError(null);
    if (!title.trim()) {
      setError("タイトルを入力してください");
      return;
    }
    setSaving(true);
    try {
      const payload: any = {
        calendarId,
        title: title.trim(),
        description,
        location,
        allDay,
      };
      if (allDay) {
        payload.start = start; // YYYY-MM-DD
        payload.end = toDateInput(addDays(new Date(end + "T00:00"), 1)); // 排他的終了日
      } else {
        payload.start = new Date(start).toISOString();
        payload.end = new Date(end).toISOString();
        if (new Date(end) <= new Date(start)) {
          setError("終了時刻は開始より後にしてください");
          setSaving(false);
          return;
        }
      }

      const res = isEdit
        ? await fetch(`/api/events/${event!.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (!res.ok) {
        setError("保存に失敗しました。Google カレンダーへの権限をご確認ください。");
        return;
      }
      onSaved();
    } catch (e) {
      setError("通信エラーが発生しました");
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!event) return;
    if (!confirm("この予定を削除しますか？")) return;
    setSaving(true);
    try {
      const params = new URLSearchParams({ calendarId: event.calendarId });
      const res = await fetch(`/api/events/${event.id}?${params}`, {
        method: "DELETE",
      });
      if (res.ok) onDeleted();
      else setError("削除に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-gray-100 disabled:text-gray-500";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl">
        {/* ヘッダー */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
          <h2 className="text-base font-bold text-gray-800">
            {isEdit ? "予定の詳細" : "新しい予定"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 本文 */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {!calendarWritable && (
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              このカレンダーは閲覧のみのため、予定は編集できません。コメントは投稿できます。
            </div>
          )}

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={!calendarWritable}
            placeholder="タイトル"
            className={`${inputClass} text-base font-medium`}
            autoFocus={!isEdit}
          />

          {/* カレンダー選択 */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              カレンダー
            </label>
            <select
              value={calendarId}
              onChange={(e) => setCalendarId(e.target.value)}
              disabled={isEdit || !calendarWritable}
              className={inputClass}
            >
              {isEdit && !calendars.some((c) => c.id === calendarId) && (
                <option value={calendarId}>{event?.calendarId}</option>
              )}
              {calendars.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.summary}
                </option>
              ))}
            </select>
          </div>

          {/* 終日トグル */}
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={allDay}
              disabled={!calendarWritable}
              onChange={(e) => toggleAllDay(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
            />
            終日
          </label>

          {/* 日時 */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">
                開始
              </label>
              <input
                type={allDay ? "date" : "datetime-local"}
                value={start}
                disabled={!calendarWritable}
                onChange={(e) => setStart(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">
                終了
              </label>
              <input
                type={allDay ? "date" : "datetime-local"}
                value={end}
                disabled={!calendarWritable}
                onChange={(e) => setEnd(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* 場所 */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              場所
            </label>
            <input
              type="text"
              value={location}
              disabled={!calendarWritable}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="場所を追加"
              className={inputClass}
            />
          </div>

          {/* メモ */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              メモ
            </label>
            <textarea
              value={description}
              disabled={!calendarWritable}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="メモを追加"
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          {event?.htmlLink && (
            <a
              href={event.htmlLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-brand hover:underline"
            >
              Google カレンダーで開く
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}

          {/* コメント（編集時のみ） */}
          {isEdit && event && (
            <div className="border-t border-gray-100 pt-3">
              <CommentThread
                calendarId={event.calendarId}
                eventId={event.id}
                currentUserEmail={currentUserEmail}
              />
            </div>
          )}
        </div>

        {/* フッター */}
        {calendarWritable && (
          <div className="flex items-center gap-2 border-t border-gray-100 px-5 py-3">
            {isEdit && (
              <button
                onClick={del}
                disabled={saving}
                className="rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"
              >
                削除
              </button>
            )}
            <div className="ml-auto flex gap-2">
              <button
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                キャンセル
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-50"
              >
                {saving ? "保存中…" : isEdit ? "更新" : "作成"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

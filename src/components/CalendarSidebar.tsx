"use client";

import type { AppCalendar } from "@/lib/types";

type Props = {
  calendars: AppCalendar[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  open: boolean;
  onClose: () => void;
};

export default function CalendarSidebar({
  calendars,
  selectedIds,
  onToggle,
  open,
  onClose,
}: Props) {
  return (
    <>
      {/* モバイル時のオーバーレイ */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-gray-200 bg-white pt-3 transition-transform lg:static lg:z-0 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-400">
            マイカレンダー
          </h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 lg:hidden"
            aria-label="閉じる"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-0.5 overflow-y-auto px-2 pb-4">
          {calendars.length === 0 && (
            <p className="px-2 py-4 text-sm text-gray-400">
              カレンダーを読み込み中…
            </p>
          )}
          {calendars.map((cal) => {
            const checked = selectedIds.has(cal.id);
            return (
              <label
                key={cal.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(cal.id)}
                  className="sr-only"
                />
                <span
                  className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border-2"
                  style={{
                    backgroundColor: checked ? cal.backgroundColor : "transparent",
                    borderColor: cal.backgroundColor,
                  }}
                >
                  {checked && (
                    <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                  {cal.summary}
                </span>
                {!cal.writable && (
                  <span
                    className="flex-shrink-0 text-gray-300"
                    title="閲覧のみ"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </span>
                )}
              </label>
            );
          })}
        </div>

        <div className="mt-auto px-4 py-3 text-xs text-gray-400">
          <p>共有カレンダーは Google カレンダー側で追加すると、ここに表示されます。</p>
        </div>
      </aside>
    </>
  );
}

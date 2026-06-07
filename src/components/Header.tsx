"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";

type Props = {
  title: string;
  view: "month" | "week";
  user: { name: string; email: string; image: string | null };
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onChangeView: (v: "month" | "week") => void;
  onNew: () => void;
  onToggleSidebar: () => void;
};

export default function Header({
  title,
  view,
  user,
  loading,
  onPrev,
  onNext,
  onToday,
  onChangeView,
  onNew,
  onToggleSidebar,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="z-20 flex items-center gap-2 border-b border-gray-200 bg-white px-3 py-2 shadow-sm sm:gap-3 sm:px-4">
      {/* サイドバートグル（モバイル） */}
      <button
        onClick={onToggleSidebar}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
        aria-label="カレンダー一覧"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="flex items-center gap-1.5">
        <span className="text-xl">📅</span>
        <span className="hidden text-lg font-bold text-brand sm:inline">
          タイムツリ
        </span>
      </div>

      {/* ナビゲーション */}
      <div className="ml-1 flex items-center gap-0.5 sm:ml-3">
        <button
          onClick={onPrev}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          aria-label="前へ"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={onNext}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          aria-label="次へ"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <h1 className="min-w-0 flex-shrink truncate text-base font-bold text-gray-800 sm:text-lg">
        {title}
      </h1>

      {loading && (
        <span className="h-4 w-4 flex-shrink-0 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      )}

      <button
        onClick={onToday}
        className="ml-1 hidden rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 sm:block"
      >
        今日
      </button>

      <div className="ml-auto flex items-center gap-2">
        {/* 月/週切替 */}
        <div className="flex rounded-lg bg-gray-100 p-0.5">
          <button
            onClick={() => onChangeView("month")}
            className={`rounded-md px-2.5 py-1 text-sm font-medium transition sm:px-3 ${
              view === "month"
                ? "bg-white text-gray-800 shadow-sm"
                : "text-gray-500"
            }`}
          >
            月
          </button>
          <button
            onClick={() => onChangeView("week")}
            className={`rounded-md px-2.5 py-1 text-sm font-medium transition sm:px-3 ${
              view === "week"
                ? "bg-white text-gray-800 shadow-sm"
                : "text-gray-500"
            }`}
          >
            週
          </button>
        </div>

        {/* 新規作成 */}
        <button
          onClick={onNew}
          className="flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark active:scale-95"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">予定</span>
        </button>

        {/* ユーザーメニュー */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-light text-sm font-bold text-brand ring-1 ring-black/5"
          >
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              user.name.charAt(0)
            )}
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-2 shadow-lg">
                <div className="border-b border-gray-100 px-4 py-2">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-gray-500">{user.email}</p>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50"
                >
                  ログアウト
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

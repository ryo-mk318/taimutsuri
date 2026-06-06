"use client";

import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import type { AppComment } from "@/lib/types";

type Props = {
  calendarId: string;
  eventId: string;
  currentUserEmail: string;
};

export default function CommentThread({
  calendarId,
  eventId,
  currentUserEmail,
}: Props) {
  const [comments, setComments] = useState<AppComment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const params = new URLSearchParams({ calendarId, eventId });
      const res = await fetch(`/api/comments?${params}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calendarId, eventId]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calendarId, eventId, text: body }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((c) => [...c, data.comment]);
        setText("");
        setTimeout(
          () => bottomRef.current?.scrollIntoView({ behavior: "smooth" }),
          50
        );
      }
    } finally {
      setSending(false);
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) setComments((c) => c.filter((x) => x.id !== id));
  };

  return (
    <div className="flex flex-col">
      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
        <svg className="h-4 w-4 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        コメント
        {comments.length > 0 && (
          <span className="rounded-full bg-gray-100 px-1.5 text-xs text-gray-500">
            {comments.length}
          </span>
        )}
      </h3>

      <div className="mb-3 max-h-48 space-y-2 overflow-y-auto pr-1">
        {loading ? (
          <p className="py-2 text-center text-xs text-gray-400">読み込み中…</p>
        ) : comments.length === 0 ? (
          <p className="py-3 text-center text-xs text-gray-400">
            まだコメントはありません。最初のひとことをどうぞ 💬
          </p>
        ) : (
          comments.map((c) => {
            const mine = c.authorEmail === currentUserEmail;
            return (
              <div
                key={c.id}
                className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}
              >
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-light text-xs font-bold text-brand">
                  {c.authorImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.authorImage} alt={c.authorName} className="h-full w-full object-cover" />
                  ) : (
                    c.authorName.charAt(0)
                  )}
                </div>
                <div className={`max-w-[75%] ${mine ? "items-end text-right" : ""}`}>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[11px] font-medium text-gray-600">
                      {mine ? "あなた" : c.authorName}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {format(parseISO(c.createdAt), "M/d HH:mm")}
                    </span>
                  </div>
                  <div
                    className={`mt-0.5 inline-block whitespace-pre-wrap break-words rounded-2xl px-3 py-1.5 text-sm ${
                      mine
                        ? "bg-brand text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {c.body}
                  </div>
                  {mine && (
                    <button
                      onClick={() => remove(c.id)}
                      className="ml-1 block text-[10px] text-gray-400 hover:text-red-500"
                    >
                      削除
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder="コメントを入力…（⌘/Ctrl + Enter で送信）"
          className="flex-1 resize-none rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
        <button
          onClick={send}
          disabled={!text.trim() || sending}
          className="flex-shrink-0 rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-40"
        >
          送信
        </button>
      </div>
    </div>
  );
}

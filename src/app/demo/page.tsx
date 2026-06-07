"use client";

import CalendarApp from "@/components/CalendarApp";

// 認証不要のデモページ。本番デプロイ後も残しておいて問題ないが、
// 実データではなくモックデータで動作することに注意。
export default function DemoPage() {
  return (
    <CalendarApp
      user={{
        name: "デモユーザー",
        email: "demo@example.com",
        image: null,
      }}
      demo
    />
  );
}

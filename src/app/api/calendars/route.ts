import { NextResponse } from "next/server";
import { getCalendarClient } from "@/lib/google";

// ユーザーがアクセスできるカレンダー一覧（共有カレンダー含む）
export async function GET() {
  const calendar = await getCalendarClient();
  if (!calendar) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const res = await calendar.calendarList.list({ maxResults: 250 });
    const items = (res.data.items ?? []).map((c) => ({
      id: c.id,
      summary: c.summaryOverride ?? c.summary,
      description: c.description ?? null,
      backgroundColor: c.backgroundColor ?? "#3aa17e",
      foregroundColor: c.foregroundColor ?? "#ffffff",
      primary: c.primary ?? false,
      accessRole: c.accessRole,
      // 書き込み可能か
      writable: c.accessRole === "owner" || c.accessRole === "writer",
    }));

    return NextResponse.json({ calendars: items });
  } catch (error: any) {
    console.error("カレンダー一覧の取得に失敗", error?.message);
    return NextResponse.json(
      { error: "failed_to_list_calendars" },
      { status: 500 }
    );
  }
}

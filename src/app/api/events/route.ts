import { NextRequest, NextResponse } from "next/server";
import { getCalendarClient } from "@/lib/google";

export type AppEvent = {
  id: string;
  calendarId: string;
  title: string;
  description: string | null;
  location: string | null;
  start: string; // ISO もしくは YYYY-MM-DD（終日）
  end: string;
  allDay: boolean;
  color: string | null;
  htmlLink: string | null;
  creator: string | null;
};

function mapEvent(calendarId: string, e: any): AppEvent {
  const allDay = Boolean(e.start?.date);
  return {
    id: e.id,
    calendarId,
    title: e.summary ?? "(タイトルなし)",
    description: e.description ?? null,
    location: e.location ?? null,
    start: e.start?.dateTime ?? e.start?.date,
    end: e.end?.dateTime ?? e.end?.date,
    allDay,
    color: e.colorId ?? null,
    htmlLink: e.htmlLink ?? null,
    creator: e.creator?.email ?? null,
  };
}

// 指定期間・指定カレンダー群の予定を取得
export async function GET(req: NextRequest) {
  const calendar = await getCalendarClient();
  if (!calendar) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const calendarIds = (searchParams.get("calendarIds") ?? "primary")
    .split(",")
    .filter(Boolean);
  const timeMin = searchParams.get("timeMin");
  const timeMax = searchParams.get("timeMax");

  if (!timeMin || !timeMax) {
    return NextResponse.json(
      { error: "timeMin と timeMax は必須です" },
      { status: 400 }
    );
  }

  try {
    const results = await Promise.all(
      calendarIds.map(async (calId) => {
        try {
          const res = await calendar.events.list({
            calendarId: calId,
            timeMin,
            timeMax,
            singleEvents: true,
            orderBy: "startTime",
            maxResults: 2500,
          });
          return (res.data.items ?? []).map((e) => mapEvent(calId, e));
        } catch (err: any) {
          // 1 カレンダーの失敗で全体を落とさない
          console.error(`カレンダー ${calId} の取得に失敗`, err?.message);
          return [];
        }
      })
    );

    return NextResponse.json({ events: results.flat() });
  } catch (error: any) {
    console.error("予定の取得に失敗", error?.message);
    return NextResponse.json({ error: "failed_to_list_events" }, { status: 500 });
  }
}

// 予定の新規作成
export async function POST(req: NextRequest) {
  const calendar = await getCalendarClient();
  if (!calendar) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      calendarId = "primary",
      title,
      description,
      location,
      start,
      end,
      allDay,
    } = body;

    if (!title || !start || !end) {
      return NextResponse.json(
        { error: "title, start, end は必須です" },
        { status: 400 }
      );
    }

    const requestBody = allDay
      ? {
          summary: title,
          description,
          location,
          start: { date: start },
          end: { date: end },
        }
      : {
          summary: title,
          description,
          location,
          start: { dateTime: new Date(start).toISOString() },
          end: { dateTime: new Date(end).toISOString() },
        };

    const res = await calendar.events.insert({
      calendarId,
      requestBody,
    });

    return NextResponse.json({ event: mapEvent(calendarId, res.data) });
  } catch (error: any) {
    console.error("予定の作成に失敗", error?.message);
    return NextResponse.json(
      { error: "failed_to_create_event" },
      { status: 500 }
    );
  }
}

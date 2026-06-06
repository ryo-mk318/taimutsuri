import { NextRequest, NextResponse } from "next/server";
import { getCalendarClient } from "@/lib/google";

// 予定の更新
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const calendar = await getCalendarClient();
  if (!calendar) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;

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

    const requestBody: any = {};
    if (title !== undefined) requestBody.summary = title;
    if (description !== undefined) requestBody.description = description;
    if (location !== undefined) requestBody.location = location;
    if (start && end) {
      if (allDay) {
        requestBody.start = { date: start };
        requestBody.end = { date: end };
      } else {
        requestBody.start = { dateTime: new Date(start).toISOString() };
        requestBody.end = { dateTime: new Date(end).toISOString() };
      }
    }

    const res = await calendar.events.patch({
      calendarId,
      eventId: id,
      requestBody,
    });

    return NextResponse.json({ event: res.data });
  } catch (error: any) {
    console.error("予定の更新に失敗", error?.message);
    return NextResponse.json(
      { error: "failed_to_update_event" },
      { status: 500 }
    );
  }
}

// 予定の削除
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const calendar = await getCalendarClient();
  if (!calendar) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const calendarId = searchParams.get("calendarId") ?? "primary";

  try {
    await calendar.events.delete({ calendarId, eventId: id });
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("予定の削除に失敗", error?.message);
    return NextResponse.json(
      { error: "failed_to_delete_event" },
      { status: 500 }
    );
  }
}

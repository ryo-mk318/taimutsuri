import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/google";

// 予定に紐づくコメント一覧
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const calendarId = searchParams.get("calendarId");
  const eventId = searchParams.get("eventId");

  if (!calendarId || !eventId) {
    return NextResponse.json(
      { error: "calendarId と eventId は必須です" },
      { status: 400 }
    );
  }

  const comments = await prisma.comment.findMany({
    where: { calendarId, eventId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ comments });
}

// コメントの投稿
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { calendarId, eventId, text } = body;

  if (!calendarId || !eventId || !text?.trim()) {
    return NextResponse.json(
      { error: "calendarId, eventId, text は必須です" },
      { status: 400 }
    );
  }

  const comment = await prisma.comment.create({
    data: {
      calendarId,
      eventId,
      authorEmail: user.email,
      authorName: user.name,
      authorImage: user.image,
      body: text.trim(),
    },
  });

  return NextResponse.json({ comment });
}

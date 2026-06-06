import { google } from "googleapis";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * 現在ログイン中ユーザーのアクセストークンで認証済みの
 * Google Calendar API クライアントを返す。
 * 未ログイン / トークン無効の場合は null。
 */
export async function getCalendarClient() {
  const session = await getServerSession(authOptions);
  const accessToken = (session as any)?.accessToken as string | undefined;

  if (!accessToken) return null;

  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  return google.calendar({ version: "v3", auth });
}

export async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  return {
    email: session.user.email,
    name: session.user.name ?? session.user.email,
    image: session.user.image ?? null,
  };
}

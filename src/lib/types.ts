// クライアント / サーバー間で共有する型

export type AppCalendar = {
  id: string;
  summary: string;
  description: string | null;
  backgroundColor: string;
  foregroundColor: string;
  primary: boolean;
  accessRole: string;
  writable: boolean;
};

export type AppEvent = {
  id: string;
  calendarId: string;
  title: string;
  description: string | null;
  location: string | null;
  start: string;
  end: string;
  allDay: boolean;
  color: string | null;
  htmlLink: string | null;
  creator: string | null;
};

export type AppComment = {
  id: string;
  calendarId: string;
  eventId: string;
  authorEmail: string;
  authorName: string;
  authorImage: string | null;
  body: string;
  createdAt: string;
};

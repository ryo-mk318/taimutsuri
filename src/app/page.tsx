import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import CalendarApp from "@/components/CalendarApp";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = {
    name: session.user?.name ?? "ゲスト",
    email: session.user?.email ?? "",
    image: session.user?.image ?? null,
  };

  return <CalendarApp user={user} />;
}

import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadMessagesCount } from "@/lib/messages-db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const unreadMessages =
    user.role === "admin" ? await getUnreadMessagesCount() : 0;

  return (
    <div className="min-h-screen bg-zinc-100/90 dark:bg-zinc-950 text-foreground flex flex-col md:flex-row">
      <AdminSidebar user={user} unreadMessages={unreadMessages} />
      <main className="flex-1 min-w-0 overflow-x-clip ml-0 md:ml-[264px] p-2.5 md:pl-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessagesAdminWorkspace } from "@/components/admin/MessagesAdminWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getAllMessages } from "@/lib/messages-db";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    return (
      <div className="w-full py-16 flex items-center justify-center">
        <Card className="max-w-md w-full p-8 rounded-3xl border border-border bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4 text-center items-center">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-500">
            {"403 // ACCESS DENIED"}
          </span>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Khusus Akun Admin
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Hanya admin yang dapat mengakses inbox pesan pengunjung.
          </p>
          <Button asChild className="rounded-full mt-2">
            <Link href="/account">Kembali ke Account</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const messages = await getAllMessages();
  return <MessagesAdminWorkspace initialMessages={messages} user={user} />;
}

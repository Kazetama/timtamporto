import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getAllProjects } from "@/lib/projects-db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    return (
      <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0 flex items-center justify-center">
        <Card className="max-w-md w-full p-8 rounded-3xl border border-border bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4 text-center items-center">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-500">
            {"403 // ACCESS DENIED"}
          </span>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Khusus Akun Admin
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Akun kamu ({user.email}) berstatus{" "}
            <strong className="text-foreground">{user.role}</strong>. Hanya
            admin yang dapat mengelola isi project portofolio.
          </p>
          <Button asChild className="rounded-full mt-2">
            <Link href="/account">Kembali ke Account</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const projects = await getAllProjects();

  return <AdminWorkspace initialProjects={projects} user={user} />;
}

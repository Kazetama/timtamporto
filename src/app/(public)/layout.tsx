import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";
import { TrakteerButton } from "@/components/TrakteerButton";
import { getActiveCvMeta } from "@/lib/cv-db";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const activeCv = await getActiveCvMeta();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      <Sidebar activeCv={activeCv} />
      <MobileNav activeCv={activeCv} />
      <main className="flex-1 min-w-0 overflow-x-clip ml-0 md:ml-[280px] pb-28 md:pb-0 bg-background min-h-screen">
        {children}
      </main>
      <TrakteerButton />
    </div>
  );
}

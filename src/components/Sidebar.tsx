"use client";

import { SidebarContent } from "@/components/SidebarContent";

export function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 h-screen w-[280px] hidden md:flex flex-col p-2.5 z-50 bg-zinc-100/90 dark:bg-zinc-950 overflow-y-auto scrollbar-none">
      <SidebarContent />
    </aside>
  );
}

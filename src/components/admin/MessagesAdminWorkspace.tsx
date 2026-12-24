"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Delete02Icon,
  Mail01Icon,
  MailOpen01Icon,
  RefreshIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ContactMessage } from "@/lib/messages-db";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface MessagesAdminWorkspaceProps {
  initialMessages: ContactMessage[];
  user: AuthUser;
}

type ReadFilter = "all" | "unread" | "read";

function formatTimestamp(iso: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function MessagesAdminWorkspace({
  initialMessages,
  user,
}: MessagesAdminWorkspaceProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<ReadFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.isRead).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === "unread" && m.isRead) return false;
      if (filter === "read" && !m.isRead) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q) ||
        m.topic.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, searchQuery]);

  const refreshMessages = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/messages", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { messages?: ContactMessage[] };
        if (data.messages) setMessages(data.messages);
      }
      router.refresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    setBusyId(msg.id);
    try {
      const res = await fetch(
        `/api/admin/messages/${encodeURIComponent(msg.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isRead: !msg.isRead }),
        }
      );
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        setConfirmDeleteId(null);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const tabs: { id: ReadFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: messages.length },
    { id: "unread", label: "Unread", count: unreadCount },
    { id: "read", label: "Read", count: messages.length - unreadCount },
  ];

  return (
    <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* TOP HEADER CLUSTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
        <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="h-6 px-2.5 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
              >
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {"ADMIN // CONTACT INBOX"}
              </Badge>
              <span className="font-mono text-[11px] text-muted-foreground truncate">
                {user.email}
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refreshMessages}
              disabled={isRefreshing}
              className="h-7 px-3 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase tracking-wider gap-1.5 cursor-pointer"
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                className={`size-3 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{isRefreshing ? "Syncing" : "Refresh"}</span>
            </Button>
          </div>

          <div className="flex flex-col gap-2.5">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-foreground leading-[0.98]">
              Contact Messages.
            </h1>
            <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
              Semua pesan dari halaman Contact publik tersimpan otomatis ke
              database Turso. Tandai sudah dibaca, balas langsung lewat email,
              atau bersihkan pesan lama.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/70">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <Button
                  key={tab.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "h-8 px-3.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer",
                    active
                      ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="ml-1 text-[9px] opacity-75">
                    ({tab.count})
                  </span>
                </Button>
              );
            })}
          </div>
        </Card>

        {/* Right Summary Card */}
        <Card className="lg:col-span-4 relative overflow-hidden justify-between gap-5 p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
          <svg
            viewBox="0 0 220 150"
            className="pointer-events-none absolute -right-4 -bottom-4 w-52 h-36 text-foreground/15 dark:text-foreground/10"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="170" cy="125" r="32" stroke="currentColor" strokeWidth="1" />
            <circle cx="170" cy="125" r="60" stroke="currentColor" strokeWidth="1" />
            <circle cx="170" cy="125" r="90" stroke="currentColor" strokeWidth="1" />
            <line x1="170" y1="125" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {"INBOX // STATUS"}
            </span>
            <span
              className={cn(
                "font-mono text-[10px] font-bold",
                unreadCount > 0
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              {unreadCount > 0 ? `${unreadCount} NEW` : "ALL CAUGHT UP"}
            </span>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-5xl font-black tracking-tighter text-foreground leading-none">
                {String(unreadCount).padStart(2, "0")}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mt-2">
                UNREAD MESSAGES
              </span>
            </div>
            <div className="flex flex-col items-end font-mono text-[10px] text-muted-foreground gap-1">
              <span>{`${messages.length} TOTAL`}</span>
              <span>{`${messages.length - unreadCount} READ`}</span>
            </div>
          </div>

          <div className="relative z-10 pt-2 border-t border-border/70 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
            <span>TURSO MESSAGES</span>
            <span>HONEYPOT ON</span>
          </div>
        </Card>
      </div>

      {/* MESSAGES LIST */}
      <Card className="p-5 sm:p-6 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {"01 // MESSAGES"}
            </span>
            <h2 className="text-lg font-black tracking-tight text-foreground">
              Daftar Pesan Masuk
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <HugeiconsIcon
              icon={Search01Icon}
              className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pengirim, email, subjek..."
              className="w-full h-9 pl-8 pr-3 rounded-full border border-border bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground/60"
            />
          </div>
        </div>

        {filteredMessages.length === 0 ? (
          <div className="py-12 text-center flex flex-col items-center gap-2 border border-dashed border-border rounded-2xl">
            <span className="font-mono text-xs text-muted-foreground">
              {messages.length === 0
                ? "Belum ada pesan masuk dari halaman Contact."
                : "Tidak ada pesan yang cocok dengan filter."}
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredMessages.map((msg) => {
              const replyHref = `mailto:${msg.email}?subject=${encodeURIComponent(
                `Re: ${msg.subject}`
              )}`;

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "p-4 sm:p-5 rounded-2xl border transition-colors flex flex-col gap-3.5",
                    msg.isRead
                      ? "border-border/80 bg-muted/15"
                      : "border-foreground/40 bg-muted/35"
                  )}
                >
                  {/* Top Meta Row */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      {!msg.isRead ? (
                        <Badge
                          variant="outline"
                          className="h-5 px-2.5 rounded-full border-amber-500/40 bg-amber-500/10 font-mono text-[9px] font-bold uppercase text-amber-600 dark:text-amber-400"
                        >
                          <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                          UNREAD
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="h-5 px-2.5 rounded-full border-border bg-background font-mono text-[9px] uppercase text-muted-foreground"
                        >
                          READ
                        </Badge>
                      )}

                      {msg.topic && (
                        <Badge
                          variant="outline"
                          className="h-5 px-2.5 rounded-full border-sky-500/35 bg-sky-500/10 font-mono text-[9px] font-bold uppercase text-sky-700 dark:text-sky-400"
                        >
                          {msg.topic}
                        </Badge>
                      )}

                      <span className="font-mono text-[10px] text-muted-foreground">
                        {formatTimestamp(msg.createdAt)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busyId === msg.id}
                        onClick={() => handleToggleRead(msg)}
                        className="h-8 px-3 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase cursor-pointer"
                      >
                        <HugeiconsIcon
                          icon={msg.isRead ? Mail01Icon : MailOpen01Icon}
                          className="size-3.5"
                        />
                        <span>
                          {msg.isRead ? "Mark Unread" : "Mark Read"}
                        </span>
                      </Button>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-[10px] font-bold uppercase"
                      >
                        <a href={replyHref}>
                          <span>Reply</span>
                          <HugeiconsIcon
                            icon={ArrowUpRight01Icon}
                            className="size-3"
                          />
                        </a>
                      </Button>

                      {confirmDeleteId === msg.id ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            disabled={busyId === msg.id}
                            onClick={() => handleDelete(msg.id)}
                            className="h-8 px-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-mono text-[10px] font-bold uppercase cursor-pointer"
                          >
                            Ya, Hapus
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-2.5 rounded-full font-mono text-[10px] uppercase cursor-pointer"
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          onClick={() => setConfirmDeleteId(msg.id)}
                          title="Hapus pesan"
                          aria-label={`Delete message from ${msg.name}`}
                          className="rounded-full border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                        >
                          <HugeiconsIcon
                            icon={Delete02Icon}
                            className="size-3.5"
                          />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Subject & Sender */}
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-foreground">
                      {msg.subject}
                    </h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {`${msg.name} · ${msg.email}`}
                    </span>
                  </div>

                  {/* Message Body */}
                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap p-3.5 rounded-xl border border-border/60 bg-background/80 dark:bg-zinc-950/50">
                    {msg.message}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Copy01Icon,
  Location01Icon,
  RefreshIcon,
  SentIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MailIcon, SOCIAL_META } from "@/components/SocialIcons";
import { KEDIRI_SPOTS, PROFILE_INFO, SOCIAL_LINKS } from "@/constants/portfolio";
import { cn } from "@/lib/utils";

const ContactMap = dynamic(() => import("@/components/widgets/ContactMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[280px] rounded-2xl border border-border/80 bg-muted/30 flex items-center justify-center animate-pulse">
      <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
        Loading map...
      </span>
    </div>
  ),
});

const INQUIRY_TOPICS = [
  { id: "laravel", label: "Laravel System", subject: "Diskusi Project Laravel" },
  { id: "fullstack", label: "Full-Stack Web", subject: "Pembuatan Website / Aplikasi" },
  { id: "ui", label: "UI/UX Revamp", subject: "Redesign Tampilan UI Web" },
  { id: "collab", label: "Collaboration", subject: "Ajakan Kolaborasi / Event" },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>("laravel");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedPayload, setSubmittedPayload] = useState<{
    id?: string;
    name: string;
    email: string;
    subject: string;
    message: string;
  } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSpotId, setActiveSpotId] = useState("kediri");
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [kediriTime, setKediriTime] = useState("--:--");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setKediriTime(formatted);
      } catch {
        setKediriTime("WIB");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const emailAddress = useMemo(() => {
    const mailLink = SOCIAL_LINKS.find((s) => s.id === "mail")?.href || "";
    return mailLink.replace(/^mailto:/i, "") || "teukuaryansyah@gmail.com";
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSelectTopic = (topic: (typeof INQUIRY_TOPICS)[number]) => {
    setSelectedTopic(topic.id);
    setSubject(topic.subject);
    if (errors.subject) setErrors((prev) => ({ ...prev, subject: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = "Nama wajib diisi";
    if (!email.trim()) {
      newErrors.email = "Email wajib diisi";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Format email tidak valid";
    }
    if (!subject.trim()) newErrors.subject = "Subjek wajib diisi";
    if (!message.trim()) {
      newErrors.message = "Pesan wajib diisi";
    } else if (message.trim().length < 5) {
      newErrors.message = "Pesan minimal 5 karakter";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      topic:
        INQUIRY_TOPICS.find((t) => t.id === selectedTopic)?.label ||
        selectedTopic,
      website,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        error?: string;
      };

      if (!res.ok) {
        setSubmitError(
          data.error || "Gagal menyimpan pesan. Silakan coba lagi."
        );
        return;
      }

      setSubmittedPayload({
        id: data.id,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch {
      setSubmitError(
        "Tidak dapat terhubung ke server. Coba lagi atau pakai Direct Email."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const mailtoHref = submittedPayload
    ? `mailto:${emailAddress}?subject=${encodeURIComponent(
        submittedPayload.subject
      )}&body=${encodeURIComponent(
        `Halo Teuku,\n\nNama: ${submittedPayload.name}\nEmail: ${submittedPayload.email}\n\n${submittedPayload.message}`
      )}`
    : `mailto:${emailAddress}`;

  return (
    <div className="w-full min-h-screen bg-zinc-100/90 dark:bg-zinc-950 p-2.5 md:pl-0">
      <div className="w-full flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* ROW 1: TOP BENTO HEADER CLUSTER (8 + 4 Split matching Home, Projects & Dashboard) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full">
          {/* Left Header Card (8 cols) */}
          <Card className="lg:col-span-8 justify-between gap-6 p-6 sm:p-8 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="h-6 px-2.5 rounded-full border-border bg-muted/50 font-mono text-[10px] font-semibold uppercase tracking-widest text-foreground"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {PROFILE_INFO.status}
                </Badge>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {"RESPONSE < 24H"}
                </span>
              </div>

              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {"CONTACT // INQUIRY"}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-end gap-3">
                <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-black tracking-tighter text-foreground leading-[0.98]">
                  Let&apos;s build something together.
                </h1>
                {/* Playful yellow curved arrow */}
                <svg
                  viewBox="0 0 64 36"
                  fill="none"
                  className="hidden sm:block w-12 h-7 text-amber-400 mb-1 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M3 26C16 6 38 4 58 17"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M49 9L60 18L46 22"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
                Punya ide projek web Laravel, kebutuhan backend API, atau ajakan
                kolaborasi? Pilih topik cepat di bawah atau kirimkan pesan
                langsung.
              </p>
            </div>

            {/* Interactive Topic Preset Bar */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/70">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
                TOPIC:
              </span>
              {INQUIRY_TOPICS.map((topic) => {
                const active = selectedTopic === topic.id;
                return (
                  <Button
                    key={topic.id}
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSelectTopic(topic)}
                    className={cn(
                      "h-7 px-3 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors",
                      active
                        ? "bg-foreground text-background border-foreground hover:bg-foreground/90 hover:text-background"
                        : "border-border bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {topic.label}
                  </Button>
                );
              })}
            </div>
          </Card>

          {/* Right Wireframe Local Time & Direct Copy Email Bento Card (4 cols) */}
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
              <circle cx="170" cy="125" r="122" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="60" y2="0" stroke="currentColor" strokeWidth="1" />
              <line x1="170" y1="125" x2="115" y2="0" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-foreground">
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M8 1.5 A6.5 6.5 0 0 1 8 14.5 Z" fill="currentColor" />
                </svg>
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                  <path
                    d="M8 1v14M1 8h14M3.05 3.05l9.9 9.9M12.95 3.05l-9.9 9.9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {"WIB // UTC+7"}
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                KEDIRI LOCAL TIME
              </span>
              <span className="text-3xl sm:text-4xl font-black tracking-tighter text-foreground tabular-nums leading-none">
                {kediriTime}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground mt-1">
                Kediri, East Java · Remote Ready
              </span>
            </div>

            <div className="relative z-10 flex items-center gap-2 pt-1">
              <Button
                type="button"
                onClick={handleCopyEmail}
                className="flex-1 h-9 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs tracking-tight hover:brightness-105 transition-all cursor-pointer"
              >
                <HugeiconsIcon
                  icon={copiedEmail ? Tick02Icon : Copy01Icon}
                  className="size-3.5"
                />
                <span>{copiedEmail ? "Email Copied!" : "Copy Email"}</span>
              </Button>
            </div>
          </Card>
        </div>

        {/* ROW 2: MAIN 12-COL CONTACT WORKSPACE (7 FORM + 5 MAP & SOCIALS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 w-full items-start">
          {/* LEFT COLUMN: INTERACTIVE MESSAGE FORM BENTO CARD (7 cols) */}
          <Card className="lg:col-span-7 relative overflow-hidden p-5 sm:p-7 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-5">
            {/* Submission Receipt Overlay */}
            {submittedPayload && (
              <div className="absolute inset-0 z-20 bg-background/98 dark:bg-zinc-950/98 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between gap-6 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <Badge
                    variant="outline"
                    className="h-6 px-3 rounded-full border-emerald-500/40 bg-emerald-500/10 font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
                  >
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    {"INBOX // SAVED"}
                  </Badge>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {submittedPayload.id
                      ? `REF #${submittedPayload.id.slice(0, 8).toUpperCase()}`
                      : "RECEIPT #01"}
                  </span>
                </div>

                <div className="flex flex-col gap-4 my-auto">
                  <div className="size-12 rounded-2xl border border-border bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 flex items-center justify-center">
                    <HugeiconsIcon icon={Tick02Icon} className="size-6" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                    Pesan Berhasil Terkirim!
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-lg">
                    Terima kasih,{" "}
                    <strong className="text-foreground">
                      {submittedPayload.name}
                    </strong>
                    . Pesanmu sudah masuk ke inbox saya dan akan segera saya
                    balas ke{" "}
                    <strong className="text-foreground">
                      {submittedPayload.email}
                    </strong>
                    . Kamu juga bisa kirim salinan lewat aplikasi email jika
                    mau.
                  </p>

                  <div className="p-4 rounded-2xl border border-border bg-muted/40 flex flex-col gap-1.5 font-mono text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">SUBJEK:</span>
                      <span className="text-foreground font-bold truncate">
                        {submittedPayload.subject}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">DARI:</span>
                      <span className="text-foreground truncate">
                        {submittedPayload.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                  <Button
                    asChild
                    className="h-10 px-6 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-xs"
                  >
                    <a href={mailtoHref}>
                      <span>Buka Mail App</span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-4"
                      />
                    </a>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSubmittedPayload(null)}
                    className="h-10 px-5 rounded-full border-border hover:bg-foreground hover:text-background font-mono text-xs uppercase cursor-pointer"
                  >
                    Tulis Pesan Lain
                  </Button>
                </div>
              </div>
            )}

            {/* Form Header */}
            <div className="flex items-center justify-between border-b border-border/70 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {"01 // FORM"}
                </span>
                <h2 className="text-lg font-black tracking-tight text-foreground">
                  Kirim Pesan Langsung
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground hidden sm:inline">
                {emailAddress}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {submitError && (
                <div className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm font-medium text-rose-600 dark:text-rose-400">
                  {submitError}
                </div>
              )}

              {/* Hidden Honeypot Anti-Spam Field */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-name"
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name)
                        setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    placeholder="Masukkan nama Anda"
                    className={cn(
                      "w-full h-11 px-4 rounded-xl border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:bg-background",
                      errors.name
                        ? "border-rose-500 focus:border-rose-500"
                        : "border-border focus:border-foreground"
                    )}
                  />
                  {errors.name && (
                    <span className="font-mono text-[10px] text-rose-500">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-email"
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Alamat Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email)
                        setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                    placeholder="nama@email.com"
                    className={cn(
                      "w-full h-11 px-4 rounded-xl border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:bg-background",
                      errors.email
                        ? "border-rose-500 focus:border-rose-500"
                        : "border-border focus:border-foreground"
                    )}
                  />
                  {errors.email && (
                    <span className="font-mono text-[10px] text-rose-500">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-subject"
                  className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Subjek Pesan *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (errors.subject)
                      setErrors((prev) => ({ ...prev, subject: "" }));
                  }}
                  placeholder="Apa hal yang ingin didiskusikan?"
                  className={cn(
                    "w-full h-11 px-4 rounded-xl border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:bg-background",
                    errors.subject
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-border focus:border-foreground"
                  )}
                />
                {errors.subject && (
                  <span className="font-mono text-[10px] text-rose-500">
                    {errors.subject}
                  </span>
                )}
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Detail Pesan *
                  </label>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {`${message.length}/500`}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  rows={5}
                  maxLength={500}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message)
                      setErrors((prev) => ({ ...prev, message: "" }));
                  }}
                  placeholder="Ceritakan kebutuhan projek, timeline, atau pesan Anda..."
                  className={cn(
                    "w-full p-4 rounded-xl border bg-muted/25 text-sm text-foreground placeholder:text-muted-foreground outline-none resize-none transition-colors focus:bg-background",
                    errors.message
                      ? "border-rose-500 focus:border-rose-500"
                      : "border-border focus:border-foreground"
                  )}
                />
                {errors.message && (
                  <span className="font-mono text-[10px] text-rose-500">
                    {errors.message}
                  </span>
                )}
              </div>

              {/* Submit Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 px-7 rounded-full border border-foreground/15 bg-gradient-to-r from-[#FFAE88] via-[#F794D1] to-[#63C5F4] text-zinc-950 font-bold text-sm tracking-tight hover:brightness-105 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Memproses...</span>
                  ) : (
                    <>
                      <span>Kirim Pesan</span>
                      <HugeiconsIcon icon={SentIcon} className="size-4" />
                    </>
                  )}
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="h-11 px-5 rounded-full border-border bg-background hover:bg-foreground hover:text-background font-mono text-xs uppercase tracking-wider"
                >
                  <a href={`mailto:${emailAddress}`}>
                    <span>Direct Email</span>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                  </a>
                </Button>
              </div>
            </form>
          </Card>

          {/* RIGHT COLUMN: INTERACTIVE MAP & SOCIAL BENTO CARDS (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-2.5 min-w-0">
            {/* Location Map Bento Card */}
            <Card className="p-4 sm:p-5 rounded-2xl md:rounded-3xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                <div className="flex items-center gap-2">
                  <HugeiconsIcon
                    icon={Location01Icon}
                    className="size-4 text-foreground"
                  />
                  <div className="flex flex-col">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                      {"02 // LOCATION"}
                    </span>
                    <h3 className="text-sm font-extrabold tracking-tight text-foreground">
                      Kediri, Jawa Timur
                    </h3>
                  </div>
                </div>

                {/* Interactive Spot Switcher & Recenter */}
                <div className="flex items-center gap-1">
                  {KEDIRI_SPOTS.map((spot) => {
                    const active = activeSpotId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setActiveSpotId(spot.id)}
                        className={cn(
                          "px-2.5 py-1 rounded-full font-mono text-[9px] font-bold uppercase tracking-wider border transition-colors cursor-pointer",
                          active
                            ? "bg-foreground text-background border-foreground"
                            : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {spot.id === "kediri" ? "City" : "Campus"}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setRecenterSignal((c) => c + 1)}
                    aria-label="Recenter map"
                    title="Recenter map"
                    className="size-6 rounded-full border border-border bg-background hover:bg-foreground hover:text-background flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <HugeiconsIcon icon={RefreshIcon} className="size-3" />
                  </button>
                </div>
              </div>

              <div className="w-full h-[280px] sm:h-[310px] rounded-2xl overflow-hidden">
                <ContactMap
                  activeSpotId={activeSpotId}
                  recenterSignal={recenterSignal}
                />
              </div>
            </Card>

            {/* Social Channels 2x2 Bento Grid (Synced from SOCIAL_LINKS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-2.5 w-full">
              {SOCIAL_LINKS.map((social, idx) => {
                const meta = SOCIAL_META[social.id] ?? {
                  label: social.id,
                  handle: social.href,
                  Icon: MailIcon,
                };
                const IconComp = meta.Icon;

                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block focus:outline-none"
                  >
                    <Card
                      size="sm"
                      className="h-full justify-between gap-3.5 p-4 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none transition-all duration-200 group-hover:bg-foreground group-hover:text-background group-hover:border-foreground"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-muted-foreground group-hover:text-background/70">
                          {`0${idx + 1}`}
                        </span>
                        <HugeiconsIcon
                          icon={ArrowUpRight01Icon}
                          className="size-3.5 text-muted-foreground group-hover:text-background transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="size-8 rounded-full border border-border group-hover:border-background/25 flex items-center justify-center shrink-0">
                          <IconComp className="size-4" />
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-extrabold uppercase tracking-tight">
                            {meta.label}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground group-hover:text-background/75 truncate">
                            {meta.handle}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

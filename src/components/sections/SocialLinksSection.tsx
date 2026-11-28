"use client";

import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { MailIcon, SOCIAL_META } from "@/components/SocialIcons";
import { SOCIAL_LINKS } from "@/constants/portfolio";

export function SocialLinksSection() {
  return (
    <section className="w-full flex flex-col gap-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
        {SOCIAL_LINKS.map((social, idx) => {
          const meta = SOCIAL_META[social.icon] ?? {
            label: social.id,
            handle: social.href,
            Icon: MailIcon,
          };
          const IconComponent = meta.Icon;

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
                className="h-full justify-between gap-4 p-4 rounded-2xl border border-border/90 bg-background dark:bg-zinc-900/70 ring-0 shadow-none transition-all duration-200 group-hover:bg-foreground group-hover:text-background group-hover:border-foreground"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-muted-foreground group-hover:text-background/70 transition-colors">
                    {`0${idx + 1}`}
                  </span>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    className="size-3.5 text-muted-foreground group-hover:text-background transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="size-8 rounded-full border border-border group-hover:border-background/25 flex items-center justify-center shrink-0">
                    <IconComponent className="size-4" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-extrabold tracking-tight uppercase">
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
    </section>
  );
}

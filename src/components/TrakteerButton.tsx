import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const TRAKTEER_URL = "https://trakteer.id/kazetama";
const TRAKTEER_ICON_URL =
  "https://edge-cdn.trakteer.id/images/embed/trbtn-icon.png?v=14-05-2025";

export function TrakteerButton() {
  return (
    <div className="fixed bottom-24 right-4 z-40 md:bottom-6 md:right-6">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-11 rounded-full border-border/80 bg-card/90 px-4 text-foreground shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#be1e2d]/50 hover:bg-accent hover:text-accent-foreground hover:shadow-xl"
          >
            <a
              href={TRAKTEER_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Dukung Saya di Trakteer"
              className="flex items-center gap-2.5"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#be1e2d] p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={TRAKTEER_ICON_URL}
                  alt="Trakteer"
                  width={18}
                  height={18}
                  className="size-[18px] object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="text-xs font-semibold tracking-tight sm:text-sm">
                Dukung Saya di Trakteer
              </span>
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="hidden md:block">
          Traktir kopi di Trakteer
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

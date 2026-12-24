"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AccountLogoutButtonProps {
  compact?: boolean;
  className?: string;
}

export function AccountLogoutButton({
  compact = false,
  className,
}: AccountLogoutButtonProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isLoggingOut}
      onClick={handleLogout}
      className={cn(
        "rounded-full border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer",
        compact ? "h-8 px-3 text-[10px]" : "h-10 px-5 text-xs",
        className
      )}
    >
      <HugeiconsIcon
        icon={Logout01Icon}
        className={compact ? "size-3.5" : "size-4"}
      />
      <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
    </Button>
  );
}

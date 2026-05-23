"use client";

import { toast } from "sonner";
import { Icon } from "@/components/app/Icon";

export function FloatingBar({
  voiceMatch = 94,
  onGenerateAll,
}: {
  voiceMatch?: number;
  onGenerateAll?: () => void;
}) {
  function handleGenerateAll() {
    if (onGenerateAll) {
      onGenerateAll();
      return;
    }
    toast.loading("Generating all variants…", {
      id: "generate-all-floating",
      duration: 1500,
    });
    setTimeout(() => {
      toast.success("6 variants generated", { id: "generate-all-floating" });
    }, 1500);
  }

  function handleVoiceMatch() {
    toast(`Brand voice match: ${voiceMatch}%`, {
      description:
        "We compared every generated output against your trained brand voice profile.",
    });
  }

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 hidden md:flex items-center gap-2 bg-surface-card/80 backdrop-blur-xl rounded-full p-2 border border-border-subtle shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
      <button
        type="button"
        onClick={handleVoiceMatch}
        className="flex items-center gap-2 bg-surface-container px-4 py-2 rounded-full border border-border-subtle hover:bg-surface-container-high transition-colors"
      >
        <Icon name="graphic_eq" className="text-sm text-brand-tiktok" />
        <span className="font-mono text-xs text-text-primary">
          Voice match: {voiceMatch}%
        </span>
      </button>
      <button
        type="button"
        onClick={handleGenerateAll}
        className="flex items-center gap-2 bg-gradient-to-r from-primary to-brand-tiktok text-surface-card rounded-full px-6 py-2 hover:opacity-90 active:scale-95 transition-all duration-200 font-bold"
      >
        <Icon name="auto_fix_high" filled className="text-sm" />
        <span className="font-mono text-xs uppercase tracking-wider">
          Generate all
        </span>
      </button>
    </div>
  );
}

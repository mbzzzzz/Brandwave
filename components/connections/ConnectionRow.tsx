"use client";

import { useState } from "react";
import { toast } from "sonner";

type ConnectionStatus = "connected" | "disconnected";

export function ConnectionRow({
  name,
  initialStatus,
  iconWrapClass,
  iconContent,
}: {
  name: string;
  initialStatus: ConnectionStatus;
  iconWrapClass: string;
  iconContent: React.ReactNode;
}) {
  const [status, setStatus] = useState<ConnectionStatus>(initialStatus);
  const [busy, setBusy] = useState(false);

  function toggle() {
    if (busy) return;
    setBusy(true);

    const isConnecting = status === "disconnected";
    const verb = isConnecting ? "Connecting" : "Disconnecting";
    toast.loading(`${verb} ${name}…`, { id: `conn-${name}`, duration: 900 });

    setTimeout(() => {
      const next: ConnectionStatus = isConnecting ? "connected" : "disconnected";
      setStatus(next);
      setBusy(false);
      if (next === "connected") {
        toast.success(`${name} connected`, { id: `conn-${name}` });
      } else {
        toast(`${name} disconnected`, { id: `conn-${name}` });
      }
    }, 900);
  }

  const isConnected = status === "connected";

  return (
    <div className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200 hover:border-outline-variant">
      <div className="flex items-center gap-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconWrapClass}`}
        >
          {iconContent}
        </div>
        <div>
          <h3 className="text-lg text-text-primary">{name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected
                  ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                  : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
              }`}
            />
            <span
              className={`font-mono text-xs uppercase tracking-wider ${
                isConnected ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className={`font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-lg transition-all duration-200 w-full sm:w-auto active:scale-95 disabled:opacity-60 disabled:cursor-wait ${
          isConnected
            ? "border border-border-subtle bg-transparent text-text-primary hover:bg-white/5"
            : "bg-surface-bright text-text-primary hover:bg-surface-container-high"
        }`}
      >
        {isConnected ? "Disconnect" : "Connect"}
      </button>
    </div>
  );
}

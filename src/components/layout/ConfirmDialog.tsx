"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  tone?: "default" | "danger";
};

type PendingConfirm = ConfirmOptions & { resolve: (value: boolean) => void };

const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
      setPending({ ...options, resolve });
    });
  }, []);

  function close(result: boolean) {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setPending(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {pending && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
          <button
            aria-label="Cancel"
            className="absolute inset-0 bg-ink/50"
            onClick={() => close(false)}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="relative w-full max-w-sm border border-line bg-paper-raised p-6 shadow-md animate-fade-in-up sm:mb-0"
          >
            <h2 id="confirm-dialog-title" className="font-display text-xl text-ink">
              {pending.title}
            </h2>
            {pending.description && (
              <p className="mt-2 text-sm text-ink-soft">{pending.description}</p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" size="sm" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => close(true)}
                className={
                  pending.tone === "danger"
                    ? "!border-accent !bg-accent hover:!bg-accent/90"
                    : undefined
                }
              >
                {pending.confirmLabel ?? "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within ConfirmProvider");
  return ctx;
}

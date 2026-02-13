"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ isOpen, onClose, children, className }: DialogProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 h-full">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      <div className={cn(
        "relative w-full max-w-lg bg-card border border-border/50 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-300 max-h-[90vh] flex flex-col",
        className
      )}>
        <button
          onClick={onClose}
          className="absolute z-50 right-4 top-4 md:right-6 md:top-6 h-9 w-9 md:h-10 md:w-10 flex items-center justify-center rounded-xl bg-muted/50 text-secondary hover:text-primary transition-colors z-50 hover:bg-muted"
        >
          <X className="h-4 w-4 md:h-5 md:w-5" />
        </button>
        <div className="flex-1 min-h-0">
          {children}
        </div>
      </div>
    </div>
  );
}

// React.useEffect import fix
import { useEffect } from "react";

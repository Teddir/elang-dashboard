"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";
import { cn } from "@/lib/utils";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Sidebar Component */}
      <Sidebar
        isOpen={isSidebarVisible}
        isMobileOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onToggle={() => setIsSidebarVisible(!isSidebarVisible)}
      />

      {/* Main Content Area */}
      <div className={cn(
        "flex flex-1 flex-col transition-all duration-300 ease-in-out min-w-0",
        isSidebarVisible ? "lg:pl-0" : "lg:pl-0" // Sidebar is sticky/fixed, so pl might not be needed if it's display none
      )}>
        <Navbar
          onMenuClick={() => setIsMobileMenuOpen(true)}
          onSidebarToggle={() => setIsSidebarVisible(!isSidebarVisible)}
          isSidebarVisible={isSidebarVisible}
        />
        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
        <footer className="border-t border-border bg-card/50 backdrop-blur-sm p-8 text-center text-xs text-secondary font-bold uppercase tracking-[0.2em]">
          <p>© 2026 ELANG Interactive Executive Dashboard. Developed for excellence.</p>
        </footer>
      </div>
    </div>
  );
}

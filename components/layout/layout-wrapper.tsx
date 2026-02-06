"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar Component handles its own responsive behavior */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-0">
        {/* pl-0 because Sidebar is relative on desktop in the new component or handled by the flex-1 if using a shared wrapper */}
        {/* Wait, if Sidebar is 'lg:relative', then flex-1 will automatically take the rest. Let's ensure this. */}
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-10">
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

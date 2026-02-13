"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  ShoppingCart,
  FileText,
  X,
  Zap,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isOpen: boolean;         // For desktop
  isMobileOpen: boolean;   // For mobile
  onClose: () => void;
  onToggle: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-500/10" },
  { icon: ShoppingBag, label: "Inventory", href: "/products", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-500/10" },
  { icon: Zap, label: "POS Terminal", href: "/pos-terminal", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-500/10" },
  { icon: UtensilsCrossed, label: "Recipes", href: "/recipes", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-500/10" },
  { icon: ShoppingCart, label: "Transactions", href: "/carts", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-500/10" },
  { icon: FileText, label: "Community", href: "/posts", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-500/10" },
];

export function Sidebar({ isOpen, isMobileOpen, onClose, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop/Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-[60] bg-background/80 backdrop-blur-md lg:hidden transition-all duration-500",
          isMobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Mobile Drawer (Modal/Dialog style) */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-[70] w-72 bg-card border-r border-border transform transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) lg:hidden shadow-2xl",
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent pathname={pathname} onClose={onClose} isOpen={true} />
      </div>

      {/* Desktop Persistent Sidebar */}
      <aside className={cn(
        "hidden lg:flex flex-col h-screen sticky top-0 z-50 bg-card border-r border-border transition-all duration-300 ease-in-out shrink-0",
        isOpen ? "w-64" : "w-20"
      )}>
        <SidebarContent pathname={pathname} onClose={onToggle} isOpen={isOpen} />
      </aside>
    </>
  );
}

function Tooltip({ children, content, enabled }: { children: React.ReactNode, content: string, enabled: boolean }) {
  if (!enabled) return <>{children}</>;
  return (
    <div className="group flex items-center">
      {children}
      <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 translate-x-1 scale-90 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 transition-all duration-200 whitespace-nowrap z-[100] shadow-[0_10px_20px_rgba(0,0,0,0.2)]">
        {content}
        {/* Subtle arrow */}
        <div className="absolute left-0 -translate-x-1/2 top-1/2 -translate-y-1/2 border-[4px] border-transparent border-r-slate-900 dark:border-r-slate-800" />
      </div>
    </div>
  );
}

function SidebarContent({ pathname, onClose, isOpen }: { pathname: string, onClose: () => void, isOpen: boolean }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className={cn(
        "flex h-16 items-center shrink-0 border-b border-border/50 transition-all duration-300",
        isOpen ? "justify-between px-6" : "justify-center px-0"
      )}>
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent shadow-lg shadow-accent/30 group-hover:scale-110 transition-transform shrink-0">
            <Zap className="h-6 w-6 text-white fill-current" />
          </div>
          {isOpen && (
            <span className="text-2xl font-black tracking-tighter text-primary italic uppercase animate-in fade-in slide-in-from-left-2 duration-300">
              Elang
            </span>
          )}
        </Link>
        {isOpen && (
          <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden text-secondary">
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      <div className={cn(
        "flex flex-col gap-8 flex-1 overflow-y-auto scrollbar-hide transition-all duration-300",
        isOpen ? "p-6" : "p-4"
      )}>
        <div>
          {isOpen && (
            <p className="mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-secondary opacity-60 animate-in fade-in duration-300">
              System Core
            </p>
          )}
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Tooltip key={item.href} content={item.label} enabled={!isOpen}>
                  <Link
                    href={item.href}
                    onClick={() => { if (window.innerWidth < 1024) onClose(); }}
                    className={cn(
                      "group flex items-center rounded-xl transition-all duration-200 w-full",
                      isOpen ? "justify-between px-4 py-3" : "justify-center p-2",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                        : "text-secondary hover:bg-muted hover:text-primary"
                    )}
                  >
                    <div className={cn("flex items-center", isOpen ? "gap-3" : "gap-0")}>
                      <div className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center border border-border/50 transition-colors shrink-0",
                        isActive ? "bg-white/20 border-white/10" : "group-hover:bg-card dark:group-hover:bg-slate-900"
                      )}>
                        <item.icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : item.color)} />
                      </div>
                      {isOpen && (
                        <span className="text-sm font-bold whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-300">
                          {item.label}
                        </span>
                      )}
                    </div>
                    {isOpen && isActive && <ChevronRight className="h-4 w-4 opacity-50" />}
                  </Link>
                </Tooltip>
              );
            })}
          </nav>
        </div>

        {isOpen && (
          <div className="mt-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="rounded-2xl bg-muted/50 p-6 border border-border/50 relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-accent/5 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
              <p className="text-xs font-black text-primary uppercase tracking-wider mb-2">Upgrade to Pro</p>
              <p className="text-[10px] text-secondary leading-relaxed mb-4">Get access to advanced analytics and priority support.</p>
              <Button size="sm" className="w-full bg-accent text-white font-bold h-8 rounded-lg text-[10px] uppercase border-none hover:opacity-90">Unlock Now</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

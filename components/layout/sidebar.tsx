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
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/", color: "text-blue-500", bg: "bg-blue-500/10" },
  { icon: ShoppingBag, label: "Inventory", href: "/products", color: "text-amber-500", bg: "bg-amber-500/10" },
  { icon: UtensilsCrossed, label: "Recipes", href: "/recipes", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { icon: ShoppingCart, label: "Transactions", href: "/carts", color: "text-purple-500", bg: "bg-purple-500/10" },
  { icon: FileText, label: "Community", href: "/posts", color: "text-rose-500", bg: "bg-rose-500/10" },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 transform border-r border-border bg-card transition-all duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 hidden lg:block",
        isOpen ? "translate-x-0 flex" : "-translate-x-full shadow-none"
      )}>
        {/* Mobile View Sidebar wrapper */}
        <div className={cn(
          "fixed inset-0 z-50 flex lg:hidden",
          !isOpen && "pointer-events-none"
        )}>
          <div className={cn(
            "w-72 bg-card border-r border-border transform transition-transform duration-300 ease-in-out h-full",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}>
            <SidebarContent pathname={pathname} onClose={onClose} />
          </div>
        </div>

        {/* Desktop View Sidebar content */}
        <div className="hidden lg:flex flex-col h-full w-full overflow-y-auto scrollbar-hide">
          <SidebarContent pathname={pathname} onClose={onClose} />
        </div>
      </aside>
    </>
  );
}

function SidebarContent({ pathname, onClose }: { pathname: string, onClose: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex h-16 items-center justify-between px-6 border-b border-border/50 shrink-0">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent shadow-lg shadow-accent/30 group-hover:scale-110 transition-transform">
            <Zap className="h-6 w-6 text-white fill-current" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-primary italic uppercase">Elang</span>
        </Link>
        <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden text-secondary">
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex flex-col gap-8 p-6 flex-1 overflow-y-auto">
        <div>
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-secondary opacity-60">System Core</p>
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => { if (window.innerWidth < 1024) onClose(); }}
                  className={cn(
                    "group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                      : "text-secondary hover:bg-muted hover:text-primary"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center border border-border/50 transition-colors",
                      isActive ? "bg-white/20 border-white/10" : "group-hover:bg-card dark:group-hover:bg-slate-900"
                    )}>
                      <item.icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : item.color)} />
                    </div>
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="h-4 w-4 opacity-50" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto">
          <div className="rounded-2xl bg-muted/50 p-6 border border-border/50 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-accent/5 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
            <p className="text-xs font-black text-primary uppercase tracking-wider mb-2">Upgrade to Pro</p>
            <p className="text-[10px] text-secondary leading-relaxed mb-4">Get access to advanced analytics and priority support.</p>
            <Button size="sm" className="w-full bg-accent text-white font-bold h-8 rounded-lg text-[10px] uppercase border-none hover:opacity-90">Unlock Now</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

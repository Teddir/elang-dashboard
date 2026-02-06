"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  ShoppingCart,
  FileText,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: ShoppingBag },
  { label: "Recipes", href: "/recipes", icon: UtensilsCrossed },
  { label: "Carts", href: "/carts", icon: ShoppingCart },
  { label: "Posts", href: "/posts", icon: FileText },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground shadow-xl">
      <div className="flex h-16 items-center justify-between px-6 border-b border-primary-foreground/10">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
            <span className="text-white">E</span>
          </div>
          <span>ELANG</span>
        </Link>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden text-white hover:bg-white/10">
            <X className="h-6 w-6" />
          </Button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-accent text-white shadow-md shadow-accent/20"
                  : "text-primary-foreground/70 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-primary-foreground/50 group-hover:text-white")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-primary-foreground/10">
        <div className="rounded-lg bg-white/5 p-4">
          <p className="text-xs font-medium text-primary-foreground/50 uppercase tracking-wider mb-2">Help & Support</p>
          <p className="text-sm text-primary-foreground/80 mb-3">Questions about the platform?</p>
          <Button variant="outline" size="sm" className="w-full text-xs py-1 border-white/20 hover:bg-white/10 text-white">
            View Docs
          </Button>
        </div>
      </div>
    </div>
  );
}

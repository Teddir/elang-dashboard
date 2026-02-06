"use client";

import { useEffect, useState, useRef } from "react";
import {
  Menu,
  Search,
  Bell,
  User,
  Maximize,
  Minimize,
  Moon,
  Sun,
  LogOut,
  Settings,
  Mail,
  Info,
  AlertCircle,
  CheckCircle2,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface NavbarProps {
  onMenuClick: () => void;
  onSidebarToggle: () => void;
  isSidebarVisible: boolean;
}

const notifications = [
  { id: 1, title: "New Order #1234", time: "2 mins ago", icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-50" },
  { id: 2, title: "Payment Successful", time: "15 mins ago", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
  { id: 3, title: "New Recipe Added", time: "1 hour ago", icon: Info, color: "text-blue-500", bg: "bg-blue-50" },
  { id: 4, title: "System Update", time: "3 hours ago", icon: Mail, color: "text-primary", bg: "bg-primary/5" },
];

export function Navbar({ onMenuClick, onSidebarToggle, isSidebarVisible }: NavbarProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const profileRef = useRef<HTMLDivElement>(null);
  const notifyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Read theme from localStorage on mount and defer state update to avoid sync warning
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      setTimeout(() => {
        setTheme(savedTheme);
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      }, 0);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
      if (notifyRef.current && !notifyRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-md lg:px-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onMenuClick} className="lg:hidden">
          {isSidebarVisible ? (
            <Menu className="h-6 w-6" />
          ) : (
            <X className="h-6 w-6" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onSidebarToggle}
          className="hidden lg:flex text-secondary hover:text-primary"
        >
          <span className="relative h-6 w-6">
            <Menu
              className={cn(
                "absolute h-6 w-6 transition-all duration-300",
                isSidebarVisible
                  ? "opacity-100 rotate-0 scale-100"
                  : "opacity-0 -rotate-90 scale-75"
              )}
            />
            <X
              className={cn(
                "absolute h-6 w-6 transition-all duration-300",
                isSidebarVisible
                  ? "opacity-0 rotate-90 scale-75"
                  : "opacity-100 rotate-0 scale-100"
              )}
            />
          </span>
        </Button>
        <form onSubmit={handleSearch} className="relative hidden w-96 md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
          <Input
            className="pl-10 bg-background/50 border-none focus-visible:ring-1"
            placeholder="Search products, recipes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleFullscreen}
          className="text-secondary hover:text-primary hidden sm:flex"
        >
          {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="text-secondary hover:text-primary sm:flex"
        >
          {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </Button>

        <div className="relative" ref={notifyRef}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "relative text-secondary hover:text-primary",
              showNotifications && "text-primary bg-primary/5"
            )}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-accent ring-2 ring-white"></span>
          </Button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card shadow-lg animate-in fade-in zoom-in-95 duration-200">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-bold text-sm">Notifications</h3>
                <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded-full font-bold uppercase">4 New</span>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-4 hover:bg-muted/50 transition-colors cursor-pointer border-b border-border/50 last:border-none">
                    <div className="flex gap-3">
                      <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", n.bg)}>
                        <n.icon className={cn("h-4 w-4", n.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-primary truncate leading-tight">{n.title}</p>
                        <p className="text-[10px] text-secondary mt-1">{n.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-border">
                <Button variant="ghost" className="w-full text-xs text-accent font-semibold h-8 py-0">View All Notifications</Button>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-border mx-2"></div>

        <div className="relative" ref={profileRef}>
          <Button
            variant="ghost"
            onClick={() => setShowProfile(!showProfile)}
            className={cn(
              "flex items-center gap-2 px-2 hover:bg-transparent transition-all",
              showProfile && "scale-95 opacity-80"
            )}
          >
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden border border-border">
              JD
            </div>
            <div className="hidden text-left md:block">
              <p className="text-sm font-semibold text-primary leading-none">John Doe</p>
              <p className="text-[10px] text-secondary mt-1">Administrator</p>
            </div>
          </Button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card shadow-lg animate-in fade-in zoom-in-95 duration-200 p-2">
              <div className="px-3 py-3 border-b border-border mb-1">
                <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-1">Signed in as</p>
                <p className="text-sm font-semibold truncate text-primary">john.doe@example.com</p>
              </div>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start gap-3 h-10 px-3 text-sm font-medium hover:bg-primary/5 hover:text-primary">
                  <User className="h-4 w-4 text-secondary" /> Profile Details
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-3 h-10 px-3 text-sm font-medium hover:bg-primary/5 hover:text-primary">
                  <Settings className="h-4 w-4 text-secondary" /> Account Settings
                </Button>
                <div className="h-px bg-border mx-1 my-1"></div>
                <Button variant="ghost" className="w-full justify-start gap-3 h-10 px-3 text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600">
                  <LogOut className="h-4 w-4" /> Sign Out
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

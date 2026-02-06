import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  className
}: StatsCardProps) {
  const isCustomBg = className?.includes('bg-') && !className?.includes('bg-card');

  return (
    <Card className={cn("overflow-hidden border-none shadow-md bg-card transition-all duration-300", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className={cn(
              "text-[10px] font-black uppercase tracking-[0.2em]",
              isCustomBg ? "text-current opacity-80" : "text-secondary"
            )}>
              {title}
            </p>
            <h3 className={cn(
              "text-3xl font-black mt-2 tracking-tight",
              isCustomBg ? "text-current" : "text-primary"
            )}>
              {value}
            </h3>

            {trend && (
              <div className={cn(
                "flex items-center gap-1 text-[10px] font-black mt-3 px-2 py-1 rounded-lg w-fit transition-colors",
                isCustomBg
                  ? "bg-white/20 text-white"
                  : trend.isUp
                    ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10"
                    : "text-red-600 bg-red-50 dark:bg-red-500/10"
              )}>
                {trend.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                <span>{trend.value}%</span>
              </div>
            )}

            {description && !trend && (
              <p className={cn(
                "text-[10px] font-bold mt-2 italic",
                isCustomBg ? "text-current opacity-70" : "text-secondary"
              )}>
                {description}
              </p>
            )}
          </div>
          <div className={cn(
            "h-14 w-14 rounded-2xl flex items-center justify-center shadow-inner border shrink-0 transition-all duration-300",
            isCustomBg
              ? "bg-white/10 border-white/10 text-white"
              : "bg-primary/5 border-border/50 text-primary"
          )}>
            <Icon className="h-7 w-7" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

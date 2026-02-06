import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";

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
  iconClassName?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  className,
  iconClassName
}: StatsCardProps) {
  return (
    <Card className={cn("overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card/60 backdrop-blur-sm transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]", className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-bold text-secondary mb-1 uppercase tracking-wider opacity-70">
              {title}
            </p>
            <h3 className="text-2xl font-black text-primary mb-4 tracking-tight">
              {value}
            </h3>

            {trend && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-secondary opacity-60 italic">
                  {trend.isUp ? "Increased By" : "Decreased By"}
                </span>
                <div className={cn(
                  "flex items-center gap-0.5 text-[11px] font-black",
                  trend.isUp ? "text-emerald-500" : "text-rose-500"
                )}>
                  {trend.value}% {trend.isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                </div>
              </div>
            )}
          </div>
          <div className={cn(
            "h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 shadow-sm",
            iconClassName || "bg-blue-500/10 text-blue-500"
          )}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

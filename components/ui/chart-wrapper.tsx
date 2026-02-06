"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface ChartWrapperProps {
  title: string;
  type: "line" | "area" | "bar" | "pie" | "donut" | "radialBar";
  series: ApexOptions['series'];
  options: ApexOptions;
  height?: number | string;
}

export function ChartWrapper({ title, type, series, options, height = 350 }: ChartWrapperProps) {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          setThemeMode(isDark ? 'dark' : 'light');
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    // Initial check - Defer to avoid cascading render warning
    const isDark = document.documentElement.classList.contains('dark');
    const timer = setTimeout(() => {
      setThemeMode(isDark ? 'dark' : 'light');
    }, 0);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const defaultOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      fontFamily: "inherit",
      background: 'transparent',
      animations: {
        enabled: true,
        speed: 800,
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      }
    },
    theme: {
      mode: themeMode,
    },
    stroke: {
      curve: "smooth" as const,
      width: 3,
    },
    colors: ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"],
    grid: {
      borderColor: themeMode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
      strokeDashArray: 4,
      padding: { top: 10, right: 10, bottom: 10, left: 10 }
    },
    xaxis: {
      labels: {
        style: {
          colors: themeMode === 'dark' ? '#94a3b8' : '#64748b',
          fontWeight: 600,
          fontSize: '11px'
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: {
          colors: themeMode === 'dark' ? '#94a3b8' : '#64748b',
          fontWeight: 600,
          fontSize: '11px'
        },
      },
    },
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      fontWeight: 700,
      fontSize: '12px',
      labels: {
        colors: themeMode === 'dark' ? '#f8fafc' : '#0f172a'
      },
      markers: {
        offsetX: -4
      }
    },
    dataLabels: { enabled: false },
    tooltip: {
      theme: themeMode,
      style: { fontSize: '12px', fontFamily: 'inherit' }
    },
    ...options,
  };

  return (
    <Card className="overflow-hidden border-none shadow-xl bg-card transition-all duration-300">
      <CardHeader className="pb-4 border-b border-border/10 bg-card/30">
        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary opacity-70">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <Chart
          type={type}
          series={series}
          options={defaultOptions}
          height={height}
        />
      </CardContent>
    </Card>
  );
}

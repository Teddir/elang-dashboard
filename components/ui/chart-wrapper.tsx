"use client";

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
  const defaultOptions: ApexOptions = {
    chart: {
      toolbar: {
        show: false,
      },
      fontFamily: "inherit",
    },
    stroke: {
      curve: "smooth" as const,
      width: 2,
    },
    colors: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"],
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    xaxis: {
      labels: {
        style: {
          colors: "#64748b",
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: "#64748b",
        },
      },
    },
    ...options,
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/50 bg-background/50 pb-4">
        <CardTitle className="text-lg font-bold text-primary">{title}</CardTitle>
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

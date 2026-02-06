"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ShoppingCart,
  DollarSign,
  BarChart3,
  Calendar,
  Filter,
  Share2,
  ChevronRight,
  MoreVertical,
  TrendingUp,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ChartWrapper } from "@/components/ui/chart-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApexOptions } from "apexcharts";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const salesOverviewSeries = [
    {
      name: 'Growth',
      type: 'column',
      data: [140, 120, 190, 360, 140, 230, 170, 340, 260, 260, 120, 320]
    },
    {
      name: 'Profit',
      type: 'area',
      data: [210, 620, 480, 260, 520, 680, 410, 640, 520, 460, 530, 210]
    },
    {
      name: 'Sales',
      type: 'line',
      data: [200, 330, 110, 130, 380, 420, 580, 330, 380, 640, 450, 480]
    }
  ];

  const orderStatsOptions: ApexOptions = {
    chart: {
      type: 'radialBar',
      offsetY: -20,
      sparkline: { enabled: true },
      background: "transparent"
    },
    plotOptions: {
      radialBar: {
        startAngle: -100,
        endAngle: 100,
        track: {
          background: "#f1f5f9",
          strokeWidth: '97%',
          margin: 5,
        },
        dataLabels: {
          name: {
            show: true,
            fontSize: '24px',
            fontWeight: 700,
            offsetY: -20,
            color: 'var(--secondary)'
          },
          value: {
            offsetY: -18,
            fontSize: '14px',
            fontWeight: 800,
            color: 'var(--secondary)'
          }
        }
      }
    },
    colors: ['#6366f1'],
    labels: ['Total'],
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[12px] font-bold text-secondary uppercase tracking-widest opacity-60">
            <span className="text-accent underline underline-offset-4 decoration-2">Dashboards</span>
            <ChevronRight className="h-3 w-3" />
            <span>Sales Dashboard</span>
          </div>
          <h1 className="text-3xl font-black text-primary tracking-tight ">Sales Dashboard</h1>
        </div>

        <div className="flex md:items-center gap-3 md:flex-row flex-col">
          <div className="flex items-center bg-card border border-border rounded-xl px-4 py-2 shadow-sm transition-all hover:shadow-md">
            <Calendar className="h-4 w-4 text-secondary mr-2" />
            <span className="text-sm font-bold text-primary">2024-05-01 to 2024-05-30</span>
          </div>
          <div className="flex items-center gap-2 ">
            <Button variant="outline" size="sm" className="h-10 px-4 gap-2 bg-card border-border font-bold text-primary rounded-xl">
              <Filter className="h-4 w-4" /> Filter
            </Button>
            <Button variant="primary" size="sm" className="h-10 px-6 gap-2 bg-accent hover:opacity-90 font-bold text-white shadow-lg shadow-accent/20 rounded-xl">
              <Share2 className="h-4 w-4" /> Share
            </Button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sales Overview */}
        <div className="lg:col-span-8 space-y-6">

          {/* Top Stats Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Products"
              value="854"
              icon={ShoppingCart}
              trend={{ value: 2.56, isUp: true }}
              iconClassName="bg-[#6366f1]/10 text-[#6366f1]"
            />
            <StatsCard
              title="Total Users"
              value="31,876"
              icon={Users}
              trend={{ value: 0.34, isUp: true }}
              iconClassName="bg-accent/10 text-accent"
            />
            <StatsCard
              title="Total Revenue"
              value="$34,241"
              icon={DollarSign}
              trend={{ value: 7.66, isUp: true }}
              iconClassName="bg-rose-500/10 text-rose-500"
            />
            <StatsCard
              title="Total Sales"
              value="1,76,586"
              icon={BarChart3}
              trend={{ value: 0.74, isUp: false }}
              iconClassName="bg-amber-500/10 text-amber-500"
            />
          </div>

          <div className="gap-4 grid grid-cols-1 md:grid-cols-3">
            <div className="col-span-2">
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card/60 backdrop-blur-sm flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4 px-4">
                  <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary opacity-70">Order Statistics</CardTitle>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 justify-between h-full p-0">
                  <ChartWrapper
                    title="Sales Overview"
                    type="line"
                    series={salesOverviewSeries}
                    options={{
                      chart: { toolbar: { show: false }, background: "transparent" },
                      stroke: { width: [0, 0, 3], curve: 'smooth' },
                      colors: ['#6366f1', '#f1f5f9', '#d946ef'],
                      fill: {
                        type: ['solid', 'gradient', 'solid'],
                        gradient: {
                          shadeIntensity: 31,
                          opacityFrom: 0.3,
                          opacityTo: 0.3,
                          stops: [0, 90, 100]
                        }
                      },
                      xaxis: {
                        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Agu', 'Sep', 'Oct', 'Nov', 'Dec'],
                        axisBorder: { show: false },
                        axisTicks: { show: false },
                        labels: { style: { colors: '#94a3b8', fontWeight: 600 } }
                      },
                      yaxis: {
                        min: 0,
                        max: 700,
                        tickAmount: 7,
                        labels: { style: { colors: '#94a3b8', fontWeight: 600 } }
                      },
                      // grid: { borderColor: '#f1f5f9', strokeDashArray: 4 },
                      legend: {
                        position: 'bottom',
                        markers: { offsetX: -4 }
                      },
                      plotOptions: {
                        bar: {
                          borderRadius: 4,
                          columnWidth: '20%'
                        }
                      }
                    }}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Order Statistics */}
            <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card/60 backdrop-blur-sm flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4 px-4">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary opacity-70">Order Statistics</CardTitle>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 p-0">
                <div className="flex items-center gap-4 px-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider">Total Orders</p>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-primary">3,736</span>
                      <span className="text-[11px] font-bold text-emerald-500">↑ 0.57%</span>
                    </div>
                    <div className="ml-auto">
                      <span className="text-[11px] font-bold text-emerald-500">Earnings ?</span>
                    </div>
                  </div>
                </div>

                <div>
                  <ChartWrapper
                    title=""
                    type="radialBar"
                    series={[75]}
                    options={{
                      ...orderStatsOptions,
                      plotOptions: {
                        radialBar: {
                          ...orderStatsOptions.plotOptions?.radialBar,
                          dataLabels: {
                            ...orderStatsOptions.plotOptions?.radialBar?.dataLabels,
                            value: {
                              ...orderStatsOptions.plotOptions?.radialBar?.dataLabels?.value,
                              formatter: () => '3736'
                            }
                          }
                        }
                      }
                    }}
                    height={240}
                  />
                  <div className="
                        flex flex-col gap-2 max-h-[50px] overflow-y-auto justify-center items-center
                        scrollbar-light dark:scrollbar-dark
                      ">
                    {[
                      { label: "Delivered", color: "bg-blue-500", value: 3736 },
                      { label: "Cancelled", color: "bg-pink-500", value: 3736 },
                      { label: "Pending", color: "bg-rose-500", value: 3736 },
                      { label: "Returned", color: "bg-orange-500", value: 3736 },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2">
                        <div className={cn("h-2.5 w-2.5 rounded-full", item.color)}></div>
                        <span className="text-xs font-semibold text-secondary">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-4 pb-4 border-t border-border pt-4 border-dashed">
                  <Button variant="outline" className="w-full h-12 rounded-xl text-blue-500 border-blue-200 font-bold gap-2 truncate">
                    Complete Statistics <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar Space */}
        <div className="lg:col-span-4 space-y-6">
          {/* Upgrade Card */}
          <Card className="border-none bg-gradient-to-br from-[#f472b6] to-[#7c3aed] text-white overflow-hidden relative min-h-[220px]">
            <CardContent className="p-6 relative z-10 flex flex-col justify-between h-full">
              <div className="space-y-4 max-w-[200px]">
                <h3 className="text-2xl font-bold leading-tight">Upgrade to get more</h3>
                <p className="text-sm text-white/80 font-medium">Maximize sales insights. Optimize performance. Achieve success with pro.</p>
                <Link href="#" className="inline-flex items-center gap-2 text-sm font-bold underline group">
                  Upgrade To Pro <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              <div className="absolute -bottom-6 right-0 opacity-100 Pointer-events-none">
                <div className="relative w-full h-full">
                  <Image
                    src="/upgrade_pro.png"
                    alt="Character"
                    width={190}
                    height={190}
                    className="object-contain"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Selling Categories */}
          <Card className="lg:col-span-1 border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pt-4 px-4 pb-3">
              <CardTitle className="text-lg font-bold">Top Selling Categories</CardTitle>
              <Button variant="ghost" size="sm" className="text-secondary opacity-60 text-xs font-bold gap-1">
                Sort By <ChevronRight className="h-4 w-4 rotate-90" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="px-4 flex flex-col gap-2 mb-3">
                <div className="flex h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="w-[40%] bg-blue-500"></div>
                  <div className="w-[20%] bg-pink-500"></div>
                  <div className="w-[15%] bg-rose-500"></div>
                  <div className="w-[15%] bg-orange-500"></div>
                  <div className="w-[10%] bg-amber-500"></div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-secondary uppercase tracking-tight">Overall Sales</span>
                  <div className="flex items-center gap-4">
                    <span className="text-[11px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-lg">2.74% ↑</span>
                    <span className="text-sm font-black text-primary">1,25,875</span>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-slate-100/50">
                {[
                  { name: 'Clothing', value: '31,245', gross: '25% Gross', trend: '0.45%', dot: 'bg-blue-500', badge: 'bg-emerald-500/10 text-emerald-600' },
                  { name: 'Electronics', value: '29,553', gross: '16% Gross', trend: '0.27%', dot: 'bg-pink-500', badge: 'bg-amber-500/10 text-amber-600' },
                  { name: 'Grocery', value: '24,577', gross: '22% Gross', trend: '0.63%', dot: 'bg-rose-500', badge: 'bg-purple-500/10 text-purple-600' },
                  { name: 'Automobiles', value: '19,278', gross: '18% Gross', trend: '1.14%', dot: 'bg-orange-500', badge: 'bg-pink-500/10 text-pink-600' },
                  { name: 'Others', value: '15,934', gross: '15% Gross', trend: '3.87%', dot: 'bg-amber-500', badge: 'bg-blue-500/10 text-blue-600' },
                ].map((cat) => (
                  <div
                    key={cat.name}
                    className="grid grid-cols-4 gap-4 items-center px-4 py-3 hover:bg-slate-50/50 transition"
                  >
                    {/* Category & Value */}
                    <div className="col-span-2 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className={cn("h-2 w-2 rounded-full", cat.dot)} />
                        <span className="text-xs font-semibold">
                          {cat.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold">
                        {cat.value}
                      </span>
                    </div>

                    {/* Gross */}
                    <span className="text-xs font-bold text-secondary opacity-60">
                      {cat.gross}
                    </span>

                    {/* Trend */}
                    <Badge
                      className={cn(
                        "ml-auto border-none rounded-lg px-2 py-0.5 text-[10px] font-black",
                        cat.badge
                      )}
                    >
                      {cat.trend} ↑
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6">
      </div>
    </div>
  );
}

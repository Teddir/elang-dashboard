"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  UtensilsCrossed,
  ShoppingCart,
  FileText,
  TrendingUp,
  Package,
  Clock,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ChartWrapper } from "@/components/ui/chart-wrapper";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { productService, recipeService, cartService, postService } from "@/services/dashboardService";
import { Cart } from "@/types";
import { formatRupiah } from "@/lib/utils";
import { ApexOptions } from "apexcharts";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    products: 0,
    recipes: 0,
    carts: 0,
    posts: 0
  });
  const [recentCarts, setRecentCarts] = useState<Cart[]>([]);
  const [mixedChartSeries, setMixedChartSeries] = useState<ApexOptions['series']>([]);
  const [difficultyData, setDifficultyData] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [products, recipes, carts, posts] = await Promise.all([
          productService.getAll(100),
          recipeService.getAll(100),
          cartService.getAll(10),
          postService.getAll(100)
        ]);

        setStats({
          products: products.total,
          recipes: recipes.total,
          carts: carts.total,
          posts: posts.total
        });

        setRecentCarts(carts.carts);

        // Process Mixed Chart Data to match requested "Professional" look
        // We'll use Area (Profit), Column (Growth), Line (Sales)
        const growthData = [140, 120, 190, 360, 140, 230, 170, 340, 260, 260, 120, 320];
        const profitData = [210, 620, 480, 260, 520, 680, 410, 640, 520, 460, 530, 210];
        const salesData = [200, 330, 110, 130, 380, 420, 580, 330, 380, 640, 450, 480];

        setMixedChartSeries([
          {
            name: 'Profit',
            type: 'area',
            data: profitData
          },
          {
            name: 'Growth',
            type: 'column',
            data: growthData
          },
          {
            name: 'Sales',
            type: 'line',
            data: salesData
          }
        ]);

        // Process Recipe Difficulty
        const difficulty: Record<string, number> = { "Easy": 0, "Medium": 0, "Hard": 0 };
        recipes.recipes.forEach(r => {
          if (difficulty[r.difficulty] !== undefined) {
            difficulty[r.difficulty]++;
          }
        });
        setDifficultyData(Object.values(difficulty));

      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-primary tracking-tight">Executive Dashboard</h1>
        <p className="text-secondary font-medium">Monitoring platform performance and global metrics in real-time.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Products"
          value={stats.products}
          icon={ShoppingBag}
          trend={{ value: 12, isUp: true }}
        />
        <StatsCard
          title="Total Recipes"
          value={stats.recipes}
          icon={UtensilsCrossed}
          trend={{ value: 5, isUp: true }}
          className="bg-accent text-white"
        />
        <StatsCard
          title="Active Carts"
          value={stats.carts}
          icon={ShoppingCart}
          trend={{ value: 2.1, isUp: false }}
        />
        <StatsCard
          title="Total Posts"
          value={stats.posts}
          icon={FileText}
          trend={{ value: 8, isUp: true }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartWrapper
            title="Sales Overview"
            type="line"
            series={mixedChartSeries}
            options={{
              chart: {
                stacked: false,
                toolbar: { show: false },
                zoom: { enabled: false }
              },
              stroke: {
                width: [0, 0, 4],
                curve: 'smooth'
              },
              colors: ['#f1f5f9', '#6366f1', '#d946ef'], // Grey Area, Indigo Column, Magenta Line
              fill: {
                type: ['gradient', 'solid', 'solid'],
                gradient: {
                  shadeIntensity: 1,
                  opacityFrom: 0.7,
                  opacityTo: 0.2,
                  stops: [0, 90, 100]
                }
              },
              xaxis: {
                categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Agu', 'Sep', 'Oct', 'Nov', 'Dec'],
                axisBorder: { show: false },
                axisTicks: { show: false }
              },
              yaxis: {
                min: 0,
                max: 700,
                tickAmount: 7,
                labels: {
                  style: { colors: '#94a3b8', fontWeight: 600 }
                }
              },
              grid: {
                borderColor: '#f1f5f9',
                strokeDashArray: 4,
                xaxis: { lines: { show: false } }
              },
              legend: {
                position: 'bottom',
                horizontalAlign: 'center'
              },
              plotOptions: {
                bar: {
                  borderRadius: 4,
                  columnWidth: '15%'
                }
              },
              markers: {
                size: 0,
                hover: { size: 6 }
              }
            }}
          />
        </div>

        <div>
          <ChartWrapper
            title="Culinary Complexity"
            type="donut"
            series={difficultyData}
            options={{
              labels: ['Easy', 'Medium', 'Hard'],
              colors: ['#10b981', '#f59e0b', '#ef4444'],
              legend: { position: 'bottom' },
              plotOptions: {
                pie: {
                  donut: {
                    size: '75%',
                    labels: {
                      show: true,
                      total: {
                        show: true,
                        label: 'Total',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }
                    }
                  }
                }
              }
            }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-none shadow-lg bg-card">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">Recent Transactions</CardTitle>
                <CardDescription>Real-time updates from global shopping carts</CardDescription>
              </div>
              <Link href="/carts">
                <Button variant="ghost" size="sm" className="text-accent gap-2 font-bold hover:bg-accent/5">
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {recentCarts.slice(0, 6).map((cart) => (
                <div key={cart.id} className="group relative flex items-center justify-between p-4 rounded-2xl border border-border/50 bg-card hover:border-accent/40 hover:shadow-md transition-all">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                      <ShoppingCart className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-bold text-primary">Order Ref #{cart.id}</p>
                      <p className="text-xs text-secondary font-medium tracking-wide">{cart.totalProducts} Premium Items</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-lg text-primary">{formatRupiah(cart.discountedTotal)}</p>
                    <Badge variant="success" className="text-[10px] font-bold py-0.5 rounded-lg">LIVE</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground border-none shadow-xl overflow-hidden relative transition-colors duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp className="h-24 w-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-current font-black text-2xl">Quarterly Review</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-white/10 dark:bg-black/20 flex items-center justify-center shrink-0">
                    <TrendingUp className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Revenue Surplus</p>
                    <p className="text-xs opacity-70">+12% over target projections</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-white/10 dark:bg-black/20 flex items-center justify-center shrink-0">
                    <Package className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Inventory Velocity</p>
                    <p className="text-xs opacity-70">34 new high-demand SKUs added</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-white/10 dark:bg-black/20 flex items-center justify-center shrink-0">
                    <Clock className="h-6 w-6 text-amber-400" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Service Reliability</p>
                    <p className="text-xs opacity-70">Maintaining 99.9% global uptime</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Operational Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-secondary">
                    <span>Storage Load</span>
                    <span className="text-primary">85%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-secondary/10 overflow-hidden shadow-inner">
                    <div className="h-full bg-accent w-[85%] rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-secondary">
                    <span>Fulfillment Rate</span>
                    <span className="text-primary">92%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-secondary/10 overflow-hidden shadow-inner">
                    <div className="h-full bg-emerald-500 w-[92%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

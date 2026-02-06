"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  UtensilsCrossed,
  ShoppingCart,
  FileText,
  TrendingUp,
  Package,
  Clock
} from "lucide-react";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ChartWrapper } from "@/components/ui/chart-wrapper";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { productService, recipeService, cartService, postService } from "@/services/dashboardService";
import { Cart } from "@/types";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    products: 0,
    recipes: 0,
    carts: 0,
    posts: 0
  });
  const [recentCarts, setRecentCarts] = useState<Cart[]>([]);
  const [categoryData, setCategoryData] = useState<{ name: string, data: number[] }[]>([]);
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

        // Process Category Data for Chart
        const categories: Record<string, number> = {};
        products.products.forEach(p => {
          categories[p.category] = (categories[p.category] || 0) + 1;
        });
        const topCategories = Object.entries(categories)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6);

        setCategoryData([{
          name: 'Products',
          data: topCategories.map(c => c[1])
        }]);

        // Process Recipe Difficulty for Pie Chart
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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Dashboard Overview</h1>
        <p className="text-secondary mt-1">Welcome back, John! Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Products"
          value={stats.products}
          icon={ShoppingBag}
          trend={{ value: 12, isUp: true }}
          className="bg-white"
        />
        <StatsCard
          title="Total Recipes"
          value={stats.recipes}
          icon={UtensilsCrossed}
          trend={{ value: 5, isUp: true }}
          className="bg-white"
        />
        <StatsCard
          title="Active Carts"
          value={stats.carts}
          icon={ShoppingCart}
          trend={{ value: 2.1, isUp: false }}
          className="bg-white"
        />
        <StatsCard
          title="Total Posts"
          value={stats.posts}
          icon={FileText}
          trend={{ value: 8, isUp: true }}
          className="bg-white"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Chart */}
        <div className="lg:col-span-2">
          <ChartWrapper
            title="Product Categories Distribution"
            type="bar"
            series={categoryData}
            options={{
              xaxis: {
                categories: ['Beauty', 'Fragrances', 'Furniture', 'Groceries', 'Home', 'Kitchen']
              },
              plotOptions: {
                bar: {
                  borderRadius: 6,
                  columnWidth: '45%',
                  distributed: true
                }
              },
              colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']
            }}
          />
        </div>

        {/* Recipe Difficulty Pie Chart */}
        <div>
          <ChartWrapper
            title="Recipes by Difficulty"
            type="donut"
            series={difficultyData}
            options={{
              labels: ['Easy', 'Medium', 'Hard'],
              colors: ['#10b981', '#f59e0b', '#ef4444'],
              legend: {
                position: 'bottom'
              }
            }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Transactions / Carts */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Latest active shopping sessions</CardDescription>
              </div>
              <Badge variant="outline" className="text-secondary">View All</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentCarts.slice(0, 5).map((cart) => (
                <div key={cart.id} className="flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-background transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/5 flex items-center justify-center text-primary">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-primary">Cart #{cart.id}</p>
                      <p className="text-xs text-secondary">{cart.totalProducts} items</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-accent">${cart.discountedTotal.toFixed(2)}</p>
                    <Badge variant="success" className="text-[10px] py-0">Completed</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions or Summary */}
        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-white">Quick Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-accent" />
                  <span className="text-sm">Revenue up 12% this week</span>
                </div>
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5 text-accent" />
                  <span className="text-sm">34 new products added</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-accent" />
                  <span className="text-sm">Server uptime 99.9%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inventory Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-secondary">Stock Capacity</span>
                    <span className="font-medium">85%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary/10 overflow-hidden">
                    <div className="h-full bg-accent w-[85%] rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-secondary">Fulfillment Rate</span>
                    <span className="font-medium">92%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary/10 overflow-hidden">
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

"use client";

import { useEffect, useState } from "react";
import {
  ShoppingCart,
  CreditCard,
  Tag,
  Hash,
  Layers,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { cartService } from "@/services/dashboardService";
import { Cart } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const [carts, setCarts] = useState<Cart[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCart, setExpandedCart] = useState<number | null>(null);

  useEffect(() => {
    async function fetchCarts() {
      try {
        const data = await cartService.getAll(30);
        setCarts(data.carts);
      } catch (error) {
        console.error("Failed to fetch carts", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCarts();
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
        <h1 className="text-3xl font-bold text-primary tracking-tight">Shopping Carts</h1>
        <p className="text-secondary mt-1">Review active transactions and customer shopping sessions.</p>
      </div>

      <div className="grid gap-6">
        {carts.map((cart) => (
          <Card key={cart.id} className="overflow-hidden border-none shadow-md">
            <CardHeader className="bg-primary/5 pb-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm">
                    <Hash className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Cart #{cart.id}</CardTitle>
                    <CardDescription className="flex items-center gap-1.5">
                      <CreditCard className="h-3 w-3" /> User ID: {cart.userId}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-secondary uppercase tracking-wider font-medium">Total Products</p>
                    <p className="text-lg font-bold text-primary">{cart.totalProducts}</p>
                  </div>
                  <div className="h-10 w-px bg-border hidden md:block"></div>
                  <div className="text-right">
                    <p className="text-xs text-secondary uppercase tracking-wider font-medium">Final Price</p>
                    <p className="text-2xl font-black text-accent">${cart.discountedTotal.toFixed(2)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setExpandedCart(expandedCart === cart.id ? null : cart.id)}
                  >
                    {expandedCart === cart.id ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {/* Summary Bar */}
              <div className="bg-white px-6 py-4 flex flex-wrap gap-6 items-center border-b border-border/50">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-medium">Total Quantity: {cart.totalQuantity}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-amber-500" />
                  <span className="text-sm text-secondary line-through">Original: ${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="rounded-full px-3">
                    Saved: ${(cart.total - cart.discountedTotal).toFixed(2)}
                  </Badge>
                </div>
              </div>

              {/* Collapsible Details */}
              {expandedCart === cart.id && (
                <div className="p-6 bg-background animate-in slide-in-from-top-2 duration-300">
                  <h4 className="text-sm font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Layers className="h-4 w-4 text-accent" /> Product Details
                  </h4>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {cart.products.map((product) => (
                      <div key={product.id} className="flex gap-4 p-3 rounded-xl bg-card border border-border/50 shadow-sm">
                        <img src={product.thumbnail} alt={product.title} className="h-16 w-16 rounded-lg object-cover bg-primary/5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-primary truncate">{product.title}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs text-secondary">Qty: {product.quantity}</p>
                            <p className="text-sm font-bold text-accent">${product.discountedPrice?.toFixed(2)}</p>
                          </div>
                          <p className="text-[10px] text-emerald-500 mt-0.5">{product.discountPercentage}% off</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

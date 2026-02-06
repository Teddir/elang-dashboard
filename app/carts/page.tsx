"use client";

import * as React from "react";
import { useEffect, useState, useMemo } from "react";
import {
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  User as UserIcon,
  Package,
  CreditCard,
  LayoutGrid,
  Table as TableIcon,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  Search
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { cartService } from "@/services/dashboardService";
import { Cart } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";

const ITEMS_PER_PAGE = 5;

export default function CartsPage() {
  const [carts, setCarts] = useState<Cart[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCart, setExpandedCart] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchCarts() {
      setLoading(true);
      try {
        const data = await cartService.getAll(50, 0);
        setCarts(data.carts);
      } catch (error) {
        console.error("Failed to fetch carts", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCarts();
  }, []);

  const filteredCarts = useMemo(() => {
    if (!searchQuery) return carts;
    const q = searchQuery.toLowerCase();
    return carts.filter(c =>
      c.id.toString().includes(q) ||
      c.userId.toString().includes(q) ||
      c.products.some(p => p.title.toLowerCase().includes(q))
    );
  }, [carts, searchQuery]);

  const paginatedCarts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCarts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCarts, currentPage]);

  const totalPages = Math.ceil(filteredCarts.length / ITEMS_PER_PAGE);

  if (loading && carts.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-primary tracking-tight">Transaction Logs</h1>
          <p className="text-secondary font-medium">Detailed auditing of global shopping sessions and billing status.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary opacity-50" />
            <Input
              placeholder="Search ID or User..."
              className="pl-10 h-10 w-64 rounded-xl bg-card border-border/50 focus-visible:ring-accent"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex bg-muted p-1 rounded-xl border border-border/50">
            <Button
              variant={viewMode === 'table' ? 'primary' : 'ghost'}
              size="sm"
              className="px-4 font-bold rounded-lg h-8"
              onClick={() => setViewMode('table')}
            >
              <TableIcon className="h-4 w-4 mr-2" /> Table
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'ghost'}
              size="sm"
              className="px-4 font-bold rounded-lg h-8"
              onClick={() => setViewMode('list')}
            >
              <LayoutGrid className="h-4 w-4 mr-2" /> Cards
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <Card className="border-none shadow-xl overflow-hidden bg-card transition-all duration-300">
          <CardContent className="p-0">
            <Table className="min-w-[1000px]">
              <TableHeader>
                <TableRow className="bg-background/50 border-border/40">
                  <TableHead className="pl-6 font-black uppercase text-[10px] tracking-widest text-secondary">Cart ID</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Account</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Inventory Qty</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Original Value</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Discount</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Final Amount</TableHead>
                  <TableHead className="text-right pr-6 font-black uppercase text-[10px] tracking-widest text-secondary">Audit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCarts.map((cart) => (
                  <React.Fragment key={cart.id}>
                    <TableRow className="hover:bg-muted/30 border-border/40 transition-colors">
                      <TableCell className="pl-6 font-black text-primary">#{cart.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-primary/5 flex items-center justify-center border border-border">
                            <UserIcon className="h-3 w-3 text-secondary" />
                          </div>
                          <span className="text-xs font-bold text-primary tracking-tight truncate max-w-[100px] sm:max-w-none">User {cart.userId}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-secondary">{cart.totalProducts} Items</TableCell>
                      <TableCell className="text-secondary line-through italic text-xs">
                        {formatRupiah(cart.total)}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none font-black text-[10px]">
                          SAVED {formatRupiah(cart.total - cart.discountedTotal)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-black text-primary text-base">
                        {formatRupiah(cart.discountedTotal)}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-2 font-bold text-xs hover:bg-accent/5 hover:text-accent"
                          onClick={() => setExpandedCart(expandedCart === cart.id ? null : cart.id)}
                        >
                          {expandedCart === cart.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                    {expandedCart === cart.id && (
                      <TableRow className="bg-muted/20">
                        <TableCell colSpan={7} className="p-6">
                          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-in slide-in-from-top-2 duration-300">
                            {cart.products.map((product) => (
                              <div key={product.id} className="flex gap-4 p-3 rounded-xl bg-card border border-border/50 shadow-sm group hover:border-accent/40 transition-all">
                                <div className="relative h-14 w-14 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-border overflow-hidden">
                                  <Image
                                    src={product.thumbnail}
                                    alt={product.title}
                                    fill
                                    className="object-cover p-1 group-hover:scale-110 transition-transform"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-black text-primary text-xs truncate uppercase tracking-tighter">{product.title}</p>
                                  <div className="flex items-center justify-between mt-1">
                                    <p className="text-[10px] font-bold text-secondary">QTY: {product.quantity}</p>
                                    <p className="text-xs font-black text-accent">{formatRupiah(product.price)}</p>
                                  </div>
                                  <div className="flex items-center gap-1 mt-1">
                                    <TrendingDown className="h-2 w-2 text-emerald-500" />
                                    <span className="text-[9px] font-black text-emerald-500 uppercase">{product.discountPercentage}% OFF</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {paginatedCarts.map((cart) => (
            <Card key={cart.id} className="border-none shadow-xl group hover:shadow-2xl transition-all duration-300 overflow-hidden bg-card">
              <CardHeader className="bg-card/50 border-b border-border/40 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-black text-primary">Cart Audit #{cart.id}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <UserIcon className="h-3 w-3 text-secondary" />
                        <span className="text-xs font-bold text-secondary tracking-widest uppercase">Member ID: {cart.userId}</span>
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-primary/5 text-primary border-none font-black text-[10px] tracking-tighter uppercase px-2 py-1">
                    Processed
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5">
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-secondary uppercase tracking-widest flex items-center gap-1.5">
                      <Package className="h-3 w-3" /> Total Items
                    </p>
                    <p className="text-xl font-black text-primary">{cart.totalProducts} Units</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-secondary uppercase tracking-widest flex items-center gap-1.5">
                      <CreditCard className="h-3 w-3" /> Final Value
                    </p>
                    <p className="text-xl font-black text-accent truncate">{formatRupiah(cart.discountedTotal)}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-5 border-t border-dashed border-border/60">
                  <p className="text-[10px] font-black text-secondary uppercase tracking-widest mb-2">Itemized Breakdown</p>
                  {cart.products.map(p => (
                    <div key={p.id} className="flex justify-between items-center bg-muted/30 p-2 rounded-lg border border-border/40">
                      <div className="flex items-center gap-3 truncate">
                        <div className="relative h-8 w-8 rounded bg-card border border-border shrink-0 p-0.5">
                          <Image
                            src={p.thumbnail}
                            alt={p.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <span className="text-xs font-bold text-primary truncate">{p.title}</span>
                      </div>
                      <span className="text-xs font-black text-primary shrink-0 ml-2">{p.quantity}x</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {paginatedCarts.length === 0 && (
        <div className="flex flex-col items-center justify-center p-20 bg-card rounded-3xl border-2 border-dashed border-border/50 text-center animate-in zoom-in-95">
          <ShoppingCart className="h-16 w-16 text-secondary opacity-20 mb-4" />
          <h3 className="text-xl font-black text-primary">No transactions found</h3>
          <p className="text-secondary font-medium">Try searching for a different ID or user.</p>
          <Button variant="outline" className="mt-6 rounded-xl font-black h-11 px-8 uppercase text-xs" onClick={() => setSearchQuery("")}>Clear Search</Button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-2xl bg-card border border-border/50 shadow-lg transition-all duration-300">
        <div className="flex sm:items-center gap-4 sm:gap-6 mb-4 sm:mb-0">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em] opacity-60">Audit Records</span>
            <span className="text-sm font-bold text-primary">Showing {Math.min(currentPage * ITEMS_PER_PAGE, filteredCarts.length)} / {filteredCarts.length}</span>
          </div>
          <div className="h-8 w-px bg-border hidden sm:block"></div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em] opacity-60">Status Check</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">Synchronized</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 border-border/50 font-bold gap-2 text-secondary"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Prev</span>
          </Button>
          <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "primary" : "ghost"}
                  size="sm"
                  className="h-7 min-w-[28px] p-0 font-black text-xs"
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 border-border/50 font-bold gap-2 text-secondary"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

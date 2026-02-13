"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreVertical,
  Star,
  Plus
} from "lucide-react";
import { cn, formatRupiah } from "@/lib/utils";
import { productService } from "@/services/dashboardService";
import { Product } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";

const ITEMS_PER_PAGE = 8;

function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: keyof Product | 'rating', direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const searchParams = useSearchParams();

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const data = await productService.getAll(100, 0);
        setProducts(data.products);
      } catch (error) {
        console.error("Failed to fetch products", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  useEffect(() => {
    const query = searchParams.get('search');
    if (query) {
      setSearchQuery(query);
    }
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery) {
      result = result.filter(p =>
        p?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p?.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p?.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (sortConfig) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Product];
        const bValue = b[sortConfig.key as keyof Product];

        if (aValue === undefined || bValue === undefined) return 0;

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [products, searchQuery, sortConfig]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const handleSort = (key: keyof Product | 'rating') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-primary tracking-tight">Product Management</h1>
          <p className="text-secondary font-medium">Monitoring inventory status and market pricing in Indonesian Rupiah.</p>
        </div>
        <Button className="w-full md:w-auto gap-3 bg-accent text-white hover:bg-accent/90 shadow-lg shadow-accent/20">
          <Plus className="h-4 w-4" /> Add Premium SKU
        </Button>
      </div>

      <Card className="border-none shadow-xl overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/50 bg-card/50">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
              <Input
                placeholder="Search catalog..."
                className="pl-10 bg-background border-border/50"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="gap-2 font-bold border-border/50">
                <Filter className="h-4 w-4" /> Attributes
              </Button>
              <div className="flex bg-muted p-1 rounded-lg">
                <Button
                  variant={sortConfig?.key === 'price' ? "primary" : "ghost"}
                  size="sm"
                  className="gap-2 h-8 px-3 text-xs font-bold"
                  onClick={() => handleSort('price')}
                >
                  Price {sortConfig?.key === 'price' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </Button>
                <Button
                  variant={sortConfig?.key === 'rating' ? "primary" : "ghost"}
                  size="sm"
                  className="gap-2 h-8 px-3 text-xs font-bold"
                  onClick={() => handleSort('rating')}
                >
                  Rating {sortConfig?.key === 'rating' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table className="min-w-[1000px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent bg-background/50 border-none">
                <TableHead className="w-[100px] font-bold uppercase text-[10px] tracking-widest pl-6">Product</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest">Details</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest">Market Value</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest">Availability</TableHead>
                <TableHead className="font-bold uppercase text-[10px] tracking-widest">Feedback</TableHead>
                <TableHead className="text-right pr-6 font-bold uppercase text-[10px] tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProducts.map((product) => (
                <TableRow key={product.id} className="hover:bg-muted/30 border-border/40">
                  <TableCell className="pl-6">
                    <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-primary/5 border border-border shadow-sm">
                      <Image
                        src={product.thumbnail}
                        alt={product.title}
                        fill
                        className="object-cover p-1"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-black text-primary text-base leading-tight">{product.title || '-'}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-secondary font-bold uppercase tracking-tight">{product.brand || '-'}</span>
                      <span className="h-1 w-1 rounded-full bg-border"></span>
                      <Badge variant="secondary" className="text-[9px] h-4 uppercase font-black bg-primary/5 text-secondary border-none">{product.category.replace('-', ' ')}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-black text-primary text-lg">
                    {formatRupiah(product.price)}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5 min-w-[120px]">
                      <div className="flex justify-between items-center pr-4">
                        <span className={cn(
                          "text-[10px] font-black uppercase",
                          product.stock > 20 ? "text-emerald-500" : product.stock > 5 ? "text-amber-500" : "text-red-500"
                        )}>
                          {product.stock > 20 ? "High Stock" : product.stock > 5 ? "Limited" : "Out of Stock"}
                        </span>
                        <span className="text-[10px] font-bold text-secondary">{product.stock} Units</span>
                      </div>
                      <div className="h-1.5 w-full max-w-[100px] rounded-full bg-border/40 overflow-hidden">
                        <div className={cn(
                          "h-full rounded-full transition-all duration-1000",
                          product.stock > 20 ? "bg-emerald-500" : product.stock > 5 ? "bg-amber-500" : "bg-red-500"
                        )} style={{ width: `${Math.min(100, (product.stock / 50) * 100)}%` }}></div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-500/10 px-2 py-1 rounded-lg w-fit">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-black text-amber-700 dark:text-amber-400">{product.rating.toFixed(1)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button variant="ghost" size="icon" className="hover:bg-primary/5">
                      <MoreVertical className="h-4 w-4 text-secondary" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Search className="h-12 w-12 text-border" />
                      <div className="space-y-1">
                        <p className="font-black text-primary text-lg">No Results Found</p>
                        <p className="text-sm text-secondary">We couldn&apos;t find any products matching &quot;{searchQuery}&quot;</p>
                      </div>
                      <Button variant="outline" className="mt-2" onClick={() => setSearchQuery("")}>Clear Search</Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <div className="flex flex-col sm:flex-row items-center justify-between p-6 border-t border-border/50 bg-card/80">
          <div className="flex sm:items-center gap-4 sm:gap-6 mb-4 sm:mb-0">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em] opacity-60">Inventory Status</span>
              <span className="text-sm font-bold text-primary italic">Displaying {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)} / {filteredProducts.length} SKU</span>
            </div>
            <div className="h-8 w-px bg-border hidden sm:block"></div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em] opacity-60">Sync State</span>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-600 uppercase">Live Catalog</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-3 border-border/50 font-bold"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-2" /> <span className="hidden sm:inline">Previous</span>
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
              className="h-9 px-3 border-border/50 font-bold"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex h-[60vh] items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div></div>}>
      <ProductsContent />
    </Suspense>
  );
}

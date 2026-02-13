"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ChevronRight,
  Calculator,
  CreditCard,
  Banknote,
  Scan,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight
} from "lucide-react";
import { cn, formatRupiah } from "@/lib/utils";
import { productService } from "@/services/dashboardService";
import { Product } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Dialog } from "@/components/ui/dialog";

interface CartItem extends Product {
  quantity: number;
}

export default function POSTerminalPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutStep, setCheckoutStep] = useState<"browsing" | "payment" | "success">("browsing");
  const [paymentMethod, setPaymentMethod] = useState<string>("Cash");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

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

  const categories = useMemo(() => {
    const cats = ["All", ...Array.from(new Set(products.map(p => p.category)))];
    return cats.map(c => ({
      name: c,
      label: c.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  const hasMore = visibleCount < filteredProducts.length;

  const handleLoadMore = () => {
    setIsFetchingMore(true);
    setTimeout(() => {
      setVisibleCount(prev => prev + 12);
      setIsFetchingMore(false);
    }, 600);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.11; // 11% PPN
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCheckoutStep("payment");
    setIsModalOpen(true);
  };

  const handlePayment = () => {
    setCheckoutStep("success");
  };

  const resetOrder = () => {
    setCart([]);
    setCheckoutStep("browsing");
    setIsModalOpen(false);
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-12">
      {/* Integrated Modal Flow for Mobile/Tablet */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        className={cn(checkoutStep === "browsing" && "max-w-2xl")}
      >
        {checkoutStep === "browsing" && (
          <div className="flex flex-col h-[80vh] md:h-auto overflow-hidden">
            <div className="p-6 md:p-8 border-b border-border/50 shrink-0">
              <div className="flex items-center justify-between">
                <h2 className="text-xl md:text-2xl font-black text-primary flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
                    <ShoppingCart className="h-5 w-5 text-accent" />
                  </div>
                  Review Cart
                </h2>
                <Badge className="h-7 bg-muted text-secondary border-none font-black px-3 rounded-lg">{cart.length} Items</Badge>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 py-2 scrollbar-hide">
              <CartList cart={cart} removeFromCart={removeFromCart} updateQuantity={updateQuantity} />
            </div>

            <div className="p-5 md:p-8 border-t border-border/50 bg-muted/20 shrink-0">
              <CartSummary subtotal={subtotal} tax={tax} total={total} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 mt-6">
                <Button
                  variant="outline"
                  className="h-14 rounded-xl md:rounded-2xl border-border/50 font-black uppercase text-[10px] tracking-widest text-secondary order-2 sm:order-1 hover:bg-muted"
                  onClick={() => setIsModalOpen(false)}
                >
                  Continue Shopping
                </Button>
                <Button
                  className="h-14 rounded-xl md:rounded-2xl bg-accent hover:bg-accent/90 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-accent/20 order-1 sm:order-2 transition-all"
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                >
                  Order Now
                </Button>
              </div>
            </div>
          </div>
        )}

        {checkoutStep === "payment" && (
          <div className="p-6 md:p-10 space-y-8 overflow-y-auto max-h-[90vh] scrollbar-hide">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-accent tracking-[0.2em]">
                <span className="opacity-50">Step 2 of 2</span>
                <div className="h-1 w-1 rounded-full bg-accent" />
                <span>Payment</span>
              </div>
              <h2 className="text-3xl font-black text-primary tracking-tight">Select Payment</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'Cash', icon: Banknote, label: 'Cash Payment' },
                { id: 'Card', icon: CreditCard, label: 'Credit Card' },
                { id: 'Wallet', icon: Calculator, label: 'E-Wallet' },
                { id: 'QRIS', icon: Scan, label: 'QRIS Scan' }
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-3 p-6 rounded-[2rem] border-2 transition-all",
                    paymentMethod === method.id
                      ? "border-accent bg-accent/5 ring-4 ring-accent/5"
                      : "border-border/50 bg-card hover:bg-muted/50"
                  )}
                >
                  <method.icon className={cn("h-6 w-6", paymentMethod === method.id ? "text-accent" : "text-secondary")} />
                  <span className={cn("text-xs font-black uppercase tracking-widest", paymentMethod === method.id ? "text-accent" : "text-secondary")}>
                    {method.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-5 md:p-8 rounded-[1.5rem] md:rounded-[2rem] bg-slate-900 text-white shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] opacity-60">Total Amount Due</p>
                <Badge className="bg-white/10 text-white border-none font-black text-[10px] md:text-xs">{cart.length} Items</Badge>
              </div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter">{formatRupiah(total)}</h2>
              <Button
                className="w-full h-14 md:h-16 rounded-xl md:rounded-2xl bg-accent hover:bg-accent/90 font-black text-base md:text-lg uppercase tracking-widest hover:opacity-90 transition-all mt-4"
                onClick={handlePayment}
              >
                Confirm Payment
              </Button>
            </div>
          </div>
        )}

        {checkoutStep === "success" && (
          <div className="p-6 md:p-12 flex flex-col items-center justify-center text-center space-y-6 md:space-y-8 overflow-y-auto max-h-[90vh] scrollbar-hide">
            <div className="h-20 w-20 md:h-28 md:w-28 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl shadow-emerald-500/30 animate-in zoom-in-50 duration-500">
              <CheckCircle2 className="h-10 w-10 md:h-14 md:w-14 text-white" />
            </div>
            <div className="space-y-2 md:space-y-3">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-primary tracking-tight">Success!</h2>
              <p className="text-sm md:text-base text-secondary font-medium px-2 md:px-4">Transaction completed via {paymentMethod}. Receipt has been printed and sent to customer email.</p>
            </div>
            <div className="w-full p-5 md:p-8 rounded-[1.5rem] md:rounded-[2rem] bg-muted/30 border-2 border-dashed border-border/50 space-y-4">
              <div className="flex justify-between text-xs md:text-sm font-bold">
                <span className="text-secondary">Amount Paid</span>
                <span className="text-primary font-black">{formatRupiah(total)}</span>
              </div>
              <div className="flex justify-between text-xs md:text-sm font-bold items-center">
                <span className="text-secondary">Transaction ID</span>
                <span className="text-[10px] md:text-xs font-black text-primary uppercase">#TX-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
              </div>
              <div className="h-px bg-border/50 my-2"></div>
              <div className="flex justify-between text-xs md:text-sm font-bold text-emerald-600">
                <span>Status</span>
                <span className="uppercase tracking-widest text-[9px] md:text-[10px] font-black bg-emerald-500/10 px-2 md:px-3 py-1 rounded-full">Paid In Full</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 w-full">
              <Button variant="outline" className="h-14 md:h-16 rounded-xl md:rounded-2xl border-border/50 font-black uppercase text-[10px] tracking-widest order-2 sm:order-1">Print Receipt</Button>
              <Button variant="primary" className="h-14 md:h-16 rounded-xl md:rounded-2xl bg-accent hover:bg-accent/90 font-black uppercase text-[10px] tracking-widest order-1 sm:order-2" onClick={resetOrder}>Next Order</Button>
            </div>
          </div>
        )}
      </Dialog>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[12px] font-bold text-secondary uppercase tracking-widest opacity-60">
            <span>Core System</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-accent underline underline-offset-4 decoration-2">POS Terminal</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-primary tracking-tight">POS Terminal</h1>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex-1 lg:flex-none gap-2 h-11 px-4 border-border/50 font-bold rounded-xl bg-card">
            <Clock className="h-4 w-4" /> <span className="hidden sm:inline">Switch Shift</span>
          </Button>
          <Button variant="primary" className="flex-1 lg:flex-none h-11 px-6 gap-2 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl shadow-lg shadow-accent/20">
            <Scan className="h-4 w-4" /> <span className="hidden sm:inline">Quick Scan</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Product Grid */}
        <div className="lg:col-span-12 xl:col-span-8 space-y-6">
          {/* Filters & Search */}
          <div className="flex flex-col gap-4">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary" />
              <Input
                placeholder="Search products..."
                className="pl-12 h-14 bg-card border-border/50 rounded-2xl text-lg font-medium shadow-sm transition-all focus:ring-2 focus:ring-accent/20"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar -mx-1 px-1">
              <Button
                variant="outline"
                className="h-12 w-12 p-0 border-border/50 shrink-0 rounded-xl font-bold bg-card"
              >
                <Filter className="h-4 w-4" />
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.name}
                  variant={selectedCategory === cat.name ? "primary" : "outline"}
                  className={cn(
                    "h-12 px-6 rounded-xl font-bold shrink-0 transition-all",
                    selectedCategory === cat.name
                      ? "bg-accent hover:bg-accent/90 text-white shadow-lg shadow-accent/20"
                      : "bg-card border-border/50 hover:bg-muted"
                  )}
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setVisibleCount(12);
                  }}
                >
                  {cat.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {displayedProducts.map((product) => (
              <Card
                key={product.id}
                className="group border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-card/60 backdrop-blur-sm overflow-hidden hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer"
                onClick={() => addToCart(product)}
              >
                <div className="relative aspect-square overflow-hidden bg-muted/30">
                  <Image
                    src={product.thumbnail}
                    alt={product.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500 p-2"
                  />
                  <Badge className="absolute top-2 right-2 bg-accent/90 text-white border-none font-bold">
                    {formatRupiah(product.price)}
                  </Badge>
                </div>
                <CardContent className="p-4 space-y-1">
                  <p className="text-[10px] font-black uppercase text-secondary tracking-widest">{product.category.replace('-', ' ')}</p>
                  <h3 className="font-bold text-primary truncate leading-tight text-sm sm:text-base">{product.title}</h3>
                  <div className="flex items-center justify-between mt-2 flex-wrap gap-y-1">
                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md uppercase">In Stock</span>
                    <span className="text-[10px] font-bold text-secondary">{product.stock} units</span>
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center pt-8">
              <Button
                variant="outline"
                className="h-12 px-8 rounded-xl font-bold gap-2 border-border/50 bg-card hover:bg-muted transition-all min-w-[200px]"
                onClick={handleLoadMore}
                disabled={isFetchingMore}
              >
                {isFetchingMore ? (
                  <>
                    <div className="h-4 w-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <>
                    <span>Load More Products</span>
                    <Plus className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          )}

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="h-10 w-10 text-secondary opacity-20" />
              </div>
              <h2 className="text-2xl font-black text-primary">No products found</h2>
              <p className="text-secondary max-w-xs mx-auto mt-2">Try adjusting your search or category filters to find what you&apos;re looking for.</p>
              <Button variant="outline" className="mt-6 rounded-xl" onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}>
                Reset Filters
              </Button>
            </div>
          )}
        </div>

        {/* Right Column: Checkout Panel */}
        <div className="hidden xl:block xl:col-span-4 sticky top-24">
          <Card className="border-none shadow-2xl bg-card overflow-hidden rounded-3xl flex flex-col h-[calc(100vh-240px)] min-h-[500px]">
            <CardHeader className="p-6 border-b border-border/50 shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
                    <ShoppingCart className="h-5 w-5 text-accent" />
                  </div>
                  Shopping Cart
                </CardTitle>
                <Badge variant="outline" className="rounded-lg h-7 font-black bg-muted/50 border-border/50">
                  #{Math.floor(Math.random() * 9000) + 1000}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-0 flex-1 overflow-y-auto scrollbar-hide">
              <CartList cart={cart} removeFromCart={removeFromCart} updateQuantity={updateQuantity} />
            </CardContent>

            <CardFooter className="p-6 border-t border-border/50 bg-muted/30 flex flex-col gap-4 shrink-0">
              <CartSummary subtotal={subtotal} tax={tax} total={total} />

              <div className="grid grid-cols-2 gap-4 w-full mt-2">
                <Button
                  variant="outline"
                  className="h-14 rounded-2xl border-border/50 font-black uppercase text-[10px] tracking-widest text-secondary hover:bg-muted"
                  onClick={() => setCart([])}
                  disabled={cart.length === 0}
                >
                  Clear All
                </Button>
                <Button
                  className="h-14 rounded-2xl bg-accent hover:bg-accent/90 text-white font-black uppercase text-[10px] tracking-widest shadow-lg shadow-accent/20"
                  disabled={cart.length === 0}
                  onClick={handleCheckout}
                >
                  Checkout <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardFooter>
          </Card>

          {/* Tips / Shortcuts */}
          <div className="mt-6 hidden md:flex flex-wrap gap-4 justify-center">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-secondary/60">
              <kbd className="px-1.5 py-1 rounded bg-muted border border-border/50 text-secondary">F1</kbd> Search
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-secondary/60">
              <kbd className="px-1.5 py-1 rounded bg-muted border border-border/50 text-secondary">F2</kbd> Checkout
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-secondary/60">
              <kbd className="px-1.5 py-1 rounded bg-muted border border-border/50 text-secondary">ESC</kbd> Cancel
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Floating Action Button */}
      <div className="xl:hidden fixed bottom-10 inset-x-0 mx-auto w-fit z-50 animate-in slide-in-from-bottom-10">
        <Button
          variant="primary"
          className="h-16 px-8 rounded-full bg-slate-900 border-none shadow-[0_20px_40px_rgba(0,0,0,0.3)] gap-4 transition-all hover:scale-105 active:scale-95 text-white"
          onClick={() => {
            setCheckoutStep("browsing");
            setIsModalOpen(true);
          }}
        >
          <div className="relative">
            <ShoppingCart className="h-6 w-6" />
            {cart.length > 0 && (
              <span className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-accent text-white text-[10px] font-black flex items-center justify-center animate-bounce">
                {cart.length}
              </span>
            )}
          </div>
          <div className="flex flex-col items-start leading-none gap-1 pr-2">
            <span className="text-[10px] font-black uppercase opacity-60">View Basket</span>
            <span className="text-lg font-black">{formatRupiah(total)}</span>
          </div>
          <ArrowRight className="h-4 w-4 opacity-40 ml-2" />
        </Button>
      </div>
    </div >
  );
}

// Extraction for Reusability
function CartList({ cart, removeFromCart, updateQuantity }: { cart: CartItem[], removeFromCart: (id: number) => void, updateQuantity: (id: number, delta: number) => void }) {
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 px-10 text-center">
        <div>
          <div className="h-24 w-24 rounded-3xl bg-muted/30 border-2 border-dashed border-border flex items-center justify-center mb-6">
            <ShoppingCart className="h-10 w-10 text-secondary opacity-30" />
          </div>
        </div>
        <h3 className="text-lg font-black text-primary text-center">Your basket is empty</h3>
        <p className="text-sm text-secondary mt-2 text-center">Select products to start building an order.</p>
      </div>
    );
  }
  return (
    <div className="divide-y divide-border/50">
      {cart.map((item) => (
        <div key={item.id} className="p-3 md:p-5 flex gap-3 md:gap-4 bg-muted/5 hover:bg-muted/10 transition-colors">
          <div className="h-14 w-14 md:h-16 md:w-16 rounded-lg md:rounded-xl overflow-hidden bg-white border border-border shrink-0 relative">
            <Image src={item.thumbnail} alt={item.title} fill className="object-cover p-1" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex justify-between items-start">
              <h4 className="font-bold text-primary truncate pr-2 text-sm md:text-base">{item.title}</h4>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 md:h-8 md:w-8 text-secondary hover:text-red-500 hover:bg-red-50"
                onClick={() => removeFromCart(item.id)}
              >
                <Trash2 className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </Button>
            </div>
            <p className="text-[10px] md:text-xs font-black text-secondary">{formatRupiah(item.price)}</p>
            <div className="flex items-center justify-between mt-2 md:mt-3">
              <div className="flex items-center bg-card border border-border rounded-lg p-0.5 shadow-sm">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 md:h-7 md:w-7 rounded-md"
                  onClick={() => updateQuantity(item.id, -1)}
                >
                  <Minus className="h-2.5 w-2.5 md:h-3 md:w-3" />
                </Button>
                <span className="w-6 md:w-8 text-center text-[10px] md:text-xs font-black">{item.quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 md:h-7 md:w-7 rounded-md"
                  onClick={() => updateQuantity(item.id, 1)}
                >
                  <Plus className="h-2.5 w-2.5 md:h-3 md:w-3" />
                </Button>
              </div>
              <span className="font-black text-primary text-xs md:text-sm">{formatRupiah(item.price * item.quantity)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CartSummary({ subtotal, tax, total }: { subtotal: number, tax: number, total: number }) {
  return (
    <div className="w-full space-y-3">
      <div className="flex justify-between text-sm font-bold text-secondary">
        <span>Subtotal</span>
        <span>{formatRupiah(subtotal)}</span>
      </div>
      <div className="flex justify-between text-sm font-bold text-secondary">
        <span>Tax (PPN 11%)</span>
        <span>{formatRupiah(tax)}</span>
      </div>
      <div className="h-px bg-border/50 my-2"></div>
      <div className="flex justify-between text-xl font-black text-primary">
        <span>Total</span>
        <span className="text-accent">{formatRupiah(total)}</span>
      </div>
    </div>
  );
}


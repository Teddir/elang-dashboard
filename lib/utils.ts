import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number | undefined | null) {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "Rp 0";
  }
  // Convert from USD approximation (x 16000) for better demo feel
  const idrAmount = amount * 16000;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(idrAmount);
}

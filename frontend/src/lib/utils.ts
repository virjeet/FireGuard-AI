import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-US").format(num);
}

export function getRiskLevel(score: number): {
  level: "LOW" | "MODERATE" | "HIGH" | "VERY HIGH" | "EXTREME";
  color: string;
  bg: string;
  border: string;
} {
  if (score >= 85) {
    return {
      level: "EXTREME",
      color: "text-red-500",
      bg: "bg-red-500/10",
      border: "border-red-500/40",
    };
  }
  if (score >= 70) {
    return {
      level: "VERY HIGH",
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      border: "border-orange-500/40",
    };
  }
  if (score >= 50) {
    return {
      level: "HIGH",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/40",
    };
  }
  if (score >= 30) {
    return {
      level: "MODERATE",
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      border: "border-yellow-400/40",
    };
  }
  return {
    level: "LOW",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/40",
  };
}

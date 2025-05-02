import React from "react";
import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingsProps {
  rating: number;
  variant?: "yellow" | "primary" | "gray";
  totalStars?: number;
  showValue?: boolean;
  size?: number;
  className?: string;
}

const variantClasses = {
  yellow: "text-yellow-500",
  primary: "text-primary",
  gray: "text-gray-400"
};

export function Ratings({
  rating,
  variant = "yellow",
  totalStars = 5,
  showValue = false,
  size = 16,
  className
}: RatingsProps) {
  // Normalize rating to ensure it's within bounds
  const normalizedRating = Math.min(Math.max(0, rating), totalStars);
  
  // Generate stars array
  const stars = [];
  
  for (let i = 1; i <= totalStars; i++) {
    if (i <= Math.floor(normalizedRating)) {
      // Full star
      stars.push(
        <Star 
          key={i} 
          size={size} 
          className={variantClasses[variant]} 
          fill="currentColor" 
        />
      );
    } else if (i - 0.5 <= normalizedRating) {
      // Half star
      stars.push(
        <StarHalf 
          key={i} 
          size={size} 
          className={variantClasses[variant]} 
          fill="currentColor" 
        />
      );
    } else {
      // Empty star
      stars.push(
        <Star 
          key={i} 
          size={size} 
          className={cn("text-gray-300", variant === "gray" && "text-gray-200")} 
        />
      );
    }
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex">{stars}</div>
      {showValue && (
        <span className="ml-1 text-sm text-muted-foreground">
          {normalizedRating.toFixed(1)}
        </span>
      )}
    </div>
  );
} 
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-slate-100 text-slate-900",
        outline: "text-slate-100 border-slate-600",
        critical: "border-red-500/40 bg-red-500/20 text-red-300",
        high: "border-amber-500/40 bg-amber-500/20 text-amber-300",
        medium: "border-yellow-500/30 bg-yellow-500/20 text-yellow-200",
        low: "border-slate-500/30 bg-slate-500/20 text-slate-300",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

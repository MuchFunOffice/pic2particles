"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type GlassVariant = "card" | "panel" | "surface" | "interactive";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: GlassVariant;
  /** Hover spring animation */
  interactive?: boolean;
}

const variantClass: Record<GlassVariant, string> = {
  card: "glass-card",
  panel: "glass-panel",
  surface: "glass-surface",
  interactive: "glass-interactive",
};

export function GlassCard({
  children,
  className,
  variant = "card",
  interactive: hoverEffect,
}: GlassCardProps) {
  const classes = cn(variantClass[variant], "relative", className);

  if (hoverEffect) {
    return (
      <motion.div
        className={classes}
        whileHover={{ scale: 1.01 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={classes}>{children}</div>;
}

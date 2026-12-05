"use client";

import React from "react";
import { motion } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  tone?: "white" | "sage" | "ivory";
  hoverLift?: boolean;
  padding?: "sm" | "md" | "lg";
}

const toneClasses = {
  white: "bg-surface border border-border-subtle",
  sage: "bg-sage/65 border border-border-subtle",
  ivory: "bg-ivory border border-border-subtle",
};

const paddingClasses = {
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({
  children,
  className = "",
  tone = "white",
  hoverLift = false,
  padding = "md",
}: CardProps) {
  if (hoverLift) {
    return (
      <motion.div
        whileHover={{ y: -2.5 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className={`rounded-[14px] shadow-[0_1px_3px_rgba(36,40,32,0.05)] transition-shadow hover:shadow-[0_6px_18px_rgba(36,40,32,0.07)] ${toneClasses[tone]} ${paddingClasses[padding]} ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`rounded-[14px] shadow-[0_1px_3px_rgba(36,40,32,0.05)] ${toneClasses[tone]} ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

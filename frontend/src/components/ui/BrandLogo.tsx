"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  animateEntrance?: boolean;
  size?: "sm" | "md";
  showTagline?: boolean;
}

export function BrandLogo({
  href = "/",
  animateEntrance = false,
  size = "md",
  showTagline = false,
}: BrandLogoProps) {
  const iconDim = size === "sm" ? 28 : 34;

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <motion.path
          d="M18 4L29 8.5V16.8C29 23.4 24.3 29.2 18 31.2C11.7 29.2 7 23.4 7 16.8V8.5L18 4Z"
          stroke="#344B3C"
          strokeWidth="2"
          strokeLinejoin="round"
          initial={animateEntrance ? { pathLength: 0, opacity: 0.4 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
        <motion.path
          d="M13.5 18L16.6 21.1L22.8 14.9"
          stroke="#242820"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={animateEntrance ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.35, delay: animateEntrance ? 0.45 : 0, ease: "easeOut" }}
        />
      </svg>
      <motion.span
        className="flex flex-col"
        initial={animateEntrance ? { opacity: 0, x: -4 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, delay: animateEntrance ? 0.5 : 0, ease: "easeOut" }}
      >
        <span
          className={`font-semibold tracking-[0.14em] text-charcoal leading-none ${
            size === "sm" ? "text-sm" : "text-base"
          }`}
          style={{ fontFamily: "var(--font-heading)" }}
        >
          NIRVIGHNA
        </span>
        {showTagline && (
          <span className="text-[10px] tracking-[0.08em] uppercase text-olive mt-1">
            Fraud Investigation
          </span>
        )}
      </motion.span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus-visible:rounded-md">
      {content}
    </Link>
  );
}

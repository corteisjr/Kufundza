"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { soundManager } from "@/lib/sounds";

type Variant = "primary" | "success" | "info" | "sun" | "ghost";

type BaseProps = {
  variant?: Variant;
  size?: "md" | "lg" | "xl";
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  silent?: boolean;
};

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-sol text-white border-sol-600 shadow-chunk-sol hover:bg-sol-300",
  success:
    "bg-baoba text-white border-baoba-600 shadow-chunk-baoba hover:bg-baoba-300",
  info: "bg-rio text-white border-rio-400 shadow-chunk-rio hover:bg-rio-200/90 hover:text-white",
  sun: "bg-milho text-terra border-milho-400 shadow-chunk-milho hover:bg-milho-200",
  ghost:
    "bg-white text-terra border-terra/15 shadow-chunk hover:bg-creme-dark",
};

const sizeClasses = {
  md: "h-14 px-7 text-lg",
  lg: "h-[68px] px-9 text-xl",
  xl: "h-[88px] px-12 text-2xl md:text-3xl",
};

function buttonClasses(variant: Variant, size: keyof typeof sizeClasses, className?: string) {
  return cn(
    "tap-pop inline-flex items-center justify-center gap-3 rounded-chubby border-[3px] font-display font-semibold tracking-wide select-none focus-visible:outline-dashed",
    "active:translate-y-1 active:shadow-press transition-[transform,box-shadow,background-color] duration-150",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

type ButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps>;

export function BigButton({
  variant = "primary",
  size = "lg",
  iconLeft,
  iconRight,
  className,
  children,
  silent,
  onClick,
  ...rest
}: ButtonProps) {
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (ev) => {
    if (!silent) soundManager.play("click");
    onClick?.(ev);
  };

  return (
    <motion.button
      whileHover={{ y: -3, rotate: -0.4 }}
      whileTap={{ y: 4, rotate: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      className={buttonClasses(variant, size, className)}
      onClick={handleClick}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {iconLeft ? <span className="text-2xl leading-none">{iconLeft}</span> : null}
      <span className="leading-none">{children}</span>
      {iconRight ? <span className="text-2xl leading-none">{iconRight}</span> : null}
    </motion.button>
  );
}

type LinkProps = BaseProps & {
  href: string;
  prefetch?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export function BigLink({
  variant = "primary",
  size = "lg",
  iconLeft,
  iconRight,
  className,
  children,
  href,
  prefetch,
  silent,
  onClick,
}: LinkProps) {
  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (ev) => {
    if (!silent) soundManager.play("click");
    onClick?.(ev);
  };

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={buttonClasses(variant, size, className)}
      onClick={handleClick}
    >
      {iconLeft ? <span className="text-2xl leading-none">{iconLeft}</span> : null}
      <span className="leading-none">{children}</span>
      {iconRight ? <span className="text-2xl leading-none">{iconRight}</span> : null}
    </Link>
  );
}

"use client";

import React, { useState, useCallback, useMemo } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export const CARD_3D_THEMES = {
  primary: "from-slate-700 via-slate-800 to-slate-900",
  secondary: "from-blue-600 via-blue-700 to-blue-900",
  accent: "from-purple-600 via-purple-700 to-purple-800",
  success: "from-emerald-600 via-emerald-700 to-emerald-900",
  warning: "from-amber-500 via-orange-600 to-orange-800",
  danger: "from-orange-500 via-red-600 to-red-800",
  info: "from-cyan-600 via-cyan-700 to-cyan-800",
  neutral: "from-gray-600 via-gray-700 to-gray-800",
  navy: "from-[#0B1538] via-[#132a6e] to-[#1e40af]",
  orange: "from-[#FF6B35] via-[#EA580C] to-[#C2410C]",
} as const;

export type ThemeType = keyof typeof CARD_3D_THEMES;

interface MousePos {
  readonly x: number;
  readonly y: number;
}

export interface Card3DProps
  extends Omit<HTMLMotionProps<"div">, "title" | "onClick"> {
  title: string;
  description: string;
  image?: string;
  icon?: React.ReactNode;
  badge?: string;
  actionLabel?: string;
  theme?: ThemeType;
  gradient?: string;
  onClick?: () => void;
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "default" | "minimal" | "premium";
  disabled?: boolean;
  loading?: boolean;
}

export interface CardData {
  id: string;
  title: string;
  description: string;
  image?: string;
  icon?: React.ReactNode;
  badge?: string;
  actionLabel?: string;
  theme?: ThemeType;
  gradient?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface Card3DListProps {
  cards: CardData[];
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  gap?: "sm" | "md" | "lg" | "xl";
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "default" | "minimal" | "premium";
  animated?: boolean;
  staggerDelay?: number;
  showBackgroundDecor?: boolean;
}

const SIZES = {
  xs: "min-h-[210px] h-full",
  sm: "h-64",
  md: "h-80",
  lg: "h-96",
} as const;

const VARIANTS = {
  default: "shadow-lg hover:shadow-2xl",
  minimal: "shadow-md hover:shadow-lg border border-white/10",
  premium: "shadow-xl hover:shadow-2xl ring-1 ring-white/20",
} as const;

const GRIDS = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
} as const;

const GAPS = {
  sm: "gap-4",
  md: "gap-5",
  lg: "gap-8",
  xl: "gap-10",
} as const;

const containerVariants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.12,
      duration: 0.45,
      ease: [0.23, 1, 0.32, 1] as const,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28, rotateX: -12, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 110,
      damping: 14,
      mass: 0.7,
    },
  },
};

export const Card3D = React.forwardRef<HTMLDivElement, Card3DProps>(
  (
    {
      title,
      description,
      image,
      icon,
      badge,
      actionLabel = "Explorar",
      theme = "primary",
      gradient,
      onClick,
      className,
      size = "md",
      variant = "default",
      disabled = false,
      loading = false,
      ...props
    },
    ref
  ) => {
    const [mousePos, setMousePos] = useState<MousePos>({ x: 0, y: 0 });
    const [hovered, setHovered] = useState(false);

    const finalGradient = useMemo(
      () => gradient || CARD_3D_THEMES[theme],
      [gradient, theme]
    );
    const patternId = useMemo(
      () =>
        `pattern-${theme}-${title
          .replace(/[^a-zA-Z0-9]+/g, "-")
          .toLowerCase()}`,
      [theme, title]
    );

    const handleMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMousePos({
          x: (x / rect.width - 0.5) * 20,
          y: (y / rect.height - 0.5) * -20,
        });
      },
      [disabled]
    );

    const handleEnter = useCallback(() => {
      if (disabled) return;
      setHovered(true);
    }, [disabled]);

    const handleLeave = useCallback(() => {
      if (disabled) return;
      setHovered(false);
      setMousePos({ x: 0, y: 0 });
    }, [disabled]);

    const handleClick = useCallback(() => {
      if (disabled || loading || !onClick) return;
      onClick();
    }, [disabled, loading, onClick]);

    return (
      <div className="relative h-full" style={{ perspective: "1200px" }}>
        {/* Halo glow behind card */}
        {!disabled && (
          <motion.div
            className={cn(
              "absolute -inset-1 rounded-2xl pointer-events-none bg-gradient-to-br blur-lg",
              finalGradient
            )}
            animate={{ opacity: hovered ? 0.4 : 0 }}
            transition={{ duration: 0.35 }}
            aria-hidden="true"
          />
        )}

        <motion.div
          ref={ref}
          className={cn(
            "group relative w-full overflow-hidden rounded-2xl transform-gpu transition-shadow duration-500 ease-out",
            SIZES[size],
            VARIANTS[variant],
            onClick && !disabled && !loading && "cursor-pointer",
            disabled && "opacity-50 cursor-not-allowed",
            loading && "pointer-events-none",
            className
          )}
          onMouseMove={handleMove}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          animate={{
            rotateX: disabled ? 0 : mousePos.y,
            rotateY: disabled ? 0 : mousePos.x,
            z: disabled ? 0 : hovered ? 24 : 0,
          }}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 32,
            mass: 0.8,
          }}
          whileTap={
            disabled || !onClick
              ? {}
              : {
                  scale: 0.98,
                  rotateX: mousePos.y + 3,
                  rotateY: mousePos.x + 3,
                }
          }
          onClick={handleClick}
          style={{ transformStyle: "preserve-3d" }}
          role={onClick ? "button" : "article"}
          tabIndex={onClick && !disabled ? 0 : -1}
          onKeyDown={
            onClick && !disabled
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick();
                  }
                }
              : undefined
          }
          {...props}
        >
          {/* Background gradient / image layer */}
          <motion.div
            className={cn(
              "absolute inset-0 rounded-2xl",
              image ? "" : `bg-gradient-to-br ${finalGradient}`
            )}
            animate={{ scale: hovered ? 1.03 : 1 }}
            transition={{ duration: 0.4 }}
            style={{ transform: "translateZ(-10px)" }}
          >
            {image && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={image}
                alt={title}
                className="h-full w-full object-cover transition-transform duration-500"
                loading="lazy"
              />
            )}
          </motion.div>

          {/* Geometric SVG patterns */}
          <div
            className="absolute inset-0 overflow-hidden rounded-2xl opacity-25 pointer-events-none"
            aria-hidden="true"
          >
            <svg
              className="absolute -top-4 -right-4 w-32 h-32 text-white/40"
              viewBox="0 0 100 100"
            >
              <defs>
                <pattern
                  id={patternId}
                  x="0"
                  y="0"
                  width="18"
                  height="18"
                  patternUnits="userSpaceOnUse"
                >
                  <circle
                    cx="9"
                    cy="9"
                    r="1.2"
                    fill="currentColor"
                    opacity="0.45"
                  />
                </pattern>
              </defs>
              <rect width="100" height="100" fill={`url(#${patternId})`} />
            </svg>

            <motion.div
              className="absolute -bottom-5 -left-5 w-24 h-24 opacity-35"
              animate={{ rotate: hovered ? 180 : 0 }}
              transition={{ duration: 0.8 }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full text-white/50">
                <rect
                  x="18"
                  y="18"
                  width="64"
                  height="64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  rx="10"
                />
                <rect
                  x="34"
                  y="34"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.7"
                  rx="5"
                />
              </svg>
            </motion.div>
          </div>

          {/* Subtle contrast vignette */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background:
                "linear-gradient(135deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.18) 55%, rgba(0,0,0,0.12) 100%)",
              transform: "translateZ(5px)",
            }}
            animate={{ opacity: hovered ? 0.45 : 0.68 }}
            transition={{ duration: 0.3 }}
          />

          {/* Dynamic hover light sheen */}
          <motion.div
            className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
            style={{ transform: "translateZ(15px)" }}
          >
            <motion.div
              className="absolute -inset-full"
              animate={{
                background: hovered
                  ? `linear-gradient(${mousePos.x + 135}deg, transparent 40%, rgba(255,255,255,0.24) 50%, transparent 60%)`
                  : "transparent",
              }}
              transition={{ duration: 0.25 }}
            />
          </motion.div>

          {/* Foreground 3D content */}
          <motion.div
            className="relative z-20 flex h-full flex-col justify-between gap-4 p-5 sm:p-6 text-white"
            style={{ transform: "translateZ(20px)" }}
          >
            <div className="flex justify-between items-start gap-2">
              {icon && (
                <motion.div
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg text-white"
                  whileHover={{ scale: 1.08 }}
                  animate={{
                    rotateZ: hovered ? 6 : 0,
                    y: hovered ? -2 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                >
                  {icon}
                </motion.div>
              )}

              <div className="flex items-center gap-2">
                {badge && (
                  <span className="rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/95">
                    {badge}
                  </span>
                )}
                <motion.div
                  className="relative flex items-center justify-center"
                  animate={{ scale: hovered ? 1.2 : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-white/40 backdrop-blur-sm" />
                  {!disabled && (
                    <motion.div
                      className="absolute inset-0 h-2.5 w-2.5 rounded-full bg-white/80"
                      animate={{
                        scale: hovered ? [1, 1.5, 1] : 1,
                        opacity: hovered ? [0.8, 0.25, 0.8] : 0.75,
                      }}
                      transition={{
                        duration: 1.4,
                        repeat: hovered ? Infinity : 0,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                </motion.div>
              </div>
            </div>

            <motion.div
              className="space-y-2"
              animate={{ y: hovered ? -3 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.h3
                className="text-[17px] sm:text-lg font-extrabold tracking-tight leading-snug text-white drop-shadow-md m-0"
                animate={{ scale: hovered ? 1.015 : 1 }}
                transition={{ duration: 0.3 }}
              >
                {title}
              </motion.h3>

              <motion.p
                className="text-[13px] text-white/85 leading-relaxed drop-shadow-sm m-0"
                animate={{ opacity: hovered ? 1 : 0.88 }}
                transition={{ duration: 0.3 }}
              >
                {description}
              </motion.p>

              {onClick && !disabled && (
                <motion.div
                  className="flex items-center space-x-2 pt-1"
                  animate={{
                    x: hovered ? 0 : -6,
                    opacity: hovered ? 1 : 0,
                  }}
                  transition={{ duration: 0.25, delay: 0.05 }}
                >
                  <div className="h-0.5 w-4 bg-white/80 rounded-full" />
                  <div className="text-xs font-semibold text-white/95">
                    {loading ? "Cargando..." : actionLabel}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>

          {/* Glossy rim highlight */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 30%, transparent 72%, rgba(255,255,255,0.12) 100%)",
              transform: "translateZ(25px)",
            }}
            animate={{ opacity: hovered ? 1 : 0.7 }}
            transition={{ duration: 0.3 }}
          />

          {/* Loading overlay */}
          {loading && (
            <motion.div
              className="absolute inset-0 bg-black/25 backdrop-blur-sm rounded-2xl flex items-center justify-center z-30"
              style={{ transform: "translateZ(30px)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }
);

Card3D.displayName = "Card3D";

export const Card3DList: React.FC<Card3DListProps> = ({
  cards,
  className,
  columns = 4,
  gap = "md",
  size = "xs",
  variant = "premium",
  animated = true,
  staggerDelay = 0.08,
  showBackgroundDecor = false,
}) => {
  const gridClass = useMemo(() => GRIDS[columns], [columns]);
  const gapClass = useMemo(() => GAPS[gap], [gap]);

  const customVariants = useMemo(
    () => ({
      ...containerVariants,
      visible: {
        ...containerVariants.visible,
        transition: {
          ...containerVariants.visible.transition,
          staggerChildren: staggerDelay,
        },
      },
    }),
    [staggerDelay]
  );

  return (
    <div className="relative">
      {showBackgroundDecor && (
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          aria-hidden="true"
        >
          <div className="absolute inset-0 opacity-[0.02]">
            <svg
              width="100%"
              height="100%"
              className="text-slate-900 dark:text-white"
            >
              <defs>
                <pattern
                  id="card3d-grid"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.5"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#card3d-grid)" />
            </svg>
          </div>
        </div>
      )}

      <motion.div
        className={cn(
          "relative grid w-full items-stretch",
          gridClass,
          gapClass,
          className
        )}
        variants={animated ? customVariants : undefined}
        initial={animated ? "hidden" : undefined}
        whileInView={animated ? "visible" : undefined}
        viewport={animated ? { once: true, amount: 0.15 } : undefined}
        style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
      >
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            variants={animated ? itemVariants : undefined}
            custom={index}
            className="h-full"
            style={{ transformStyle: "preserve-3d" }}
          >
            <Card3D
              title={card.title}
              description={card.description}
              image={card.image}
              icon={card.icon}
              badge={card.badge}
              actionLabel={card.actionLabel}
              theme={card.theme}
              gradient={card.gradient}
              onClick={card.onClick}
              size={size}
              variant={variant}
              disabled={card.disabled}
              loading={card.loading}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Card3D;

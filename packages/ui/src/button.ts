import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn";

const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-[background-color,border-color,color,box-shadow,translate] duration-300 ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-navy text-white hover:bg-navy-deep hover:shadow-raised",
        outline: "border border-line-strong bg-white text-ink hover:border-navy hover:bg-ice-soft",
        inverse: "border border-white/70 text-white hover:bg-white/10",
        light: "bg-white text-ink hover:bg-ice",
        ghost: "text-ink hover:bg-ice-soft",
        link: "text-blue underline-offset-4 hover:underline",
      },
      size: {
        sm: "min-h-9 px-3 text-sm",
        md: "min-h-11 px-5 text-sm",
        lg: "min-h-12 px-8 text-base",
        icon: "size-11",
        inline: "min-h-6 text-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** Class names for buttons and button-styled links. */
export const buttonClass = ({ className, ...props }: VariantProps<typeof variants> & { className?: string } = {}) =>
  cn(variants(props), className);

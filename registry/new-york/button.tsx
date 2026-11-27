import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "group/button relative isolate inline-flex shrink-0 items-center justify-center",
    "cursor-pointer whitespace-nowrap select-none bg-clip-padding font-medium outline-none",
    "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit]",
    "before:border before:border-transparent",
    "before:transition-[scale,background-color,border-color,box-shadow] before:duration-150 before:ease-out",
    "after:pointer-events-none after:absolute after:inset-px after:-z-10 after:rounded-[inherit] after:border after:border-transparent",
    "transition-[box-shadow] focus-visible:ring-3 focus-visible:ring-ring/50",
    "active:not-aria-[haspopup]:not-data-[variant=push]:before:scale-[0.99]",
    "data-pressed:not-data-[variant=push]:before:scale-[0.99]",
    "motion-reduce:before:transition-none motion-reduce:active:before:scale-100 motion-reduce:data-pressed:before:scale-100",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "[&_svg:not([class*='size-'])]:size-3.5",
    "in-data-[slot=button-group]:rounded-lg",
  ],
  {
    defaultVariants: {
      shape: "default",
      size: "default",
      variant: "default",
    },
    variants: {
      shape: {
        default: "",
        pill: "rounded-full px-3.5 has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
      },
      size: {
        default:
          "h-8 gap-1 rounded-lg px-3 text-[0.8rem] has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
        icon: "size-8 rounded-lg",
        "icon-lg": "size-10 rounded-lg [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-7 rounded-lg",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        lg: "h-10 gap-1.5 rounded-lg px-4 text-sm has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3 [&_svg:not([class*='size-'])]:size-4",
        md: "h-8 gap-1.5 rounded-lg px-2.5 text-sm has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [&_svg:not([class*='size-'])]:size-4",
        sm: "h-7 gap-1 rounded-lg px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        xl: "h-16 gap-3 rounded-2xl px-7 text-2xl shadow-[0_3px_5px_rgb(21_62_156_/_0.35)] has-data-[icon=inline-end]:pe-5 has-data-[icon=inline-start]:ps-5 [&_svg:not([class*='size-'])]:size-7",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3",
      },
      variant: {
        default:
          "text-white before:border-[#1748b9] before:bg-linear-to-b before:from-[#5d8df4] before:to-[#245fdc] after:border-white/35 hover:before:from-[#6c99f7] hover:before:to-[#316be5]",
        destructive:
          "text-white before:bg-destructive hover:before:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        ghost:
          "text-foreground hover:text-accent-foreground hover:before:bg-accent dark:hover:before:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline before:hidden",
        outline:
          "text-foreground before:border-border before:bg-background hover:before:bg-accent hover:text-accent-foreground dark:before:bg-input/30 dark:hover:before:bg-input/50",
        secondary:
          "text-secondary-foreground before:bg-secondary hover:before:bg-secondary/80",
      },
    },
  }
);

export interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = "default",
    size = "default",
    shape = "default",
    asChild = false,
    type,
    ...props
  },
  ref
) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      ref={ref}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ shape, size, variant }), className)}
      {...props}
    />
  );
});

export { Button, buttonVariants };

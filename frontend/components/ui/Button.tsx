import * as React from "react";
import { cn } from "@/lib/cn";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "inverted";
  size?: "sm" | "md" | "lg";
  pill?: boolean;
  asChild?: boolean;
}

const variantStyles = {
  primary:
    "bg-accent text-accent-foreground shadow-md hover:bg-accent-muted focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
  secondary:
    "border border-white/10 bg-white/5 text-neutral-100 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
  ghost:
    "text-neutral-300 hover:bg-white/5 hover:text-neutral-100 focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
  inverted:
    "bg-white text-neutral-900 shadow-md hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
};

const sizeStyles = {
  sm: "h-8 px-3 text-sm rounded-sm",
  md: "h-10 px-4 text-sm rounded-md",
  lg: "h-12 px-6 text-base rounded-lg",
};

const buttonClasses =
  "inline-flex items-center justify-center font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      type = "button",
      pill,
      asChild,
      ...props
    },
    ref
  ) => {
    const combinedClassName = cn(
      buttonClasses,
      variantStyles[variant],
      sizeStyles[size],
      pill && "rounded-full",
      className
    );

    if (asChild) {
      const child = React.Children.only(props.children) as React.ReactElement & {
        ref?: React.Ref<unknown>;
      };
      return React.cloneElement(child, {
        ...child.props,
        className: cn(combinedClassName, child.props?.className),
        ref: child.ref ?? ref,
      });
    }

    return (
      <button
        type={type}
        ref={ref}
        className={combinedClassName}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

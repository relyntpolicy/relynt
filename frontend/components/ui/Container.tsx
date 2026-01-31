import { cn } from "@/lib/cn";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max width: default (prose-friendly), narrow, wide, full */
  size?: "narrow" | "default" | "wide" | "full";
  as?: "div" | "section" | "article";
}

export function Container({
  size = "default",
  as: Component = "div",
  className,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "narrow" && "max-w-2xl",
        size === "default" && "max-w-5xl",
        size === "wide" && "max-w-7xl",
        size === "full" && "max-w-full",
        className
      )}
      {...props}
    />
  );
}

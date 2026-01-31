import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Prose container for blog/article content. Typography and spacing tuned for readability.
 */
export interface ProseProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: "div" | "article" | "section";
}

export function Prose({
  as: Component = "div",
  className,
  ...props
}: ProseProps) {
  return (
    <Component
      className={cn(
        "prose prose-invert max-w-none",
        "prose-p:text-neutral-300 prose-p:leading-7",
        "prose-headings:text-neutral-100 prose-headings:font-semibold",
        "prose-a:text-accent prose-a:no-underline hover:prose-a:underline",
        "prose-strong:text-neutral-100",
        "prose-code:rounded prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:before:content-none prose-code:after:content-none",
        "prose-pre:border prose-pre:border-white/10 prose-pre:bg-neutral-900/50",
        className
      )}
      {...props}
    />
  );
}

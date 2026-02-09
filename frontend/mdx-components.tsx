import type { MDXComponents } from "mdx/types";
import { cn } from "@/lib/cn";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children, ...props }) => (
      <h1
        className="scroll-mt-24 text-3xl font-bold tracking-tight text-neutral-100 mt-2 mb-6"
        {...props}
      >
        {children}
      </h1>
    ),
    h2: ({ children, ...props }) => (
      <h2
        className="scroll-mt-24 text-xl font-semibold tracking-tight text-neutral-100 mt-10 mb-4 pb-2 border-b border-white/[0.06]"
        {...props}
      >
        {children}
      </h2>
    ),
    h3: ({ children, ...props }) => (
      <h3
        className="scroll-mt-24 text-lg font-semibold text-neutral-100 mt-8 mb-3"
        {...props}
      >
        {children}
      </h3>
    ),
    p: ({ children, ...props }) => (
      <p className="text-neutral-300 leading-7 mb-4" {...props}>
        {children}
      </p>
    ),
    a: ({ children, href, ...props }) => (
      <a
        href={href}
        className="text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors"
        {...props}
      >
        {children}
      </a>
    ),
    code: ({ children, className: codeClassName, ...props }) => {
      // If inside a <pre> (has a language class), let rehype-pretty-code handle it
      if (codeClassName) {
        return (
          <code className={codeClassName} {...props}>
            {children}
          </code>
        );
      }
      // Inline code
      return (
        <code
          className="text-[13px] font-mono rounded bg-white/10 px-1.5 py-0.5 text-neutral-200"
          {...props}
        >
          {children}
        </code>
      );
    },
    pre: ({ children, ...props }) => (
      <pre
        className={cn(
          "overflow-x-auto rounded-lg border border-white/10 bg-neutral-900/50 p-4 text-sm mb-4",
          "[&>code]:bg-transparent [&>code]:p-0"
        )}
        {...props}
      >
        {children}
      </pre>
    ),
    ul: ({ children, ...props }) => (
      <ul className="list-disc pl-6 space-y-2 text-neutral-300 mb-4" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }) => (
      <ol
        className="list-decimal pl-6 space-y-2 text-neutral-300 mb-4"
        {...props}
      >
        {children}
      </ol>
    ),
    li: ({ children, ...props }) => (
      <li className="leading-7" {...props}>
        {children}
      </li>
    ),
    blockquote: ({ children, ...props }) => (
      <blockquote
        className="border-l-2 border-blue-500/40 pl-4 italic text-neutral-400 mb-4"
        {...props}
      >
        {children}
      </blockquote>
    ),
    table: ({ children, ...props }) => (
      <div className="overflow-x-auto mb-4">
        <table
          className="w-full text-sm border-collapse"
          {...props}
        >
          {children}
        </table>
      </div>
    ),
    th: ({ children, ...props }) => (
      <th
        className="text-left text-neutral-200 font-semibold px-3 py-2 border-b border-white/10 bg-white/[0.03]"
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }) => (
      <td
        className="px-3 py-2 text-neutral-300 border-b border-white/[0.06]"
        {...props}
      >
        {children}
      </td>
    ),
    hr: (props) => <hr className="border-white/[0.06] my-8" {...props} />,
    strong: ({ children, ...props }) => (
      <strong className="text-neutral-100 font-semibold" {...props}>
        {children}
      </strong>
    ),
    ...components,
  };
}

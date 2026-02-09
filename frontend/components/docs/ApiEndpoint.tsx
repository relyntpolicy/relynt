import { cn } from "@/lib/cn";

const methodColors: Record<string, string> = {
  GET: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  POST: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  PUT: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  PATCH: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  DELETE: "bg-red-500/15 text-red-400 border-red-500/30",
};

export function ApiEndpoint({
  method,
  path,
}: {
  method: string;
  path: string;
}) {
  const color = methodColors[method.toUpperCase()] ?? methodColors.GET;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 mb-6 font-mono text-sm">
      <span
        className={cn(
          "inline-flex items-center rounded px-2 py-0.5 text-xs font-bold uppercase border",
          color
        )}
      >
        {method}
      </span>
      <span className="text-neutral-200">{path}</span>
    </div>
  );
}

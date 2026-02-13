const methodColors: Record<string, { bg: string; text: string; border: string }> = {
  GET: {
    bg: "bg-orange-50 dark:bg-orange-950/30",
    text: "text-orange-700 dark:text-orange-400",
    border: "border-orange-200 dark:border-orange-800",
  },
  POST: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-200 dark:border-blue-800",
  },
  PUT: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-200 dark:border-amber-800",
  },
  PATCH: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-200 dark:border-amber-800",
  },
  DELETE: {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-200 dark:border-red-800",
  },
};

export function ApiEndpoint({ method, path }: { method: string; path: string }) {
  const colors = methodColors[method] ?? methodColors.GET;
  return (
    <div
      className={`flex items-center gap-3 rounded-lg border px-4 py-3 font-mono text-sm ${colors.bg} ${colors.border}`}
    >
      <span className={`font-bold ${colors.text}`}>{method}</span>
      <span className="text-gray-800 dark:text-gray-200">{path}</span>
    </div>
  );
}

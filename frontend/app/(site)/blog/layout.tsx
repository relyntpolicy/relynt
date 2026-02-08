/**
 * Blog layout: one full-viewport cream background. Covers the site layout’s
 * dark background so only the cream shows, including behind the header.
 */
export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="fixed inset-0 z-0 bg-neutral-950" aria-hidden />
      <div
        className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,var(--color-neutral-800),transparent)]"
        aria-hidden
      />
      <div className="relative z-10">{children}</div>
    </>
  );
}

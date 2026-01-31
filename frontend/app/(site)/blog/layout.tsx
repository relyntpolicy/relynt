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
      {/* Single full-page background; z-0 sits above site layout (-z-10), below navbar (z-50) */}
      <div
        className="fixed inset-0 z-0 bg-[#F8F6F1]"
        aria-hidden
      />
      <div className="relative z-10">{children}</div>
    </>
  );
}

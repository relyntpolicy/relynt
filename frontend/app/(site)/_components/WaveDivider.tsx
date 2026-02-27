"use client";

/**
 * SVG wave divider placed between sections.
 * `flip` renders it upside-down for use at the top of a section.
 */
export function WaveDivider({
  flip = false,
  color = "var(--color-background)",
  className = "",
}: {
  flip?: boolean;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`${flip ? "fx-wave-divider-top" : "fx-wave-divider"} ${className}`}
      aria-hidden
    >
      <svg
        viewBox="0 0 1200 48"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 24C200 48 400 0 600 24C800 48 1000 0 1200 24V48H0Z"
          fill={color}
        />
      </svg>
    </div>
  );
}

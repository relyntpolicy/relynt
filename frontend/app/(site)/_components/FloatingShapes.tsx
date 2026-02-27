"use client";

/**
 * Decorative floating geometric shapes scattered across the page.
 * Purely CSS-animated, no JS needed.
 */
export function FloatingShapes() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
      {/* Hexagon — top right */}
      <div className="fx-geo-shape fx-geo-a">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <polygon
            points="50,2 93,25 93,75 50,98 7,75 7,25"
            fill="none"
            stroke="oklch(0.7 0.18 170)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Triangle — mid left */}
      <div className="fx-geo-shape fx-geo-b">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <polygon
            points="50,5 95,95 5,95"
            fill="none"
            stroke="oklch(0.65 0.15 150)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Diamond — bottom right */}
      <div className="fx-geo-shape fx-geo-c">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="none"
            stroke="oklch(0.6 0.12 200)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

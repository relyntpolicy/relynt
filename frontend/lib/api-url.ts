/**
 * Base URL for the backend API. Strips trailing slash so paths like /v1/... never become //v1/...
 */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

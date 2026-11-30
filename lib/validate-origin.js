const allowedOrigins = process.env.ALLOWED_ORIGINS
  .split(",")
  .map((origin) => origin.trim());

export function isAllowedOrigin(request) {
  const origin = request.headers.get("origin");

  return origin && allowedOrigins.includes(origin);
}
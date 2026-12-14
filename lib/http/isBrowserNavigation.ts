export function isBrowserNavigation(headers: Headers): boolean {
  const dest = headers.get("sec-fetch-dest");
  if (dest === "document" || dest === "iframe") return true;
  const accept = headers.get("accept");
  return !!accept && accept.includes("text/html");
}

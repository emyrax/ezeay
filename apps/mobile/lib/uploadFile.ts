import { API_BASE } from "./api";
import { readFileAsBase64 } from "./fileAccess";

export async function uploadFile(
  fileUri: string,
  filename: string,
  mimeType: string,
  getToken: () => Promise<string | null>,
  options: { endpoint?: string } = {},
): Promise<string> {
  const token = await getToken();
  if (!token) throw new Error("Not authenticated");

  const base64 = await readFileAsBase64(fileUri);

  const res = await fetch(`${API_BASE}${options.endpoint ?? "/api/study/upload"}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ base64, filename, mimeType }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "Upload failed" }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  const data = (await res.json()) as { url?: unknown };
  if (typeof data.url !== "string" || !data.url) {
    throw new Error("Upload response missing url");
  }
  // Absolute URLs (Cloudinary) are returned as-is; legacy /uploads paths stay
  // relative so the server can sign them when they are read back.
  return data.url;
}

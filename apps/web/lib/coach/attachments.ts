const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;

export function readFileAsBase64(file: File): Promise<string> {
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return Promise.reject(
      new Error("That file is too large. Choose one under 20 MB."),
    );
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma === -1 ? result : result.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}

export const ALLOWED = ["pdf", "zip", "png", "jpg", "jpeg", "doc", "docx"];
export const MAX_FILES = 5;
export const MAX_MB = 10;

export function validateFiles(files) {
  if (files.length > MAX_FILES) return `Attach at most ${MAX_FILES} files.`;
  for (const f of files) {
    const ext = f.name.split(".").pop().toLowerCase();
    if (!ALLOWED.includes(ext)) {
      return `"${f.name}" is not allowed. Accepted: ${ALLOWED.join(", ")}.`;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      return `"${f.name}" is larger than ${MAX_MB} MB.`;
    }
  }
  return "";
}
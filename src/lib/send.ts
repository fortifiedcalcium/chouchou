import type { Size } from "./photo-rules";
import type { Suggestion } from "./team-rules";
import { during, patience } from "./waiting";

// How a contributor's browser sends things, from the tools page and from the pages themselves. Both wait for the owner.
async function post(where: string, init: RequestInit) {
  const response = await during(fetch(where, { method: "POST", ...init }));
  if (!response.ok) throw new Error(String(response.status));
}

export const sendIdea = (idea: Pick<Suggestion, "kind" | "about" | "text" | "source">) =>
  post("/api/team", { signal: patience(), headers: { "Content-Type": "application/json" }, body: JSON.stringify(idea) });

/** Only for photos the person said Chouchou may use. */
export function sendPhoto(slot: string, text: string, sizes: Record<Size, Blob>) {
  const form = new FormData();
  form.set("slot", slot);
  form.set("text", text);
  form.set("allowed", "yes");
  for (const [size, blob] of Object.entries(sizes)) form.set(size, blob, `${size}.webp`);
  return post("/api/team/photo", { body: form, signal: AbortSignal.timeout(60_000) });
}

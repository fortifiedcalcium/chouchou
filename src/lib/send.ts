import type { Suggestion } from "./team-rules";
import { during, patience } from "./waiting";

// How a contributor's browser sends things. It waits for the owner.
async function post(where: string, init: RequestInit) {
  const response = await during(fetch(where, { method: "POST", ...init }));
  if (!response.ok) throw new Error(String(response.status));
}

export const sendIdea = (idea: Pick<Suggestion, "kind" | "about" | "text" | "source">) =>
  post("/api/team", { signal: patience(), headers: { "Content-Type": "application/json" }, body: JSON.stringify(idea) });

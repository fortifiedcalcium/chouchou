import { patience } from "@/lib/waiting";

export const PROBLEM = "Something went wrong. Please try again.";

/** Reads from one of the owner's addresses, or writes to it when there is a body. */
export async function askAdmin<T>(key: string, where: string, body?: object): Promise<T> {
  const response = await fetch(`/api/admin/${where}`, { signal: patience(), headers: { "x-admin-key": key, ...(body && { "Content-Type": "application/json" }) }, ...(body && { method: "POST", body: JSON.stringify(body) }) });
  if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? PROBLEM);
  return response.json();
}

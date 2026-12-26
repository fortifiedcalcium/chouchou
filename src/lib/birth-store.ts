import { reply } from "./auth";
import { readBirth } from "./birth-rules";
import { everyone, memberId } from "./data";

// Server side of birthdays the owner accepts. Whoever calls this has checked that it is the owner.
/** Keeps a birthday for the site, or says why not. The job on GitHub takes it from here. */
export async function saveBirth(env: CloudflareEnv, about: unknown, text: unknown): Promise<Response | null> {
  const born = readBirth(text);
  if (typeof about !== "string" || !everyone.some(({ group, member }) => memberId(group, member) === about)) return reply({ error: "That could not be saved." }, 400);
  if (!born) return reply({ error: "That is not a full date. It looks like December 4, 2004. To remove a birthday, ask Claude." }, 400);
  await env.DB.prepare("INSERT INTO births (about, born) VALUES (?, ?) ON CONFLICT DO UPDATE SET born = excluded.born").bind(about, born).run();
  return null;
}

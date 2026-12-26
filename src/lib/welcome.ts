import { en as t } from "./i18n/words/en";
import type { Role } from "./team-rules";

const JOBS: Record<Role, string> = {
  contributor: "You can write group and member pages, add photos and albums, and fix facts. Save drafts as often as you like. I look at everything before it goes on the site.",
  moderator: "You can check the nicknames fans choose, and hide any that are rude or give away who someone is.",
};

/** The email for someone who was just added to the team. The site sends it, or the owner does from their own email app. */
export const welcomeEmail = (to: string, role: Role, site: string) => ({
  subject: "Welcome to the Chouchou team!",
  text: `Hi!\n\nThank you for offering to help. You are now a ${t.roles[role][0].toLowerCase()} on Chouchou!\n\n${JOBS[role]}\n\nHow to start:\n1. Open ${site}/team\n2. Sign in with this Google account (${to})\n3. Say hello in the Team chat\n\nYou help when you have time, and you can stop whenever you like.\n\nWelcome to the team!`,
});

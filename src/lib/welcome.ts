import { en as t } from "./i18n/words/en";
import type { Role } from "./team-rules";

const JOBS: Record<Role, { can: string; alt: string }> = {
  contributor: {
    can: "You can write group and member pages, add photos and albums, and fix facts. Save a draft as often as you like. I look at everything before it goes on the site, so there is no way to break anything.",
    alt: "Welcome to the team! You are now a contributor.",
  },
  moderator: {
    can: "You can check the nicknames fans choose, and hide any that are rude or give away who someone is. If you are not sure about one, ask in the team chat.",
    alt: "Welcome to the team! You are now a moderator.",
  },
};
const inHtml = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The email for someone who was just added to the team, as text and with its poster (public/email).
 * Everything is said in words too, because many email apps hide pictures at first.
 * It says why it was sent, and never asks for a sign-in with an address in it: that reads like a trick and lands in spam.
 */
export function welcomeEmail(role: Role, site: string, nickname?: string | null) {
  const { can, alt } = JOBS[role];
  const parts = [
    `Hi${nickname ? ` ${nickname}` : ""},`,
    `Thank you for offering to help with Chouchou, the fan site for girl groups and boy groups. I read your application and would love to have you on the team as a ${t.roles[role][0].toLowerCase()}.`,
    can,
    "Your tools are on the team page. Open Chouchou the way you did when you applied, and you will also find them in My account.",
    "Then say hello in the team chat, so everyone knows you are here. You help when you have time, and you can stop whenever you like.",
    "If you have a question, just reply to this email.",
  ];
  const why = "You are getting this one email because you applied to join the Chouchou team.";
  const p = (text: string, style = "") => `<p style="margin:0 0 16px;${style}">${inHtml(text)}</p>`;
  return {
    subject: `You are now a Chouchou ${t.roles[role][0].toLowerCase()}`,
    text: [...parts.slice(0, 4), `${site}/team`, ...parts.slice(4), "See you there,\nChouchou", why].join("\n\n"),
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Chouchou</title></head>
<body style="margin:0;padding:0;background:#ffe8f1;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffe8f1;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:24px;overflow:hidden;">
<tr><td><img src="${site}/email/welcome-${role}.jpg" width="600" alt="${alt}" style="display:block;width:100%;height:auto;border:0;color:#00401e;font:bold 24px Arial,sans-serif;"></td></tr>
<tr><td style="padding:16px 32px 32px;color:#00401e;font:16px/1.5 Figtree,Arial,sans-serif;">
${parts.slice(0, 4).map((x) => p(x)).join("\n")}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;"><tr><td style="background:#ff9acb;border-bottom:4px solid #c7608f;border-radius:28px;"><a href="${site}/team" style="display:inline-block;padding:14px 28px;color:#00401e;font:bold 17px Figtree,Arial,sans-serif;text-decoration:none;">Open the team page</a></td></tr></table>
${parts.slice(4).map((x) => p(x)).join("\n")}
<p style="margin:0;">See you there,<br>Chouchou</p>
</td></tr></table>
<p style="max-width:536px;margin:16px auto 0;color:#46604f;font:13px/1.5 Figtree,Arial,sans-serif;">${why}</p>
</td></tr></table></body></html>`,
  };
}

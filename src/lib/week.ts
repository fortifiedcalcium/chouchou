// Groups take turns in the order of data.ts, a week each, from Monday to Sunday.
// The week changes at midnight UTC, so everyone in the world sees the same group.
const FIRST_MONDAY = Date.UTC(2026, 11, 21);
const FIRST_GROUP = 1; // IZNA had the first turn.
const WEEK = 7 * 86_400_000;

/** Whose turn it is, as a place in the list of groups. */
export function turnAt(time: number, groupCount: number) {
  const weeks = Math.floor((time - FIRST_MONDAY) / WEEK) + FIRST_GROUP;
  return ((weeks % groupCount) + groupCount) % groupCount;
}

/**
 * Pages are built ahead of time, with the group whose turn it was that day. This runs before the site's code: if it is
 * still that group's turn, Home shows it right away. If not, its place stays empty until the right group is there.
 */
export const turnScript = `(function(){
var w=document.querySelector("[data-turn]");if(!w)return;
var t=w.getAttribute("data-turn").split("/"),n=+t[1];
if((Math.floor((Date.now()-${FIRST_MONDAY})/${WEEK})+${FIRST_GROUP})%n===+t[0])document.documentElement.setAttribute("data-turn-right","")
})();`;

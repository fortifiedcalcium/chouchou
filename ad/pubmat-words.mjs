// Kept apart from the posting so the checks can read it.
const plain = (words) => (words ?? "").replace(/\s+/g, " ").trim();

/** Whether this planned post is up already, for when a run stopped before it could tell the site. Only posts since its time count, so the same words can be used again later. */
export const isUp = (posts, { caption, due_at: due }) => posts.some((p) => plain(p.message ?? p.caption) === plain(caption) && new Date(p.created_time ?? p.timestamp).getTime() >= due * 1000 - 60_000);

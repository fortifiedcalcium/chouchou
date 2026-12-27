export const dynamic = "force-static";

// Proves to Google Search Console that the site is the owner's. Google looks again now and then, so keep it.
export const GET = () => new Response("google-site-verification: google94299f2d70986559.html", { headers: { "Content-Type": "text/html; charset=utf-8" } });

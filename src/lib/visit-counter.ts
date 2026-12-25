/**
 * Cloudflare Web Analytics: how many visits, to which pages. No cookies, and nothing after "?" in an address is logged,
 * so fan card codes stay private. Only the live site loads it, and never /admin. The token is public by design.
 */
export const visitCounterScript = `if(location.hostname==="mychouchou.pages.dev"&&!/^\\/admin/.test(location.pathname)){var c=document.createElement("script");c.type="module";c.src="https://static.cloudflareinsights.com/beacon.min.js";c.setAttribute("data-cf-beacon",'{"token":"992c740a8bda4e3aa26caa709db2e1b6"}');document.head.appendChild(c)}`;

/**
 * For about a minute after a publish, or in a tab left open since before it, a page can ask for a file of
 * the other version. That file is missing, and the page looks fine but does not respond. This gets a fresh
 * page: three tries at most in five minutes, a little further apart each time, and never while someone is writing.
 * A file can fail before this starts listening, so it also looks back once the page is read.
 *
 * An old tab can also mix old pages with new styles. So on a tap or a return to the tab, at most once a minute,
 * it asks which version is live. If that changed, the next link opens as a whole new page.
 */
export const recoverScript = `(function(){
var going,home=location.origin+"/_next/static/";
function fresh(){if(going)return;try{
var k="chouchou-fresh",now=Date.now(),past=JSON.parse(sessionStorage.getItem(k)||"[]").filter(function(x){return now-x<3e5});
if(past.length>2)return;going=true;
setTimeout(function(){going=false;
var writing=[].some.call(document.querySelectorAll("textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file])"),function(i){return i.value});
if(writing||document.querySelector(".photo-dialog[open]"))return;
sessionStorage.setItem(k,JSON.stringify(past.concat(now)));location.reload()},500+2500*past.length)
}catch(_){}}
addEventListener("error",function(e){var t=e.target,u=t&&(t.tagName==="SCRIPT"?t.src:t.tagName==="LINK"&&t.rel==="stylesheet"?t.href:"");if(u&&u.indexOf(home)===0)fresh()},true);
addEventListener("DOMContentLoaded",function(){
if(performance.getEntriesByType("resource").some(function(r){return r.responseStatus>=400&&r.name.indexOf(home)===0})||[].some.call(document.querySelectorAll("link[rel=stylesheet]"),function(l){return l.href.indexOf(home)===0&&!l.sheet}))fresh()})
var build="${process.env.SITE_BUILD}",asked=Date.now(),old=false;
function ask(){if(old||Date.now()-asked<6e4)return;asked=Date.now();
fetch("/api/version",{cache:"no-store"}).then(function(r){return r.ok?r.text():build}).then(function(t){old=t!==build}).catch(function(){})}
addEventListener("visibilitychange",function(){if(!document.hidden)ask()},true);
addEventListener("click",function(e){
var a=e.target.closest&&e.target.closest("a[href]:not([hreflang],[download])");
if(old&&a&&a.origin===location.origin&&!a.hash)e.stopPropagation();else ask()},true)
})()`;

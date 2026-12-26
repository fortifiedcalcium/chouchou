/**
 * Pages are built ahead of time, but the owner can change photos at any moment, so the list of photos comes from the server.
 * Waiting for all of the site's code before asking for it made photos late on slow connections. This small script at the
 * end of the page asks right away and shows the photos in view, or almost, behind their labels, until React puts the real ones there.
 * It must place a photo the way `spotStyle` and `sizeFor` do.
 */
export const earlyPhotosScript = `(function(){
var spots=document.querySelectorAll("[data-photo]");
if(!spots.length)return;
window.chouchouPhotos=fetch("/api/photos").then(function(r){return r.ok?r.json():{}}).catch(function(){return {}});
window.chouchouPhotos.then(function(all){
var css="",seen=window.chouchouEarly={};
spots.forEach(function(s){
var slot=s.getAttribute("data-photo"),v=all[slot],b=s.parentElement&&s.parentElement.getBoundingClientRect();
if(!v||seen[slot]||!b||!b.width||b.top>innerHeight+200||b.bottom<0||b.left>innerWidth||b.right<0||getComputedStyle(s.parentElement).visibility==="hidden")return;
seen[slot]=1;v=v.split(" ");
var at=v[1]+"% "+v[2]+"%";
css+='[data-photo="'+slot+'"]{display:block;width:100%;height:100%;font-size:0;background:url("/photos/'+slot+"/"+v[0]+"-"+(v[3]>140?1200:480)+'.webp") '+at+"/cover;transform-origin:"+at+";transform:scale("+Math.max(1,v[3]/100)+')}[data-photo="'+slot+'"]>*{display:none}'});
if(!css)return;
var e=document.createElement("style");e.id="early-photos";e.textContent=css;document.head.appendChild(e)})
})()`;

declare global {
  interface Window {
    chouchouPhotos?: Promise<Record<string, string>>;
    chouchouEarly?: Record<string, 1>;
  }
}

/** Once a photo changes or fails, the early one must not come back. */
export const forgetEarlyPhotos = () => document.getElementById("early-photos")?.remove();

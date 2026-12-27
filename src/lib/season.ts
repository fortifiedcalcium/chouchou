// Decorations for the holidays. They come and go by themselves, by the date on the visitor's own clock.
// Christmas gives way to New Year on December 31, and everything comes down after January 6, the last day of the Christmas season.
// For another year: add its days here, and change the year in the words (`newYear`).
export const SEASONS = [
  { name: "christmas", first: 20261201, last: 20261230 },
  { name: "new-year", first: 20261231, last: 20270106 },
] as const;

/** Runs before the page is drawn, so nothing jumps. The page has every decoration in it, and `globals.css` shows the right ones. */
export const seasonScript = `(function(){
var d=new Date(),n=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
${JSON.stringify(SEASONS)}.forEach(function(s){if(n>=s.first&&n<=s.last)document.documentElement.setAttribute("data-season",s.name)})
})();`;

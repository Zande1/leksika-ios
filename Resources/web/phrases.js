"use strict";
/* sentence splitter keeping every character */
const ABBR=/(?:\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|Prof|Mt|vs|etc|No|Vol|Ch|Fig|Gen|Col|Lt|Sgt|Capt|Gov|Rev)|\b[A-HJ-Z]|\be\.g|\bi\.e)\.$/;
function splitSentences(p){
  const out=[];let start=0;const re=/[.!?…]+["'”’)\]]*(?=\s|$)/g;let m;
  while((m=re.exec(p))){
    const end=m.index+m[0].length;
    if(m[0]==='.'&&ABBR.test(p.slice(start,end)))continue;
    let e=end;while(e<p.length&&/\s/.test(p[e]))e++;
    out.push(p.slice(start,e));start=e;
  }
  if(start<p.length)out.push(p.slice(start));
  return out.filter(s=>s.trim());
}
// Both the reader and grammar use the same stored pause, in seconds.
function configuredPhraseGap(value){
  const n=Number(value)
  return Number.isFinite(n)?Math.min(5,Math.max(0,n)):0
}

export function dialogueOrder(pageIndex:number,lineCount:number):number[] {
  return pageIndex===8 ? [1,2,0] : Array.from({length:lineCount},(_,index)=>index);
}
// Hotspots that can be tapped now: all of them on narration/line-less pages; otherwise a speaker whose line is next or already heard, plus effect hotspots (e.g. 垃圾桶, 调色盘) that have no line.
export function interactiveHotspots(page:{hotspots:string[];lines:{speaker:string}[];narration?:boolean},nextLine:number|undefined,heard:number[],effects:string[]):string[] {
  return page.hotspots.filter(name=>{
    if(!page.lines.length||page.narration||effects.includes(name))return true;
    const role=name==='Sonata'?'SONATA':name;
    return page.lines.some((line,index)=>line.speaker===role&&(index===nextLine||heard.includes(index)));
  });
}
export function availableLine(order:number[],heard:number[],roleLines:number[]):number|undefined {
  const next=order.find(index=>!heard.includes(index));
  if(next!==undefined&&roleLines.includes(next))return next;
  return [...heard].reverse().find(index=>roleLines.includes(index));
}

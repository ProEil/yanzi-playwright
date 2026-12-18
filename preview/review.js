window.review=(()=>{
  const names=s=>[...new Set((s||'').split(/[、，,；;\n]/).map(x=>x.trim()).filter(Boolean))];
  const castRE=/^((?:登場)?人物[ \t]*[：:])[^\n]*/m;
  const cast=t=>names(t.match(castRE)?.[0].replace(/^[^：:]*[：:]/,''));
  function setCast(t,list){
    const line='登場人物：'+names(list.join('、')).join('、');
    return castRE.test(t)?t.replace(castRE,()=>line):t.replace(/^地點[：:].*/m,x=>x+'\n\n'+line);
  }
  function parts(t){
    const rows=t.split('\n'), ids=[];
    rows.forEach((row,i)=>{if(row.trim())ids.push(i)});
    return {rows,ids:ids.slice(4,-1)};
  }
  function change(t,index,by){
    const {rows,ids}=parts(t);
    const a=ids[index],b=ids[index+by];
    if(a===undefined)return t;
    if(by===0)rows.splice(a,rows[a+1]===''?2:1);
    else if(b!==undefined)[rows[a],rows[b]]=[rows[b],rows[a]];
    return rows.join('\n');
  }
  function add(t,who,stage,line){
    const clean=x=>x.trim().replaceAll(':','：').replaceAll(',','，').replaceAll('?','？').replaceAll('!','！').replace(/\.{3,}/g,'……').replace(/\.$/,'。').replace(/([：。！？])\1+/g,'$1');
    const action=clean(stage).replace(/^[（(]+|[）)]+$/g,'');
    who=clean(who).replace(/[：]+$/,'');
    const entry=(who?who+'：':'')+(action?'（'+action+'）':'')+(who?clean(line).replace(/^：+/,''):'');
    const {rows,ids}=parts(t);
    const at=ids.at(-1)??rows.findIndex(x=>x.includes('幕下'));
    rows.splice(at,0,entry,'');
    return who?setCast(rows.join('\n'),[...cast(t),who]):rows.join('\n');
  }
  function update(d,text){
    d.preview=text;d.checks=[];d.dirty=true;d.verify=true;
    if(cast(text).length)d.manualCast=cast(text).join('、');
  }
  return {names,cast,setCast,parts,change,add,update};
})();

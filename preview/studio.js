window.studio=(()=>{
  const labels=Object.fromEntries(lesson.fields.map(([k,l])=>[k,l]));
  Object.assign(labels,{opening:'開場時，楚王怎樣刁難晏子？',intent:'楚王為甚麼這樣做？',strategy:'晏子可以利用甚麼突破口反擊？'});
  const headings={king:'楚王的刁難',stage:'晏子有甚麼動作和神情？',line:'晏子會怎樣説？',end:'楚王有甚麼反應？故事怎樣結束？'};
  const checks=['登場人物與劇本內容相符。','舞台提示與人物對白互相配合。','晏子的回應能巧妙化解楚王的刁難。','故事情節前後連貫。','故事有合理的結局。'];
  function groups(d,n){return n===4?['end']:d.yan?['stage','line']:['king']}
  function keys(d,n,preset){
    return [preset?['intent']:['place','opening','intent'],['strategy'],d.yan?['yanStage','yanLine']:['kingStage','kingLine'],['finalStage','finalLine','ending']][n-1];
  }
  function start(s,r,d){
    const backups=d.backups||[];
    if(d.route) backups.push(d.preview||gameCore.script(d));
    return {...Object.fromEntries(lesson.fields.map(([k])=>[k,''])),backups,title:s.title,place:s.id===1?'楚國王宮宴廳':'楚國宮殿',intent:s.answer,strategy:r.strategy,route:r.id,picks:{},opening:r.opening,cast:gameCore.cast(r,{})};
  }
  function pick(d,r,group,o){
    if(!r[group].includes(o)||d.route!==r.id)throw Error('路線不符');
    Object.assign(d,o.values);
    for(const key in o.values)if(d.edits)delete d.edits[key];
    d.picks[group]=o.id;
    d.cast=gameCore.cast(r,d.picks); if(d.manualCast)d.verify=true;
  }
  function describe(v){
    const [a,b,c]=Object.values(v);
    return b?'（'+a+'）'+b+(c?'（'+c+'）':''):a;
  }
  return {labels,headings,checks,keys,groups,start,pick,describe};
})();

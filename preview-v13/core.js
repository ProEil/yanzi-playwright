window.gameCore = (() => {
  const L = window.lesson;
  const name = '晏子出使楚國：我是金牌編劇';
  function shuffle(items, random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function fresh(random = Math.random) {
    return {
      schema:3,studio:13, version:2, page:'register', student:{className:'',name:'',number:''}, prologueLine:0, writingStep:1,
      director:[0,3,6].map(n => n + Math.floor(random() * 3)),
      mission:Math.floor(random() * L.scenes.length),
      orders:[0,1,2,3,4,5].map(() => shuffle([0,1,2], random)),
      answers:Array.from({length:6}, () => []), first:0, second:0, badges:[],
      selected:null, drafts:{}, draft:'', advice:'', decision:'', revision:'', reflect:{}, sound:false
    };
  }
  function valid(value) {
    const clean = (value || '').trim();
    const sample = [...L.fields.map(field => field[2]), ...L.frames];
    return /[\p{L}\p{N}]/u.test(clean) && !/[＿_□]/u.test(clean)
      && !sample.includes(clean) && !/^(請填寫|待填|示例|例子|範例|空白|請輸入|略|無|待定)(?:[：:].*|[。！!])?$/u.test(clean);
  }
  function migrate(d){
 if(d?.studio!==13||d.schema>3)return null;
 if(!d.schema){
  d.schema=2;
  for(const f of Object.values(d.drafts||{}))if(f.ending)f.oldEnding=f.ending;
  if(d.advice){d.oldAdvice=d.advice;d.oldDecision=d.decision;d.oldRevision=d.revision;}
  d.focus132=-1;
 }
 if(d.schema===2){
   d.schema=3;
   if(d.page!=='output'){
    for(const f of Object.values(d.drafts||{})){
     f.extended=false;
     if(f.silent){f.wasSilent=true;f.silent=false;f.hiddenLine=f.finalLine;f.finalLine=''}
    }
    const f=d.drafts?.[d.selected];
    if(f?.wasSilent&&['preview','ai'].includes(d.page)){
      d.rc2Backup={draft:d.draft,revision:d.revision,advice:d.advice,decision:d.decision};
      d.page='write';d.writingStep=4;
    }
   }
 }
 return d;
}
  const classes = ['6A','6B','6C','6D'];
  const cleanName=value=>String(value??'').trim().replace(/\s+/g,' ');
  const validName=n=>/^[\p{L}\p{M} ·．.'’\-]{1,40}$/u.test(n)&&/\p{L}/u.test(n);
  function normalizeStudent(student) {
    const className=classes.includes(student.className)?student.className:'';
    if(student.mode==='group'){
      return {mode:'group',className,group:cleanName(student.group),
        members:(student.members||[]).map(cleanName).filter(Boolean)};
    }
    const number=String(student.number??'').trim();
    return {mode:'individual',className,name:cleanName(student.name),
      number:/^\d{1,2}$/.test(number)&&Number(number)>0?number.padStart(2,'0'):''};
  }
  function studentReady(student) {
    const d=normalizeStudent(student);
    if(!d.className||student.mode===null)return false;
    return d.mode==='group'?!!(d.group&&d.group.length<=50&&d.members.length>=2&&d.members.every(validName)):!!(d.number&&validName(d.name));
  }
  function fileName(student) {
    const d=normalizeStudent(student);
    const who=d.mode==='group'?[d.group.replace(/[<>:"/\\|?*\x00-\x1f]+/g,'-').replace(/[. ]+$/,'')||'小組']:[d.name,d.number];
    return [d.className,...who,'晏子出使楚國'].join('_');
  }
  function privateDraft(draft,student){
    if(!student)return draft;
    const d=normalizeStudent(student);
    let text=draft;
    const names=[...(d.members||[d.name]),d.group].filter(Boolean).sort((a,b)=>b.length-a.length);
    for(const name of names){
      if(name===d.group&&/^\d+$/.test(name))continue;
      const literal=name.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&').replace(/ +/g,'[ \\t]+');
      const bounded=name.length<2||/^[0-9]+$/.test(name)||['楚王','齊王','晏子','侍從'].includes(name);
      const pattern=bounded?'(^|[^\\p{L}\\p{N}])'+literal+'(?![\\p{L}\\p{N}：:])':literal;
      const mask=name===d.group?'〔組別已隱去〕':'〔姓名已隱去〕';
      text=text.replace(new RegExp(pattern,'giu'),bounded?'$1'+mask:mask);
    }
    if(d.className)text=text.replace(new RegExp(d.className,'gi'),'〔班別已隱去〕');
    return text.replace(/((?:姓名|班別|學號|組別|組員)[ \t]*[：:][ \t]*)[\p{L}\p{N}·.-]+/gu,'$1〔已隱去〕')
      .replace(/(〔班別已隱去〕\s+〔姓名已隱去〕\s+)\d{1,2}(?!\d)/g,'$1〔學號已隱去〕');
  }

  function prompt(draft,student) {
    return "你是一位香港小學六年級中文科老師，正在指導學生修訂《晏子出使楚國》第四幕劇本。\n\n你的任務不是評分，也不是代替學生寫作，而是教導學生如何改善自己的劇本。\n\n請從以下方面檢視作品：\n\n1. 人物對白是否符合人物性格。\n2. 舞台提示與人物對白是否正確區分。\n3. 舞台提示是否恰當。\n4. 晏子的反擊是否合理、有説服力。\n5. 故事結局是否前後連貫。\n\n請只選出一項最值得改善的地方，按照以下格式回覆。\n\n【做得好的地方】\n\n指出作品中一項具體的優點。\n\n【建議修改的位置】\n\n從以下類別選擇最合適的一項：\n\n楚王的刁難對白／晏子的舞台提示／晏子的反擊對白／楚王的反應／楚王最後的對白／楚王再次出招的對白／晏子進一步反擊的對白／故事結局／其他\n\n【找出原句】\n\n準確引用學生作品中需要改善的一句對白或一項舞台提示，不要改寫原句。\n\n【為甚麼要改】\n\n用小六學生容易理解的文字，説明原句有甚麼不足。\n\n【可以怎樣改】\n\n提供一至兩項具體的修改方向，清楚説明學生可以加入、刪去、調整或補充甚麼內容。\n\n【修改錦囊】\n\n按需要提供相關詞語、不完整句式，或使用另一個情境示範修改技巧，讓學生能自行修訂。\n\n請勿直接提供學生原句的完整修改答案，也不要重寫整份劇本。\n\n如果原稿已經合理，可以提出一項令作品更生動或更有説服力的延伸建議，毋須刻意挑錯。\n\n鼓勵學生運用「既然……，……。」等已學句式，但不強制使用。\n\n請使用香港繁體中文及適合小六學生程度的用語。\n\n回覆約150至200字，避免空泛或艱深的評語。\n\n請保留以上六個標題，方便學生整理建議。\n\n【學生劇本】\n\n"+privateDraft(draft,student);
  }
  function revisedParts(text) {
    const lines = revisionLines(text.replace(/^第四幕　/,'第四幕：').replace(/^登場人物：/m,'人物：')).filter(Boolean);
    const parts = ['第四幕','地點','人物'].map((label,i) =>
      new RegExp('^'+label+'\\s*[：:]\\s*(.+)$').exec(lines[i] || '')?.[1]);
    return parts.every(Boolean) ? parts : null;
  }
  function revisionLines(text) {
    return text.split(/\r?\n/).map(line => line.trim()
      .replace(/^#{1,6}\s+/, '').replace(/\*\*/g,'').trim());
  }
  function finalScriptBody(text) {
    if (!revisedParts(text)) return text.trim();
    const lines = text.split(/\r?\n/);
    let index = 0;
    let headings = 0;
    while (headings < 3 && index < lines.length) {
      if (lines[index++].trim()) headings++;
    }
    return lines.slice(index).join('\n').trim();
  }
  function hasText(value) {
    return /[\p{L}\p{N}]/u.test(value ?? '');
  }
  function validateRevision(text) {
    const parts = revisedParts(text);
    const lines = revisionLines(text);
    return !!parts && parts.every(valid)
      && ['楚王','晏子'].every(speaker => lines.some(line => {
        const match = /^(楚王|晏子)\s*[：:]\s*(.*)$/.exec(line);
        return match?.[1] === speaker && hasText(match[2].replace(/^[（(][^）)]*[）)]/, ''));
      }))
      && ['幕啟','幕下'].every(marker => lines.some(line =>
        marker==='幕啟' ? /^[（(]\s*幕啟.*[）)]$/.test(line) : new RegExp('^[*\\s]*[（(]\\s*'+marker+'\\s*[。.]?\\s*[）)][*\\s]*$').test(line)));
  }
  function validSave(data) {
    const pages = ['register','prologue','director','reward1','mission','reward2','choose','write','preview','ai','reflect','output'];
    const index = pages.indexOf(data?.page);
    if (data?.studio!==13 || data.version !== 2 || index < 0 || !data.student) return false;
    const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
    const array = (value, length) => Array.isArray(value) && value.length === length;
    return (data.student.mode==='group'?typeof data.student.className==='string'&&typeof data.student.group==='string'&&Array.isArray(data.student.members)&&data.student.members.every(n=>typeof n==='string'):['className','name','number'].every(key => typeof data.student[key] === 'string'))
      && (index === 0 || studentReady(data.student))
      && integer(data.prologueLine,0,2) && integer(data.writingStep,1,4)
      && (!data.resume || (pages.includes(data.resume) && data.resume !== 'register'))
      && array(data.director,3) && data.director.every((n,i) => integer(n,i*3,i*3+2))
      && integer(data.mission,0,4) && integer(data.first,0,2) && integer(data.second,0,2)
      && array(data.orders,6) && data.orders.every(row => array(row,3) && [...row].sort().join() === '0,1,2')
      && array(data.answers,6) && data.answers.every(row => Array.isArray(row) && row.every(n => integer(n,0,2)))
      && Array.isArray(data.badges) && data.badges.every(n => L.badges.includes(n))
      && (data.reflect==null || typeof data.reflect === 'object' && Object.values(data.reflect).every(v => typeof v === 'string'))
      && ['draft','advice','decision','revision'].every(key => typeof data[key] === 'string')
      && data.drafts && typeof data.drafts === 'object'
      && Object.values(data.drafts).every(fields => fields && L.fields.every(([key]) => typeof fields[key] === 'string'))
      && ((index < 7 && pages.indexOf(data.resume) < 7) || ([0,1,2,3,5].includes(data.selected) && Object.hasOwn(data.drafts,data.selected)))
      && (data.page !== 'output' && data.resume !== 'output' || (new Set(data.badges).size === 3 && validateRevision(data.revision)));
  }
  return { name, shuffle, fresh, valid, prompt, revisedParts, finalScriptBody, validateRevision, hasText, validSave, migrate, classes, normalizeStudent, studentReady, fileName };
})();



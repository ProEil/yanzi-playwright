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
      studio:13, version:2, page:'register', student:{className:'',name:'',number:''}, prologueLine:0, writingStep:1,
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
  const migrate=d=>d?.studio===13?d:null;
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
    return "你是一位香港小學中文科劇本創作指導老師。以下是六年級學生為《晏子出使楚國》自行創作的第四幕劇本。\n\n請閲讀劇本，從以下方面檢視學生的作品：\n\n- 人物對白是否符合楚王及晏子的性格。\n- 晏子的反擊是否合理、有説服力。\n- 舞台提示是否能表現人物的動作、神態或語氣。\n- 故事結局是否能回應開端及反擊內容。\n\n請選出作品中一項具體的優點，再指出一項最值得改善的地方，並以引導問題或簡短提示幫助學生自行修改。\n\n不要代替學生重寫對白或整份劇本，不要直接提供完整的修改答案。\n\n如學生運用了「既然……，……。」等句式，可以檢視其運用是否恰當，但不要因學生沒有使用指定句式而扣分。\n\n請使用香港小學生容易理解的繁體中文，回覆控制在100字左右。\n\n【學生劇本】\n\n"+privateDraft(draft,student);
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



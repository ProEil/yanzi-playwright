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
      version:2, page:'register', student:{className:'',name:'',number:''}, prologueLine:0, writingStep:1,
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
    return /[\p{L}\p{N}]/u.test(clean) && !/[…⋯＿_□]|\.{2,}/u.test(clean)
      && !sample.includes(clean) && !/^(請填寫|待填|示例|例子|範例|空白|請輸入|略|無|待定)(?:[：:].*|[。！!])?$/u.test(clean);
  }
  function script(f) {
    const stage = value => '（' + value.trim().replace(/^[（(]+|[）)]+$/g,'') + '）';
    return [
      '第四幕：' + f.title.trim(), '地點：' + f.place.trim(), '人物：' + f.cast.trim(), '',
      '（幕啟。）', '', '楚王：' + stage(f.kingStage) + f.kingLine.trim(), '',
      '晏子：' + stage(f.yanStage) + f.yanLine.trim(), '',
      '楚王：' + stage(f.finalStage) + f.finalLine.trim(),
      '', stage(f.ending), '', '（幕下。）'
    ].join('\n');
  }
  const classes = ['6A','6B','6C','6D'];
  function normalizeStudent(student) {
    const number = String(student.number).trim();
    return {
      className: classes.includes(student.className) ? student.className : '',
      name:String(student.name).trim().replace(/\s+/g,' '),
      number:/^\d{1,2}$/.test(number) && Number(number)>0 ? number.padStart(2,'0') : ''
    };
  }
  function studentReady(student) {
    const data = normalizeStudent(student);
    return !!(data.className && data.number && /^[\p{L}\p{M} ·．.'’\-]{1,40}$/u.test(data.name) && /\p{L}/u.test(data.name));
  }
  function fileName(student) {
    const data = normalizeStudent(student);
    return [data.className,data.name,data.number,'晏子出使楚國'].join('_');
  }
  function privateDraft(draft, student) {
    if (!student) return draft;
    const data = normalizeStudent(student);
    let result = draft;
    if (data.name) result = result.split(data.name).join('〔姓名已隱去〕');
    if (data.className) result = result.replace(new RegExp(data.className,'gi'),'〔班別已隱去〕');
    if (data.number) {
      const number = Number(data.number);
      result = result.replace(new RegExp('(^|[^0-9])(?:'+data.number+'|'+number+')(?=$|[^0-9])','g'),'$1〔數字已隱去〕');
    }
    return result;
  }
  function prompt(draft,student) {
    return [
      '你是一位香港小學六年級中文科的劇本創作助手。',
      '我正在創作《晏子出使楚國》的第四幕。以下是我自行創作的劇本：',
      privateDraft(draft,student),
      '請判斷劇情是否合理，能否突出晏子機智、沉着及有禮的性格；檢查人物對白及舞台提示是否合適；指出一項值得肯定的地方，並提供兩項具體而容易理解的修改建議。',
      '如有合適的地方，可建議我運用「既然……，……。」的因果複句或誇張手法。',
      '請保留我的原有構思，不要直接代替我重寫整篇劇本。',
      '請使用香港繁體中文及適合小學六年級學生理解的文字。'
    ].join('\n\n');
  }
  function revisedParts(text) {
    const lines = revisionLines(text).filter(Boolean);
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
        new RegExp('^[*\\s]*[（(]\\s*'+marker+'\\s*[。.]?\\s*[）)][*\\s]*$').test(line)));
  }
  function validSave(data) {
    const pages = ['register','prologue','director','reward1','mission','reward2','choose','write','preview','ai','reflect','output'];
    const index = pages.indexOf(data?.page);
    if (data?.version !== 2 || index < 0 || !data.student) return false;
    const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
    const array = (value, length) => Array.isArray(value) && value.length === length;
    return ['className','name','number'].every(key => typeof data.student[key] === 'string')
      && (index === 0 || studentReady(data.student))
      && integer(data.prologueLine,0,2) && integer(data.writingStep,1,4)
      && (!data.resume || (pages.includes(data.resume) && data.resume !== 'register'))
      && array(data.director,3) && data.director.every((n,i) => integer(n,i*3,i*3+2))
      && integer(data.mission,0,4) && integer(data.first,0,2) && integer(data.second,0,2)
      && array(data.orders,6) && data.orders.every(row => array(row,3) && [...row].sort().join() === '0,1,2')
      && array(data.answers,6) && data.answers.every(row => Array.isArray(row) && row.every(n => integer(n,0,2)))
      && Array.isArray(data.badges) && data.badges.every(n => L.badges.includes(n))
      && data.reflect && typeof data.reflect === 'object' && Object.values(data.reflect).every(v => typeof v === 'string')
      && ['draft','advice','decision','revision'].every(key => typeof data[key] === 'string')
      && data.drafts && typeof data.drafts === 'object'
      && Object.values(data.drafts).every(fields => fields && L.fields.every(([key]) => typeof fields[key] === 'string'))
      && ((index < 7 && pages.indexOf(data.resume) < 7) || ([0,1,2,3,5].includes(data.selected) && Object.hasOwn(data.drafts,data.selected)))
      && (data.page !== 'output' && data.resume !== 'output' || (new Set(data.badges).size === 3 && validateRevision(data.revision)));
  }
  function migrate(data) {
    if (data?.version !== 1) return data;
    const migrated = {...fresh(),...data,version:2,resume:data.page,page:'register',drafts:{}};
    for (const [id,fields] of Object.entries(data.drafts || {})) {
      const reaction = fields.reaction || '';
      const parts = /^[（(]([^）)]+)[）)]\s*(.*)$/s.exec(reaction);
      migrated.drafts[id] = {...fields,finalStage:parts?.[1] || '',finalLine:parts?.[2] || reaction};
    }
    return migrated;
  }
  return { name, shuffle, fresh, valid, script, prompt, revisedParts, finalScriptBody, validateRevision, hasText, validSave, migrate, classes, normalizeStudent, studentReady, fileName };
})();

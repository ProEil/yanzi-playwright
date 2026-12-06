(() => {
  'use strict';
  const L = window.lesson, C = window.gameCore, W = window.writingChoices;
  const KEY = 'yanzi-gold-v1';
  const $ = id => document.getElementById(id);
  const screen = $('screen'), modal = $('modal'), dialog = $('modal-content');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const btn = (label, action, style = '') => `<button type="button" class="${style}" data-action="${action}">${label}</button>`;
  const row = (...items) => `<div class="actions no-print">${items.join('')}</div>`;
  const controls = (...items) => `<div class="actions no-print task-controls">${items.join('')}</div>`;
  const art = n => `<span class="scene-art scene-${n}" aria-hidden="true"></span>`;
  const title = (label, heading, desc = '') => `<header class="section-head"><p class="eyebrow">${label}</p><h1>${heading}</h1>${desc ? '<p class="muted">'+desc+'</p>' : ''}</header>`;
  const pre = text => `<pre class="script">${escape(text)}</pre>`;
  const panel = (html, extra = '') => `<section class="panel ${extra}">${html}</section>`;
  const badges = names => `<div class="badge-row">${names.map(n => '<span class="badge badge-'+L.badges.indexOf(n)+'">'+n+'</span>').join('')}</div>`;
  const badge = n => { if (!state.badges.includes(L.badges[n])) state.badges.push(L.badges[n]); };
  const levels = ['使者登記','序章','第一關','第二關','第三關','Gemini 修訂','學習反思','成果輸出'];
  const pageLevel = {register:0,prologue:1,director:2,reward1:2,mission:3,reward2:3,choose:4,write:4,preview:4,ai:5,reflect:6,output:7};
  const chapters = ['選擇劇情','佈置舞台','楚王的刁難','晏子的反擊','故事的結局','劇本誕生'];
  const groups = [[0,3],[3,6],[6,9],[9,12]];
  const speeches = [
    '晏子憑着過人的智慧，三次成功化解楚國的刁難，維護了齊國的尊嚴。',
    '假如楚王再次刁難晏子，他又會怎樣應對呢？',
    '本王現委託你成為小編劇，為晏子創作全新的第四幕！'
  ];
  const choices = [2,1,0,3,5];
  let state = null, atHome = true, toastTimer, audio, confirmAction, imageUrls = [];
  let exportSerial = 0;
  let lastChoice = -1, feedback = '', compare = false, soundPreference = false;
  try {
    const data = C.migrate(JSON.parse(localStorage.getItem(KEY)));
    if (C.validSave(data)) state = data;
  } catch { $('storage').hidden = false; }
  function save() {
    try {
      if (state) localStorage.setItem(KEY, JSON.stringify(state));
      else localStorage.removeItem(KEY);
      $('storage').hidden = true;
    } catch { $('storage').hidden = false; }
  }
  function notify(message) {
    clearTimeout(toastTimer);
    $('status').textContent = message;
    toastTimer = setTimeout(() => { $('status').textContent = ''; }, 4000);
  }
  function sound() {
    if (!(state?.sound ?? soundPreference)) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audio ??= new Audio();
      audio.resume().catch(() => {});
      const wave = audio.createOscillator(), gain = audio.createGain();
      wave.type = 'sine'; wave.frequency.value = 660;
      gain.gain.setValueAtTime(.08, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime + .22);
      wave.connect(gain).connect(audio.destination);
      wave.start(); wave.stop(audio.currentTime + .24);
    } catch { /* Audio is optional. */ }
  }
  function navigate(page) {
    atHome = false; state.page = page; lastChoice = -1; feedback = ''; save(); render(true);
  }
  function home() {
    return `<section class="hero"><div class="hero-copy">
      <p class="eyebrow">第四幕創作任務</p><h1>晏子出使楚國<span>我是金牌編劇</span></h1>
      <p>楚王再次刁難晏子，他會怎樣應對？從舞台提示到機智對白，親手寫出屬於你的第四幕。</p>
      <small>約 20–30 分鐘 · 三個關卡</small>
      ${row(state ? btn('繼續上次進度','continue') : btn('開始遊戲','start'), state ? btn('重新開始','restart','quiet') : '')}
      </div></section>
      <section class="home-path" aria-label="三個關卡">${[
        ['我是小導演','選出最合適的舞台提示。','導'],
        ['我是小晏子','看穿楚王的用意，找出回應。','智'],
        ['我是小編劇','寫作、修訂並製作成果卡。','筆']
      ].map(([heading,desc,seal]) => `<article class="with-icon"><span class="path-seal" aria-hidden="true">${seal}</span><div><h2>${heading}</h2><p class="muted">${desc}</p></div></article>`).join('')}</section>`;
  }
  function studentLabel() {
    const data = C.normalizeStudent(state.student);
    return [data.className,data.name,data.number].filter(Boolean).join(' ');
  }
  function register() {
    const {className,name,number} = state.student;
    return panel(title('使者登記','準備出發',state.resume ? '完成登記後，你可以接着上次的任務繼續。' : '填寫使者名冊，成果卡會自動帶入你的資料。')+
      `<form id="registration" novalidate><fieldset><legend>班別</legend><div class="class-cards">${C.classes.map(cls =>
        `<label><input type="radio" name="className" value="${cls}" ${cls===className?'checked':''} required><span>${cls}</span></label>`).join('')}</div></fieldset>
        <div class="form-grid">${field('name','姓名',name,'',false,'required maxlength="40" autocomplete="off"')+
        field('number','學號',number,'輸入 1 至 99，例如 1 會顯示為 01。',false,'type="number" inputmode="numeric" min="1" max="99" step="1" required autocomplete="off"')}</div>
        <p class="identity-preview"><strong>名冊預覽</strong> <output id="student-preview">${escape(studentLabel()) || '選擇班別後填寫姓名和學號'}</output></p>
        <p class="error" id="form-error" role="alert"></p><button type="submit">確認身分・展開任務</button></form>`, 'registration');
  }
  function prologue() {
    return `<section class="story palace-qi">${title('序章','齊王的委託')}
      <div class="standing character-0" role="img" aria-label="齊王"></div>
      <div class="speech"><span class="speaker">齊王</span>
      <div class="speech-copy">${speeches.map(line=>'<p>'+line+'</p>').join('')}</div>
      <div class="speech-controls">${btn('接受委託','director')}</div></div></section>`;
  }
  function quiz(isDirector) {
    const index = isDirector ? state.first : state.second;
    const slot = isDirector ? index : index + 3;
    const question = L.director[state.director[index]];
    const scene = L.scenes[state.mission];
    const options = isDirector ? question.options : scene.steps[index];
    const solved = state.answers[slot].includes(0);
    const hint = isDirector ? question.hint : [L.reasons[0],scene.guide,L.reasons[2]][index];
    const why = isDirector ? question.why : [
      '從楚王的動作和話語可看出，他想藉這次安排讓使者或齊國難堪。',
      '這個想法抓住了楚王說法的矛盾，為下一步回應找到立足點。',
      '晏子沿用楚王的話，把問題帶回待人或出使應有的態度，語氣仍然有禮。'
    ][index];
    const speaker = isDirector ? question.speaker : '楚王';
    let content = title(isDirector ? '第一關 · 我是小導演' : '第二關 · 我是小晏子',
      isDirector ? `第 ${index+1} 題 · ${question.kind}` : `第 ${index+1} 步 · ${L.steps[index]}`,
      isDirector ? '以下對白為教學仿作。' : `${scene.title} · 虛構延伸情境`);
    if (isDirector) content += '<p>'+question.context+'</p>';
    const character = speaker === '晏子' ? '2'+(solved?' confident':'') : '1'+(solved&&!isDirector?' awkward':'');
    const backdrop = isDirector && [1,2].includes(state.director[index]) ? 'gate-stage' : scene.title === '寒酸宴席' && !isDirector ? 'feast-stage' : 'palace-chu';
    content += `<div class="quiz-theatre ${backdrop}">${!isDirector ? art(state.mission) : ''}<div class="standing character-${character}" aria-hidden="true"></div>
      <div class="dialogue"><div><strong>${speaker}</strong>
      <p>${isDirector ? '（　　）'+question.line : '（'+scene.stage+'）'+scene.line}</p></div></div></div>`;
    if (!isDirector && index > 0) content += `<p class="muted">${L.steps.slice(0,index).map((s,i) => s+'：'+scene.steps[i][0]).join('<br>')}</p>`;
    content += `<div class="choices" aria-label="選擇最合適的答案">${state.orders[slot].map(n =>
      `<button type="button" class="option ${solved && n === 0 ? 'good' : lastChoice === n ? 'retry' : ''}" data-answer="${n}" ${solved ? 'disabled' : ''}>${options[n]}</button>`).join('')}</div>
      <p id="quiz-feedback" class="feedback" role="status">${solved ? '答對了！'+why : feedback}</p>
      <details><summary>查看答題提示</summary><p>${hint}</p></details>`;
    if (solved) content += controls(btn(index === 2 ? '領取徽章' : isDirector ? '下一題' : '下一步','next'));
    return panel(content,'quiz-panel palace-chu');
  }
  function reward(n) {
    return panel(title(n === 0 ? '第一關完成' : '第二關完成','獲得「'+L.badges[n]+'」') +
      badges([L.badges[n]]) + '<p>'+(n === 0 ? '你能根據對白和處境，找出合適的舞台提示。' : '你用三個推理步驟，找到既機智又有禮的回應。')+'</p>' +
      row(btn(n === 0 ? '進入第二關' : '進入第三關',n === 0 ? 'mission' : 'choose')), 'reward');
  }
  function chapterHeader(index, desc) {
    return title('第三關 · 我是小編劇',chapters[index],desc)+
      `<div class="chapter-meter" aria-label="創作進度"><progress max="6" value="${index+1}"></progress><span>小任務 ${index+1} / 6</span></div>`;
  }
  function choose() {
    return panel(chapterHeader(0,'選一種虛構延伸情境，或構思自己的故事。')+
      `<div class="scenes">${choices.map(n => `<button type="button" class="scene" aria-pressed="${state.selected===n}" data-scene="${n}">${art(n)}<span><strong>${L.scenes[n]?.title || '我的獨家劇情'}</strong><small>${L.scenes[n]?.intro || '由你安排人物、地點和新的刁難。'}</small></span></button>`).join('')}</div>
      <p class="error" id="form-error" role="alert"></p>${controls(btn('上一頁','reward2','quiet'),btn('下一頁・佈置舞台','begin-writing'))}`, 'wide adventure');
  }
  function field(id, label, value, hint = '', multiline = true, extra = '') {
    const attributes = `id="f-${id}" name="${id}" ${hint ? 'aria-describedby="hint-'+id+'"' : ''} ${extra}`;
    return `<label class="field"><span>${label}</span>${hint ? `<small id="hint-${id}">${hint}</small>` : ''}
      ${multiline ? `<textarea ${attributes} rows="3">${escape(value)}</textarea>` : `<input ${attributes} value="${escape(value)}">`}</label>`;
  }
  function help(key) {
    const stage = ['kingStage','yanStage','finalStage'].includes(key);
    if (!stage && key !== 'yanLine') return '';
    const chips = values => `<div class="chips">${values.map(value => `<button type="button" class="quiet" data-insert="${escape(value)}" data-target="${key}">${escape(value)}</button>`).join('')}</div>`;
    return stage
      ? '<details><summary>展開舞台提示詞語庫</summary>'+Object.entries(L.words).map(([kind, values]) => '<strong>'+kind+'</strong>'+chips(values)).join('')+'</details>'
      : '<details><summary>展開句式支架</summary><p>選擇句式後，用自己的構思填寫省略號。</p>'+chips(L.frames)+'</details>';
  }
  const activeFields = () => state.drafts[state.selected];
  function chapterFields(step) {
    return L.fields.slice(...groups[step-1]);
  }
  function write() {
    const values = activeFields(), scene = L.scenes[state.selected], step = state.writingStep;
    const bank = W.banks[state.selected] || W.examples;
    const narration = ['先定下故事的名字、地點和出場人物。','想想楚王為甚麼要刁難晏子。他會做甚麼，又會説甚麼？',scene?.guide || '晏子可以抓住話中的哪個矛盾？','楚王聽完會有甚麼反應？交代兩人最後如何收場。'];
    return panel(chapterHeader(step,scene?.title || '我的獨家劇情')+
      `<div class="writing-stage ${step===1?'setting':state.selected===1?'feast-stage':'palace-chu'}">${step===1 ? art(state.selected) : `<span class="standing character-${step===3?'2 confident':step===4?'1 awkward':'1'}" aria-hidden="true"></span>${step===4?'<span class="standing character-3 supporting" aria-hidden="true"></span>':''}`}
        <p>${narration[step-1]}</p></div>
      <form id="writing" novalidate>${chapterFields(step).map(([key,label,hint],i) =>
        `<section class="writing-beat">${field(key,label,values[key],hint,step!==1,'required')}
          <details class="option-drawer" ${scene && i===0 && !values[key]?'open':''}><summary>${scene?'挑選寫作選項':'參考可編輯示例'}</summary>
          <div class="writing-options" aria-label="${label}的選項">${bank[groups[step-1][0]+i].map(value=>
           `<button type="button" class="choice-card" data-pick="${escape(value)}" data-target="${key}" aria-pressed="${values[key]===value}">${escape(value)}</button>`).join('')}
           <button type="button" class="quiet custom-choice" data-edit="${key}">自行創作</button></div></details>
          ${help(key)}</section>`).join('')}
      <p class="error" id="form-error" role="alert"></p>${controls(btn('上一頁','writing-prev','quiet'),btn('下一頁・'+chapters[step+1],'writing-next'))}</form>`, 'wide adventure');
  }
  function preview() {
    return panel(chapterHeader(5,'讀一遍初稿，看看演員能否依舞台提示演出。')+`<article class="scroll">${pre(state.draft)}</article>`+
      controls(btn('上一頁・返回修改','writing-last','quiet'),btn('下一頁・Gemini 修訂','ai')), 'wide adventure');
  }
  function ai() {
    return panel(title('Gemini 修訂','讓 Gemini 提供修改建議','把指令貼到 Gemini。取得回覆後，回到本頁記錄建議，再自行修訂。')+
      '<p class="notice">複製或貼上前，請確認劇本內沒有你的姓名、班別、學號或其他個人資料。</p>'+
      `<details><summary>查看完整 AI 指令</summary>${pre(C.prompt(state.draft,state.student))}</details>`+
      row(btn('複製 AI 指令','prompt'),'<a class="button quiet" href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">前往 Gemini（新分頁）</a>')+
      '<p class="muted">如果暫時用不到 Gemini，可以先儲存，稍後繼續。</p>'+
      `<form id="ai-form" novalidate>${
        field('advice','Gemini 提供的建議',state.advice,'貼上或記下你實際收到的建議。',true,'required')+
        field('decision','我採納或不採納的建議及原因',state.decision,'說明你選了哪些建議，以及原因。',true,'required')+
        field('revision','修訂後的完整劇本',state.revision,'請保留開首的「第四幕：」「地點：」「人物：」，以及幕啟、幕下和角色名稱。',true,'class="long" required')
      }<p class="error" id="form-error" role="alert"></p>
      ${controls(btn('儲存並返回首頁','pause','quiet'),btn('完成修訂並開始自評','check-ai'))}</form>`, 'wide');
  }
  function reflection() {
    const scale = ['我還想練習','有提示時我能做到','我能自行做到'];
    return panel(title('學習反思','回顧我的第四幕','為每個項目選擇最符合你感受的描述。')+
      `<form id="reflection" novalidate>${L.reflect.map((line,i) => `<label class="field"><span>${line}</span><select id="f-r${i}" name="r${i}" required><option value="">請選擇</option>${scale.map(item => `<option ${state.reflect[i] === item ? 'selected' : ''}>${item}</option>`).join('')}</select></label>`).join('')}
      <p class="error" id="form-error" role="alert"></p>${controls(btn('返回修訂','ai','quiet'),btn('完成自評及領取成果卡','finish'))}</form>`);
  }
  function resultSections() {
    const [name, place, cast] = C.revisedParts(state.revision) || [activeFields().title,activeFields().place,activeFields().cast];
    return { name, place, cast, body:C.finalScriptBody(state.revision) };
  }
  function record() {
    return `《${C.name}》\n金牌編劇\n使者：${studentLabel()}\n徽章：${state.badges.join('、')}\n\n`+
      state.revision;
  }
  function output() {
    const result = resultSections();
    const scriptBlocks = result.body.split(/\n\s*\n/).map(block => {
      const spoken = /^(楚王|晏子|侍從)\s*[：:]\s*([\s\S]*)$/.exec(block.trim());
      return spoken ? `<div class="script-turn"><strong class="${spoken[1]==='晏子'?'envoy':''}">${spoken[1]}</strong><p>${escape(spoken[2])}</p></div>`
        : `<p class="script-direction">${escape(block)}</p>`;
    }).join('');
    return panel(`<div class="no-print">${title('三枚徽章已集齊','金牌編劇成果卡','下載單頁圖片，可以直接上載至 Padlet。')}
      ${row(btn('下載 Padlet 圖片','png'),btn('下載單頁 A4 PDF','pdf','quiet'))}
      <details class="secondary-exports"><summary>更多劇本選項</summary>${row(btn('複製劇本','copy-record','quiet'),btn('下載劇本文字檔','download-record','quiet'),btn(compare ? '收起劇本比較' : '比較初稿與終稿','compare','quiet'))}</details></div>
      <article id="result-card" class="playbill">
      <header class="playbill-cover"><p>${C.name}</p><h2>第四幕：${escape(result.name)}</h2></header>
      <dl class="playbill-meta"><div><dt>使者</dt><dd>${escape(studentLabel())}</dd></div><div><dt>地點</dt><dd>${escape(result.place)}</dd></div><div><dt>人物</dt><dd>${escape(result.cast)}</dd></div></dl>
      <section class="playbill-script" aria-label="劇本正文">${scriptBlocks}</section>
      <div class="playbill-awards">${badges(state.badges)}</div></article>
      ${compare ? '<section id="comparison" class="no-print" tabindex="-1"><h2>劇本比較</h2><div class="compare"><div><h3>初稿</h3>'+pre(state.draft)+'</div><div><h3>終稿</h3>'+pre(state.revision)+'</div></div></section>' : ''}`, 'wide');
  }
  function render(focus = false) {
    const target = atHome ? 'home' : state.page;
    const pages = {home,register,prologue,director:()=>quiz(true),reward1:()=>reward(0),mission:()=>quiz(false),
      reward2:()=>reward(1),choose,write,preview,ai,reflect:reflection,output};
    const stage = pageLevel[target];
    const completed = target === 'output' ? levels.length : stage;
    $('progress').innerHTML = atHome ? '' : `<div class="map"><strong>${levels[stage]}</strong><div class="map-track" role="progressbar" aria-label="任務進度" aria-valuemin="0" aria-valuemax="8" aria-valuenow="${completed}" aria-valuetext="目前：${levels[stage]}，已完成 ${completed} 個階段">${levels.map((level,i)=>`<span class="${i===stage?'current':i<completed?'past':''}" title="${level}"></span>`).join('')}</div><small>已完成 ${completed} / 8</small></div>`;
    $('sound').textContent = (state?.sound ?? soundPreference) ? '音效開' : '音效關';
    $('sound').setAttribute('aria-pressed', String(!!(state?.sound ?? soundPreference)));
    screen.innerHTML = pages[target]();
    if (focus) { window.scrollTo(0,0); screen.focus({preventScroll:true}); }
  }
  function openDialog(heading, body) {
    dialog.innerHTML = `<h2 id="dialog-title">${heading}</h2>${body}${row(btn('關閉','close','quiet'))}`;
    if (!modal.open) {
      if (typeof modal.showModal === 'function') modal.showModal();
      else modal.setAttribute('open','');
    }
  }
  function closeDialog() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      notify('已複製'+label+'。');
    } catch {
      openDialog('手動複製'+label, `<label class="field"><span>請選取以下文字並複製</span><textarea id="manual-copy" class="long" readonly>${escape(text)}</textarea></label>`);
      $('manual-copy').focus(); $('manual-copy').select();
    }
  }
  function download(href, filename) {
    const link = document.createElement('a');
    link.href = href; link.download = filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  }
  function checkFields(keys, values) {
    const invalid = keys.find(([id]) => !C.valid(values[id]));
    if (!invalid) return true;
    $('form-error').textContent = '請完成「'+invalid[1]+'」，並把提示或省略號改成你自己的文字。';
    $('f-'+invalid[0]).focus();
    return false;
  }
  function loadArtwork(path) {
    return new Promise(resolve => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = () => resolve(null);
      picture.src = path;
    });
  }
  async function exportCard(format) {
    const serial = ++exportSerial;
    const pdf = format === 'pdf';
    const fileName = C.fileName(state.student);
    const heading = pdf ? '單頁 A4 PDF' : 'Padlet 劇本圖片';
    imageUrls.forEach(url => URL.revokeObjectURL(url));
    imageUrls = [];
    const card = resultSections(), owner = studentLabel(), earned = state.badges.join('　·　');
    openDialog(heading,'<p>正在製作單頁劇本。</p>');
    const cover = location.protocol === 'file:' ? null : await loadArtwork('assets/cover.jpg');
    if (serial !== exportSerial || !modal.open || $('dialog-title').textContent !== heading) return;
    const width = 1440, height = Math.round(width * 297 / 210), inset = 96;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) { notify('此瀏覽器暫時無法製作成果卡。'); return; }
    const font = (size,bold) => (bold ? 'bold ' : '')+size+'px LocalHK, "PingFang HK", "Microsoft JhengHei", sans-serif';
    const sections = [
      [C.name,31,'#e6c588',true,14],
      ['第四幕：'+card.name,60,'#fff8e9',true,60],
      ['使者：'+owner,34,'#245044',true,7],
      ['地點：'+card.place+'　人物：'+card.cast,34,'#413b31',false,42],
      [card.body,41,'#282c25',false,0]
    ];
    const top = 95;
    const layout = scale => {
      const lines = [];
      let y = top;
      let headerEnd = y;
      for (const [index,[text,baseSize,color,bold,gap]] of sections.entries()) {
        const size = baseSize * scale;
        ctx.font = font(size,bold);
        const lineHeight = size * 1.48;
        for (const paragraph of text.split('\n')) {
          let line = '';
          for (const ch of paragraph) {
            if (line && ctx.measureText(line+ch).width > width - 2*inset) {
              lines.push({line,y,size,color,bold}); y += lineHeight; line = '';
            }
            line += ch;
          }
          lines.push({line,y,size,color,bold});
          y += paragraph ? lineHeight : lineHeight * .48;
        }
        y += gap * scale;
        if (index === 1) {
          headerEnd = Math.max(255,y-26*scale);
          y = headerEnd+34*scale;
        }
      }
      return {lines,end:y,headerEnd};
    };
    let high = 1, low = 0, fitted = layout(high);
    if (fitted.end > height-inset) {
      low = .5;
      while (layout(low).end > height-inset) low /= 2;
      for (let i=0;i<14;i++) {
        const scale = (high+low)/2;
        if (layout(scale).end > height-inset) high = scale;
        else low = scale;
      }
      fitted = layout(low);
    }
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0,0,width,height);
    ctx.fillStyle = '#173e35';
    ctx.fillRect(0,0,width,fitted.headerEnd);
    if (cover) {
      const crop = Math.min(cover.naturalHeight,cover.naturalWidth*fitted.headerEnd/width);
      ctx.drawImage(cover,0,(cover.naturalHeight-crop)*.4,cover.naturalWidth,crop,0,0,width,fitted.headerEnd);
      const shadow = ctx.createLinearGradient(0,0,width,0);
      shadow.addColorStop(0,'#142f28fc');
      shadow.addColorStop(.53,'#142f28dc');
      shadow.addColorStop(1,'#142f284d');
      ctx.fillStyle = shadow;
      ctx.fillRect(0,0,width,fitted.headerEnd);
    }
    ctx.fillStyle = '#b88a45';
    ctx.fillRect(0,fitted.headerEnd,width,5);
    ctx.fillRect(inset,height-78,width-2*inset,2);
    ctx.textBaseline = 'top';
    for (const item of fitted.lines) {
      ctx.fillStyle = item.color;
      ctx.font = font(item.size,item.bold);
      ctx.fillText(item.line,inset,item.y);
    }
    ctx.fillStyle = '#665339';
    ctx.font = font(25,true);
    ctx.fillText(earned,inset,height-59,width-2*inset);
    try {
      const blob = await new Promise((resolve,reject) => {
        canvas.toBlob(value => value ? resolve(value) : reject(new Error(format)),pdf?'image/jpeg':'image/png',0.92);
      });
      const result = pdf ? await window.makeImagePdf([blob],width,height) : blob;
      if (serial !== exportSerial || !modal.open || $('dialog-title').textContent !== heading) return;
      const url = URL.createObjectURL(result);
      imageUrls = [url];
      const link = `<a class="button" href="${url}" download="${escape(fileName)}.${pdf?'pdf':'png'}">${pdf?'儲存單頁 PDF':'儲存 Padlet 圖片'}</a>`;
      openDialog(heading,link+(pdf?'':'<p>在 iPad 也可以長按圖片儲存。</p><img src="'+url+'" alt="單頁劇本成果卡">'));
    } catch {
      notify('製作成果卡失敗，請重試或下載劇本文字檔。');
    }
  }

  function quizAnswer(button) {
    const director = state.page === 'director';
    const n = Number(button.dataset.answer);
    const slot = director ? state.first : state.second + 3;
    if (state.answers[slot].includes(0)) return;
    state.answers[slot].push(n); save();
    lastChoice = n;
    if (n === 0) {
      sound(); render();
      screen.querySelector('[data-action="next"]').focus();
    } else {
      screen.querySelectorAll('[data-answer]').forEach(node => node.classList.toggle('retry',node === button));
      $('quiz-feedback').textContent = feedback = '再試一次。可以先展開答題提示。';
    }
  }
  function advanceQuiz() {
    const first = state.page === 'director';
    const key = first ? 'first' : 'second';
    const index = state[key];
    if (!state.answers[index + (first ? 0 : 3)].includes(0)) return;
    if (index === 2) {
      badge(first ? 0 : 1);
      navigate(first ? 'reward1' : 'reward2');
    } else { state[key]++; navigate(state.page); }
  }
  function selectScene(n) {
    state.selected = n;
    if (!state.drafts[n]) {
      state.drafts[n] = Object.fromEntries(L.fields.map(([key]) => [key,'']));
    }
    save();
    screen.querySelectorAll('[data-scene]').forEach(button => button.setAttribute('aria-pressed',String(Number(button.dataset.scene)===n)));
  }
  function insert(button) {
    const input = $('f-'+button.dataset.target);
    const from = input.selectionStart, to = input.selectionEnd;
    const value = button.dataset.insert;
    const sep = from > 0 && !/\s|[，。；、！？」]/.test(input.value[from-1]) ? '，' : '';
    input.setRangeText(sep + value,from,to,'end');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();
  }
  function confirmReset(action, step) {
    confirmAction = action;
    const label = {restart:'重新開始？','change-student':'更換學生？',clear:'清除本機學習紀錄？'}[action];
    openDialog(step === 1 ? label : '再次確認',
      '<p>'+ (step === 1 ? '現有進度、劇本和徽章會從本機移除。' : '確定移除本機紀錄？此操作完成後無法復原。')+'</p>'+
      row(btn(step === 1 ? '繼續確認' : '確定移除',step === 1 ? 'confirm-1' : 'confirm-2','danger')));
  }
  const actions = {
    start() { if (!state) { state = C.fresh(); state.sound = soundPreference; } navigate('register'); },
    register() {
      if (!C.studentReady(state.student)) {
        $('form-error').textContent = '請選擇班別，填寫姓名及 1 至 99 的整數學號。';
        const {className,name,number} = C.normalizeStudent(state.student);
        if (!className) screen.querySelector('[name=className]').focus();
        else if (!name || !C.studentReady({className,name,number:'01'})) $('f-name').focus();
        else if (!number) $('f-number').focus();
        return;
      }
      state.student = C.normalizeStudent(state.student);
      const resume = state.resume || 'prologue';
      delete state.resume;
      navigate(resume);
    },
    continue() { navigate(state.page); },
    pause() { save(); atHome = true; render(true); },
    director() { navigate('director'); },
    mission() { navigate('mission'); },
    reward2() { navigate('reward2'); },
    choose() { navigate('choose'); },
    'begin-writing'() {
      if (state.selected === null) { $('form-error').textContent = '請先選擇一個劇情。'; return; }
      state.writingStep = 1;
      navigate('write');
    },
    'writing-prev'() {
      if (state.writingStep === 1) return navigate('choose');
      state.writingStep--;
      navigate('write');
    },
    'writing-last'() { state.writingStep = 4; navigate('write'); },
    'writing-next'() {
      if (!checkFields(chapterFields(state.writingStep),activeFields())) return;
      if (state.writingStep < 4) {
        state.writingStep++;
        return navigate('write');
      }
      const firstMissing = L.fields.findIndex(([key]) => !C.valid(activeFields()[key]));
      if (firstMissing >= 0) {
        state.writingStep = Math.floor(firstMissing/3)+1; navigate('write');
        checkFields(chapterFields(state.writingStep),activeFields());
        return;
      }
      const draft = C.script(activeFields());
      if (draft !== state.draft) state.revision = '';
      state.draft = draft;
      navigate('preview');
    },
    ai() { if (!state.revision) state.revision = state.draft; navigate('ai'); },
    next:advanceQuiz,
    prompt() { copy(C.prompt(state.draft,state.student),'AI 指令'); },
    'check-ai'() {
      if (!C.hasText(state.advice)) {
        $('form-error').textContent = '請貼上或記下 Gemini 提供的建議。';
        $('f-advice').focus(); return;
      }
      if (!C.hasText(state.decision)) {
        $('form-error').textContent = '請填寫你採納或不採納的建議及原因。';
        $('f-decision').focus(); return;
      }
      if (!C.validateRevision(state.revision)) {
        $('form-error').textContent = '請填寫完整劇本並保留標題、地點、人物、幕啟、幕下和角色名稱。';
        $('f-revision').focus(); return;
      }
      navigate('reflect');
    },
    finish() {
      if (!checkFields(L.reflect.map((item,i)=>['r'+i,item]),Object.fromEntries(Object.entries(state.reflect).map(([i,v])=>['r'+i,v])))) return;
      badge(2); sound(); navigate('output');
    },
    compare() {
      compare = !compare; render();
      screen.querySelector('.secondary-exports').open = true;
      if (compare) $('comparison').focus();
      else screen.querySelector('[data-action="compare"]').focus();
    },
    png() { exportCard('png'); },
    pdf() { exportCard('pdf'); },
    'copy-record'() { copy(record(),'劇本'); },
    'download-record'() {
      const url = URL.createObjectURL(new Blob(['\ufeff',record()],{type:'text/plain;charset=utf-8'}));
      download(url,C.fileName(state.student)+'.txt'); setTimeout(() => URL.revokeObjectURL(url),30000);
    },
    close:closeDialog,
    restart() { confirmReset('restart',1); },
    'change-student'() { confirmReset('change-student',1); },
    clear() { confirmReset('clear',1); },
    'confirm-1'() { confirmReset(confirmAction,2); },
    'confirm-2'() {
      closeDialog(); state = null; compare = false; exportSerial++;
      imageUrls.forEach(url => URL.revokeObjectURL(url)); imageUrls = [];
      save();
      if (confirmAction !== 'clear') { actions.start(); }
      else { atHome = true; render(true); notify('已清除目前的學習紀錄。'); }
    },
    backup() { if (state) copy(JSON.stringify(state,null,2),'進度備份'); },
    restore() {
      openDialog('還原進度備份',field('backup','貼上由本遊戲複製的進度備份','')+'<p class="error" id="restore-error" role="alert"></p>'+row(btn('載入備份','load-backup')));
    },
    'load-backup'() {
      try {
        const data = C.migrate(JSON.parse($('f-backup').value));
        if (!C.validSave(data)) throw new Error('invalid');
        if (state && !window.confirm('載入此備份會取代目前在這部裝置上的紀錄。繼續嗎？')) return;
        state = data;
        closeDialog(); navigate(state.page);
      } catch { $('restore-error').textContent = '無法讀取這份備份，請貼上完整的遊戲進度資料。'; }
    }
  };
  document.addEventListener('click', e => {
    const target = e.target.closest('button');
    if (!target) return;
    if (target.dataset.action && Object.hasOwn(actions,target.dataset.action)) actions[target.dataset.action]();
    else if (target.dataset.answer !== undefined) quizAnswer(target);
    else if (target.dataset.scene !== undefined) selectScene(Number(target.dataset.scene));
    else if (target.dataset.pick !== undefined) {
      const key = target.dataset.target;
      const input = $('f-'+key);
      input.value = target.dataset.pick;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      notify('已填入選項，可以繼續修改。');
    } else if (target.dataset.edit) $('f-'+target.dataset.edit).focus();
    else if (target.dataset.insert) insert(target);
  });
  screen.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'registration') actions.register();
  });
  screen.addEventListener('focusout', e => {
    if (e.target.id !== 'f-number' || state?.page !== 'register') return;
    const formatted = C.normalizeStudent(state.student).number;
    if (formatted) { e.target.value = formatted; state.student.number = formatted; save(); }
  });
  screen.addEventListener('input', e => {
    if (!state || !e.target.name) return;
    const {name,value} = e.target;
    if (state.page === 'register') {
      state.student[name] = value;
      $('student-preview').textContent = studentLabel() || '選擇班別後填寫姓名和學號';
    } else if (state.page === 'write') {
      activeFields()[name] = value;
      screen.querySelectorAll('[data-pick][data-target="'+name+'"]').forEach(button =>
        button.setAttribute('aria-pressed',String(button.dataset.pick===value)));
    }
    else if (state.page === 'ai') state[name] = value;
    else if (state.page === 'reflect') state.reflect[name.slice(1)] = value;
    save();
  });
  $('home-link').addEventListener('click', e => { e.preventDefault(); actions.pause(); });
  $('sound').addEventListener('click', () => {
    if (!state) soundPreference = !soundPreference;
    else state.sound = !state.sound;
    if (state) save();
    sound();
    const enabled = state?.sound ?? soundPreference;
    $('sound').textContent = enabled ? '音效開' : '音效關';
    $('sound').setAttribute('aria-pressed',String(enabled));
  });
  $('manage').addEventListener('click', () => openDialog('進度管理','<p>進度會儲存在這部裝置。你可複製備份，或貼上備份還原進度。</p>'+
    row(state ? btn('複製進度備份','backup')+ ' '+btn('重新開始','restart','quiet')+' '+btn('更換學生','change-student','quiet')+' '+btn('清除本機學習紀錄','clear','danger') : '',
      btn('還原進度備份','restore','quiet'))));
  render();
})();


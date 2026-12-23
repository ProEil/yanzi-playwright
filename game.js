(() => {
  'use strict';
  const L = window.lesson, C = window.gameCore, W = window.writingChoices;
  const KEY = 'yanzi-gold-v1.3.0';
  const previousKey='yanzi-gold-v1';
  let incompatible=false;
  function homeHelp(){
    let previous=false;
    try{previous=localStorage.getItem(previousKey)!==null}catch{}
    const link=(id,label,icon,open=false)=>
      '<button type="button" aria-controls="'+id+'" aria-expanded="'+open+'">'+
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>'+label+'</button>';
    const ipad=link('ipad-help','iPad 使用指引','<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11.5 18.5h1"/>');
    const archive=previous||incompatible?link('archive-help',incompatible?'本版存檔無法讀取，已保留原文':'舊版作品備份',
      '<rect x="2" y="4" width="20" height="5" rx="1.5"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9M10 13h4"/>',incompatible):'';
    return '<div class="home-help"><div class="help-links">'+ipad+archive+'</div>'+
      '<div id="ipad-help" hidden>建議使用 Safari 開啟遊戲，方便稍後使用 Gemini 及返回劇本。如果你正在使用掃碼器，請先轉到 Safari，再開始挑戰。'+
      row(btn('複製遊戲網址','url134','quiet'))+'</div>'+
      (archive?'<div id="archive-help" '+(incompatible?'':'hidden')+'>舊版選項式作品不能轉成新版自主創作。備份含個人資料，請私下保管，勿貼到 Gemini。'+
      row(previous?btn('下載舊版原始備份','previousSave','quiet'):'',
          incompatible?btn('下載本版原始備份','invalidSave','quiet'):'')+'</div>':'')+'</div>';
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('.help-links button');
    if(!link)return;
    const open=link.getAttribute('aria-expanded')!=='true';
    for(const item of link.parentElement.children){
      const active=open&&item===link;
      item.setAttribute('aria-expanded',String(active));
      $(item.getAttribute('aria-controls')).hidden=!active;
    }
  });
  function rawBackup(key){
    try{
      const raw=localStorage.getItem(key);
      if(raw===null)return notify('找不到存檔，請檢查原來的瀏覽器。');
      const url=URL.createObjectURL(new Blob([raw],{type:'text/plain;charset=utf-8'}));
      download(url,key+'-backup.txt');
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch{notify('未能讀取，請保留網站資料並請老師協助。')}
  }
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
  const levels = ['使者登記','序章','第一關','第二關','第三關','Gemini 修訂','成果輸出'];
  const pageLevel = {register:0,prologue:1,director:2,reward1:2,mission:3,reward2:3,choose:4,write:4,preview:4,ai:5,output:6};
  const chapters=['選擇故事情境','看穿楚王的用意','構思反擊策略','編寫人物對白','安排故事結局','我的劇本誕生了'];

  const speeches = [
    '晏子憑着過人的智慧，三次成功化解楚國的刁難，維護了齊國的尊嚴。',
    '假如楚王再次刁難晏子，他又會怎樣應對呢？',
    '本王現委託你成為小編劇，為晏子創作全新的第四幕！'
  ];
  const choices = [0,1,2,3,5];
  let state = null, atHome = true, toastTimer, audio, confirmAction, imageUrls = [];
  let exportSerial = 0;
  let lastChoice = -1, feedback = '', compare = false, soundPreference = false;
  // Compare the full last acknowledged bytes, including legacy saves without metadata.
  let base, serial=0, problem='', dirty=false, verified=false;
  const storage=$('storage');
  function warn(message){
    verified=false;
    if($('saved134')) $('saved134').hidden=true;
    if(message!==problem) notify(message);
    if(atHome&&screen.querySelector('.resume134'))screen.querySelector('.resume134').outerHTML=summary134();
    problem=message;
    storage.hidden=false;
    storage.innerHTML=escape(message)+' 請保留本頁，先備份。備份含個人資料，切勿貼到 Gemini。'+
      row(state?btn('複製本頁備份','backup'):'',btn('重試保存','retry134','quiet'),btn('讀取裝置進度','load134','quiet'));
  }
  function failed(error){
    warn(error.name==='QuotaExceededError'?'裝置空間不足，未能保存。':'未能核實存檔，請檢查瀏覽器儲存權限。');
    return false;
  }
  function conflict(){
    warn('另一分頁的進度有變，本頁不會覆寫它。');
    return false;
  }
  function decode(raw){
    const data=C.migrate(JSON.parse(raw));
    if(data?.schema!==3)throw Error('schema');
    if(!C.validSave(data))throw Error('invalid');
    if(data.page==='reflect'||(data.drafts[data.selected]?.extended&&
       (!Array.isArray(data.drafts[data.selected].accepted)||data.drafts[data.selected].accepted.length!==2)))throw Error('invalid');
    return data;
  }
  try{
    base=localStorage.getItem(KEY);
    if(base!==null){
      try{state=decode(base)}
      catch{incompatible=true;warn('無法讀取本版存檔，請先下載原始備份並請老師協助。')}
    }
    verified=!!state;
  }catch(error){base=undefined;failed(error)}
  function checkExternal(){
    if(incompatible)return;
    try{
      if(base!==undefined&&localStorage.getItem(KEY)!==base)conflict();
    }catch(error){failed(error)}
  }
  window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)checkExternal()});
  window.addEventListener('pageshow',checkExternal);
  window.addEventListener('focus',checkExternal);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkExternal()});
  // Older engines without Web Locks: a readwrite transaction on an empty
  // object store orders callbacks across tabs. No student data goes into it.
  function legacyLock(write){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(KEY+'-mutex',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('mutex');
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        try{
          const tx=db.transaction('mutex','readwrite');
          tx.onabort=()=>reject(tx.error||Error('lock'));
          tx.objectStore('mutex').get(0).onsuccess=()=>resolve(write());
        }catch(error){reject(error)}
        finally{db.close()}
      };
    }).catch(failed);
  }
  function save(clear=false){
    if(incompatible)return Promise.resolve(false);
    const ticket=++serial;
    dirty=true;verified=false;
    if($('saved134'))$('saved134').hidden=true;
    function write(){
      if(ticket!==serial)return false;
      try{
        const current=localStorage.getItem(KEY);
        if(base===undefined&&current===null)base=null;
        if(current!==base)return conflict();
        if(!state&&!clear)return false;
        const stamp={id:crypto.getRandomValues(new Uint32Array(4)).join('-'),time:Date.now()};
        const raw=clear?null:JSON.stringify({...state,checkpoint134:stamp});
        if(clear)localStorage.removeItem(KEY);
        else localStorage.setItem(KEY,raw);
        const stored=localStorage.getItem(KEY);
        if(stored!==raw){if(stored===current)return failed(Error('write'));return conflict()}
        base=raw;
        if(!clear)state.checkpoint134=stamp;
        dirty=false;verified=!clear;problem='';storage.hidden=true;
        if($('saved134'))$('saved134').hidden=clear;
        if(atHome&&!clear&&screen.querySelector('.resume134'))screen.querySelector('.resume134').outerHTML=summary134();
        return true;
      }catch(error){return failed(error)}
    }
    // Serialize the read / compare / write / verify block across same-origin tabs.
    try{
      if(navigator.locks)return navigator.locks.request(KEY,write).catch(failed);
      return legacyLock(write);
    }catch(error){return Promise.resolve(failed(error))}
  }
  function summary134(){
    if(!state)return '';
    const d=state.student,t=state.checkpoint134?.time;
    const owner=d.mode==='group'?'小組 '+d.group:'個人 '+(d.name||'尚未登記');
    const step=state.page==='ai'?'智慧書房 · '+[state.advice?'已記錄回覆':'取得 AI 建議','判斷建議','修訂劇本'][stageNo()-1]:levels[pageLevel[state.page]];
    return '<div class="resume134">'+escape([owner,state.draft.split('\n')[0],step].filter(Boolean).join(' · '))+
      '<br><small>'+(verified?(Number.isFinite(t)?'最近保存 '+escape(new Date(t).toLocaleString('zh-HK')):'已讀取舊存檔'):'本頁進度尚待核實')+'</small></div>';
  }
  async function gemini134(){
    const link=$('fallback134');
    link.hidden=true;
    // Reserve a tab during the tap. No external navigation until the lock completes.
    let tab;
    try{tab=window.open('about:blank','_blank');if(tab)tab.opener=null}catch{}
    if(!await save()){
      tab?.close();storage.scrollIntoView({block:'center'});return;
    }
    try{if(tab&&!tab.closed){tab.location.replace('https://gemini.google.com/');return}}catch{tab?.close()}
    link.hidden=false;
    link.scrollIntoView({block:'nearest'});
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
      <small>約 20 分鐘（不設時限） · 三個關卡</small>${state?.page==='ai'?'<p>已完成劇本初稿，AI 修訂尚未完成。</p>':state?.page==='output'?'<p>已完成 AI 修訂及全部學習活動。</p>':''}
      ${summary134()}
      ${incompatible?'':row(state ? btn('繼續創作','continue') : btn('開始遊戲','start'), state ? btn('開始新的挑戰','restart','quiet') : '')}
      ${homeHelp()}
      </div></section>
      <section class="home-path" aria-label="三個關卡">${[
        ['我是小導演','選出最合適的舞台提示。','導'],
        ['我是小晏子','看穿楚王的用意，找出回應。','智'],
        ['我是小編劇','寫作、修訂並製作成果卡。','筆']
      ].map(([heading,desc,seal],i) => `<article class="with-icon"><img class="path-icon" alt="" src="assets/badge-${medals[i]}.png?v=1.3.0"><div><h2>${heading}</h2><p class="muted">${desc}</p></div></article>`).join('')}</section>`;
  }
  const team=()=>state?.student?.mode==='group';
  function studentLabel(){
    const d=C.normalizeStudent(state.student);
    if(team())return [d.className,d.group,d.members.join('、')].filter(Boolean).join('　');
    return [d.className,d.name,d.number].filter(Boolean).join(' ');
  }
  const groupNames=Array.from({length:10},(_,i)=>'第'+(i+1)+'組');
  function groupForm(d){
    const custom=d.custom||!!d.group&&!groupNames.includes(d.group);
    return '<label class="field"><span>組別</span><select name="groupChoice" id="groupChoice"><option value="">選擇組別</option>'+
      groupNames.map(g=>'<option '+(!custom&&d.group===g?'selected':'')+'>'+g+'</option>').join('')+
      '<option value="other" '+(custom?'selected':'')+'>其他組別（自行輸入）</option></select></label>'+
      (custom?field('group','自訂組別',d.group,'',false,'maxlength="50"'):'')+
      '<h3>組員姓名</h3><small>至少兩位。未填寫的欄位不會列入作品。</small><div class="members">'+
      d.members.map((n,i)=>'<div><input name="member'+i+'" aria-label="組員 '+(i+1)+'" placeholder="組員 '+(i+1)+'" maxlength="40" autocomplete="off" value="'+escape(n)+'">'+
      '<button type="button" class="quiet" data-remove="'+i+'" aria-label="移除組員 '+(i+1)+'" '+(d.members.length<=2?'disabled':'')+'>−</button></div>').join('')+'</div>'+
      btn('＋ 新增組員','add-member','quiet');
  }
  function register(){
    const d=state.student;
    const modes=[['individual','個人挑戰','獨立思考，自行創作第四幕。','bamboo'],['group','小組挑戰','集思廣益，合力創作第四幕。','scroll']];
    const cards='<div class="modes">'+modes.map(([id,label,desc,img])=>'<button type="button" class="quiet" data-mode="'+id+'" aria-pressed="'+(d.mode===id)+'"><img src="assets/icon-'+img+'.png" alt=""><span><strong>'+label+'</strong>'+desc+'</span></button>').join('')+'</div>';
    return panel(title('使者登記','準備出發',team()?'共用一部 iPad，一起討論，由一位組員操作。':'選擇挑戰方式，填寫名冊。')+
      (state.resume?'':cards)+(d.mode?'<form id="registration" novalidate><fieldset><legend>班別</legend><div class="class-cards">'+C.classes.map(cls=>
        '<label><input type="radio" name="className" value="'+cls+'" '+(cls===d.className?'checked':'')+'><span>'+cls+'</span></label>').join('')+'</div></fieldset>'+
        (team()?groupForm(d):'<div class="form-grid">'+field('name','姓名',d.name,'',false,'required maxlength="40" autocomplete="off"')+
        field('number','學號',d.number,'輸入 1 至 99，例如 1 會顯示為 01。',false,'type="number" inputmode="numeric" min="1" max="99" step="1" required autocomplete="off"')+'</div>')+
        '<p class="identity-preview"><strong>名冊預覽</strong> <output id="student-preview">'+escape(studentLabel())+'</output></p>'+
        '<p class="error" id="form-error" role="alert"></p><button type="submit">確認身分・展開任務</button></form>':''),'registration');
  }
  function speech(who,lines,stage='',controls=''){
    return '<div class="speech" data-who="'+escape(who)+'"><b>'+escape(who)+'</b><i></i><i></i><i></i><i></i>'+
      (stage?'<small id="stage">'+escape(stage)+'</small>':'')+lines.map(text=>'<p>'+escape(text)+'</p>').join('')+controls+'</div>';
  }
  function prologue(){
    return '<section class="story palace-qi">'+title('序章','齊王的委託')+
      '<div class="standing character-0" role="img" aria-label="齊王"></div>'+
      speech('齊王',speeches,'','<div class="speech-controls">'+btn('接受委託','director')+'</div>')+'</section>';
  }
  function signature(){
    const d=state.student;
    return ['學習模式：小組挑戰','班別：'+d.className,'組別：'+d.group,'組員：'+d.members.join('、'),'完成狀態：已完成全部學習活動'].join('\n');
  }
  function appendix(){
    return ['劇本初稿',state.draft,'AI 建議',state.advice,'小組採納決定及原因',state.decision].join('\n\n');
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
    let content='';
    const character = speaker === '晏子' ? '2'+(solved?' confident':'') : '1'+(solved&&!isDirector?' awkward':'');
    const backdrop = isDirector && [1,2].includes(state.director[index]) ? 'gate-stage' : scene.title === '寒酸宴席' && !isDirector ? 'feast-stage' : 'palace-chu';

    if (!isDirector && index > 0) content += `<p class="muted">${L.steps.slice(0,index).map((s,i) => s+'：'+scene.steps[i][0]).join('<br>')}</p>`;
    content += `<div class="choices" aria-label="選擇最合適的答案">${state.orders[slot].map(n =>
      `<button type="button" class="choice option ${solved && n === 0 ? 'good' : lastChoice === n ? 'retry' : ''}" data-answer="${n}" ${solved ? 'disabled' : ''}>${options[n]}</button>`).join('')}</div>
      <p id="quiz-feedback" class="feedback" role="status">${solved ? '答對了！'+(isDirector?why:['楚王想讓齊國難堪。','這個想法抓住了楚王話中的矛盾。','晏子有禮地化解了刁難。'][index]) : feedback}</p>
      <details><summary>查看答題提示</summary><p>${hint}</p></details>`;
    if (solved) content += controls(btn(index === 2 ? '領取徽章' : isDirector ? '下一題' : '下一步','next'));
    return adventure({bg:isDirector?backdrop:'scene-'+state.mission,actor:character,name:speaker,
      stage:isDirector?'':scene.stage,line:isDirector?'（　　）'+question.line:scene.line,
      label:isDirector?'第一關 · 我是小導演　'+(index+1)+' / 3':'第二關 · 我是小晏子　'+(index+1)+' / 3',
      heading:isDirector?question.kind:L.steps[index],
      question:isDirector?question.context+'（教學仿作）':scene.title+' · 虛構延伸情境',body:content});
  }
  function reward(n) {
    return panel(title(n === 0 ? '第一關完成' : '第二關完成',(team()?escape(state.student.group)+'共同':'')+'獲得「'+L.badges[n]+'」') +
      collection(n) + '<p>'+(n === 0 ? '你能根據對白和處境，找出合適的舞台提示。' : '你用三個推理步驟，找到既機智又有禮的回應。')+'</p>' +
      row(btn(n === 0 ? '進入第二關' : '進入第三關',n === 0 ? 'mission' : 'choose')), 'reward');
  }
  function chapterHeader(index, desc) {
    return title('第三關 · 我是小編劇',chapters[index],desc)+
      `<div class="chapter-meter" aria-label="創作進度"><progress max="6" value="${index+1}"></progress><span>小任務 ${index+1} / 6</span></div>`;
  }
  const icons=['bamboo','scroll','vessel'];
  const medals=['director','envoy','ai-writer'];
  function collection(n){
    return '<div class="collection" aria-label="徽章收藏">'+L.badges.map((name,i)=>
      '<div class="'+(i===n?'unlock':state.badges.includes(name)?'earned':'locked')+'"><img alt="" src="assets/badge-'+medals[i]+'.png?v=1.3.0"><strong>'+name+'</strong><small>'+(state.badges.includes(name)?'已獲得':'尚未解鎖')+'</small></div>').join('')+'</div>';
  }
  function adventure({bg,actor,name,stage,line,label,heading,question,body}){
    return `<div class="journey">
      <section class="scene ${bg}">
        ${actor?'<div class="standing character-'+actor+'" aria-hidden="true"></div>':''}
        ${speech(name,[line],stage)}
      </section>
      <section class="task"><div class="eyebrow">${label}</div><h1 id="heading">${heading}</h1>
        <p id="question">${escape(question)}</p><div id="choices">${body}</div>
      </section></div>`;
  }
  function advance(label,action,back){
    return '<p id="form-error" class="error" role="alert"></p><button id="next" type="button" data-action="'+action+'">'+label+'　›</button>'+btn('‹　返回上一步',back,'back');
  }
  function choose(){
    const n=state.selected, s=W[n];
    return adventure({bg:n===null?'palace-chu':'scene-'+n,actor:'',name:'故事引子',
      line:s?.background||(n===5?'由你安排地點、刁難和反擊，創作全新的第四幕。':'楚王仍然不甘心，打算再次刁難晏子。這一次，晏子會遇到甚麼難題？'),
      label:'第三關 · 我是小編劇　1 / 6',heading:'第四幕，由你執筆',question:'',
      body:'<div class="chapters">'+W.map(s=>'<button class="chapter" data-scene="'+s.id+'" aria-pressed="'+(n===s.id)+'">'+art(s.id)+'<strong>'+s.title+'</strong><small>'+s.hook+'</small></button>').join('')+'</div><button class="create" data-scene="5" aria-pressed="'+(n===5)+'"><img src="assets/icon-scroll.png" alt="">自創劇情　展開空白卷軸</button>'+
(n===5?field('opening','新的刁難事件',activeFields().opening)+field('place','地點（可選）',activeFields().place,'預設楚國宮殿',false):'')+advance('確認情境','begin-writing','reward2')});
  }

  function field(id, label, value, hint = '', multiline = true, extra = '') {
    const attributes = `id="f-${id}" name="${id}" ${hint ? 'aria-describedby="hint-'+id+'"' : ''} ${extra}`;
    return `<label class="field"><span>${label}</span>${hint ? `<small id="hint-${id}">${hint}</small>` : ''}
      ${multiline ? `<textarea ${attributes} rows="3">${escape(value)}</textarea>` : `<input ${attributes} value="${escape(value)}">`}</label>`;
  }
  const activeFields=()=>state.drafts[state.selected];
  const scene=()=>W[state.selected];
  const ends=['感到尷尬，改變原來的安排。','無法反駁，只好作出讓步。','佩服晏子的機智，改變態度。','我有其他合理的結局。'];
  const own={label:'自創策略',q:'楚王想達到甚麼目的？他的做法有甚麼不合理的地方？晏子可以怎樣利用這一點反擊？',words:'道理、尊重、身分、禮節',frames:['既然……，……。','難道……嗎？','假如……，……。']};
  const custom={title:'自創劇情',actions:[],routes:[],words:'使者、招待、齊國、身分',frames:['先生……，怎麼……？','難道……嗎？'],endQ:'這件事最後怎樣解決？',endWords:'改口、讓步、尷尬'};
  const validInk=t=>C.hasText(t)&&!/[＿_□▢]|【填寫】/.test(t)&&!templates.some(f=>t.replace(/\s/g,'').includes(f));
  const templates=[...W,custom,own,...W.flatMap(x=>x.routes)].flatMap(x=>x.frames);
  function plan(d){
    const s=scene()||custom,r=s.routes.find(x=>x.id===d.direction)||own;
    return {s,r,intent:d.purpose==='own'?d.intent:s.intents?.[d.purpose],strategy:r===own?d.strategy||own.label:r.label};
  }
  function script(d){
    const s=scene(),stage=d.yanStage.trim();
    return ['第四幕　'+(s?.title||'自創劇情'),'地點：'+(d.place?.trim()||'楚國宮殿'),'登場人物：楚王、晏子','（幕啟。'+(s?.background||d.opening)+'）','楚王：'+d.kingLine,'晏子：'+(/^[（(].*[）)]$/s.test(stage)?stage:'（'+stage+'）')+d.yanLine,...(d.extended?['楚王：'+d.accepted[0],'晏子：'+d.accepted[1]]:[]),ending(d),'（幕下。）'].join('\n\n');
  }
  function whole(t){
    const lines=t.split('\n').map(x=>x.trim()).filter(Boolean);
    const kings=lines.filter(x=>/^楚王[：:]/.test(x));
    const parsed=read(t);
    return C.validateRevision(t)&&validInk(t)&&!parsed.pure&&kings.length>=2&&parsed.values.slice(0,5).every(validInk)&&(!activeFields().extended||parsed.extended&&parsed.values.slice(7).every(validInk))&&lines.some(x=>{
      const m=x.match(/^晏子[：:]\s*[（(]([^）)]+)[）)](.+)/s);return m&&validInk(m[1])&&validInk(m[2]);
    });
  }
  function logText(){
    const d=activeFields(),{s,intent,strategy}=plan(d);
    return ['V1.3 教學重構版　創作紀錄',team()?signature():'個人挑戰　'+studentLabel()+'\n完成狀態：已完成全部學習活動','故事情境：'+s.title+(scene()?'（系統提供背景）':'　'+d.opening),'構思方向（可選用錦囊）','楚王用意：'+intent,'反擊策略：'+strategy,'結局方向：'+ends[d.finish],'創作欄原文',...(d.extended?['楚王再次出招：'+d.accepted[0],'晏子進一步反擊：'+d.accepted[1]]:[]),'楚王對白：'+d.kingLine,'晏子舞台提示：'+d.yanStage,'晏子反擊：'+d.yanLine,'楚王反應：'+d.finalStage,'結局對白：'+(d.silent?'純舞台行動':d.finalLine),d.oldEnding?'RC1 結局原文：'+d.oldEnding:'','劇本初稿',state.draft,state.oldAdvice?'RC1 原建議與取捨（非完整回覆）\n'+[state.oldAdvice,state.oldDecision,state.oldRevision].join('\n'):'',state.oldAdvice===state.advice?'舊版建議':'Gemini 原始回覆',state.advice,'標題整理',sections().map((t,i)=>t?heads[i]+'：'+t:'').filter(Boolean).join('\n'),'學生整理：'+(state.note132||''),'修改位置：'+(labels[state.focus132]||'未指定'),'修改前／修改後',labels.map((l,i)=>i===5||i===6||i>6&&!d.extended?'':l+'：'+read(state.draft).values[i]+' → '+read(state.revision).values[i]).join('\n'),'採納決定及原因',state.decision,'最終劇本',state.revision].join('\n\n');
  }
  function option(id){
    const d=activeFields(),[key,value]=id.split(':');d[key]=value;save();render();
    if(key==='finish')$('f-finalStage')?.scrollIntoView({block:'nearest'});
  }
  window.visualViewport?.addEventListener('resize',()=>{
    if(document.activeElement?.matches('textarea,input'))document.activeElement.scrollIntoView({block:'center'});
  });
  function write(){
    const d=activeFields(),{s,r,intent,strategy}=plan(d),n=state.writingStep,k=n===3?3+(d.part||0):n===4?6:n;
    const cards=(key,items)=>items.map(([id,t],i)=>'<button class="choice" data-option="'+key+':'+id+'" aria-pressed="'+(d[key]===String(id))+'">'+(key==='direction'&&i<3?'<img alt="" src="assets/icon-'+icons[i]+'.png">':'')+'<span>'+escape(t)+'</span></button>').join('');
    const chips=(xs,target)=>[...new Set(xs)].map(w=>w.replaceAll('……','________')).map(w=>'<button type="button" class="quiet inkword" data-target-field="'+target+'" data-ink="'+escape(w)+'">'+escape(w)+'</button>').join('');
    if(n===4&&d.extending)return extension(d,chips);
    const kit=x=>'<details class="pouch"><summary>詞語錦囊</summary>'+chips(x.words.split('、'),k===2?'kingLine':'yanLine')+'<details><summary>句式錦囊</summary>不知道怎樣開口？試試以下句式，再用自己的話完成句子。你也可以不用這些句式，自行創作。'+chips(x.frames,k===2?'kingLine':'yanLine')+'</details></details>';
    const input=(id,label,hint='')=>field(id,label,d[id]||'',hint);
    let body='',line=s.background||d.opening,stage=s.title,name='旁白',actor='1',heading='',question='';
    if(k===1){
      heading='看穿楚王';question='互捉心理 · 楚王在想甚麼？他希望晏子有甚麼反應？晏子看出了甚麼？';
      body='<h2>楚王真正的用意是甚麼？</h2>'+(scene()?cards('purpose',[...s.intents.map((t,i)=>[i,t]),['own','我有其他想法']]):'')+(d.purpose==='own'?input('intent','寫下你的想法'):'');
    }else if(k===2){
      heading='楚王出招';question='思考錦囊 · 他會直接嘲笑晏子，還是假裝客氣，暗中諷刺他？';
      stage='楚王的用意';line=intent;body=demo()+input('kingLine','楚王會説甚麼？','寫下楚王用來刁難晏子的説話，試試表現他傲慢或輕蔑的態度。')+kit(s);
    }else if(k<6){
      name='楚王';stage='剛才的刁難';line=d.kingLine;actor='2 confident';
      if(k===3){
        heading='晏子反擊 · 找突破口';question=(team()?'一起討論，':'')+'像第二關一樣，找出楚王做法中的矛盾。';
        body=(scene()?cards('direction',[...s.routes.map(x=>[x.id,x.label]),['own','自創策略']]):'')+(d.direction?'<p>'+escape(r.q)+'</p>'+(r===own?input('strategy','自己的策略',scene()?'可簡短記下想法。':'寫下你想到的突破口。'):''):'');
      }else if(k===4){
        heading='任務一：晏子會怎樣演？';question='寫下晏子的動作、神態或語氣。這裏不用寫他説的話。';
        body=demo()+cue('yanStage','舞台提示 · 選擇適合當時情境的描寫，不必三種都用。',d.yanStage,'寫下晏子的動作、神態或語氣……')+'<details class="pouch"><summary>詞語錦囊 · 動作、神態、語氣</summary>'+Object.entries({動作:[...s.actions,'拱手','抬起頭','整理衣袖','輕輕搖頭','站在原地','打量眼前的物件'],神態:['微微一笑','神色自若','若有所思','面帶笑容','神情嚴肅'],語氣:['不慌不忙地','從容地','恭敬地','平靜地','意味深長地']}).map(([a,b])=>'<h3>'+a+'</h3>'+chips(b,'yanStage')).join('')+'</details>';
      }else{
        heading='任務二：晏子會説甚麼？';question='思考錦囊 · '+strategy+'　'+r.q;
        body=input('yanLine',team()?'一起討論，寫出你們的反擊對白。':'寫出你的反擊對白。','運用剛才想到的反擊方法，寫下晏子的説話，令楚王難以反駁。注意使者身分及説話態度。')+kit({...r,words:r.words+'、大王、臣、貴國、敝國'});
      }
    }else{
      heading='故事落幕';stage=d.yanStage;line=d.yanLine;name='晏子';actor='1';question='聽完晏子的反擊，楚王會如何收場？';
      body=(d.finish===undefined?cards('finish',ends.map((t,i)=>[i,t])):'<details><summary>'+ends[d.finish]+'　更改方向</summary>'+cards('finish',ends.map((t,i)=>[i,t]))+'</details>')+(d.finish!==undefined?finishFields(d,s,chips,input):'');
    }
    return adventure({bg:scene()?'scene-'+s.id:'palace-chu',actor,name,line,stage,label:'第三關 · '+s.title+'　'+(n+1)+' / 6',heading:escape(heading),question,body:body+(k>=4?'<div class="lesson132" aria-live="polite" id="turn132">'+liveTurn(d,k===6)+'</div>':'')+(k===4?'<details><summary>思考錦囊 · '+escape(strategy)+'</summary>'+escape(r.q)+'<br>'+r.words+'<br>'+r.frames.join('<br>').replaceAll('……','________')+'</details>':'')+advance(k===6?(d.extended?'編劇審稿 · 延伸劇本':'編劇審稿'):'下一步','writing-next','writing-prev')+(k===6&&d.finish!==undefined?'<div class="extra133">'+btn(d.extended?'再編輯延伸交鋒':'讓劇情更精彩','extend','quiet')+(d.extended?btn('改用基本劇本，保留延伸內容','use-basic','quiet'):'<small>假如楚王仍然不肯認輸呢？試試加入多一次人物交鋒。</small>')+'</div>':'')+'<details><summary>即時劇本預覽</summary><div id="live">'+manuscript(script(d))+'</div></details>'});
  }
  function moveInk(by,skip=false){
    const d=activeFields(),n=state.writingStep,{intent}=plan(d);
    if(by>0){
      const problem=basicIssue(d,n);if(problem){$('form-error').textContent=problem;$('form-error').scrollIntoView({block:'nearest'});return;}
    }
    if(by>0&&n===2)state.demoSeen=true;
    if(by>0&&!skip&&((n===3&&d.part===1)||n===4)&&/(?:說|説|問|回答|晏子|楚王)\s*[：:]\s*\S/.test(n===4?d.finalStage:d.yanStage))
      return openDialog('看看舞台提示','你的舞台提示好像包含了人物説的話。試試將説話內容放進下方的對白欄。'+row(btn('返回檢查','close','quiet'),btn('繼續創作','allow132')));
    if(n===1&&by<0)return navigate('choose');
    if(n===4&&by>0){
      const base=script(d);
      if(d.base!==base){
        if(d.preview&&d.preview!==d.base){
          if(!confirm('要先備份進階編輯稿，再按新內容整理劇本嗎？'))return;
          (d.backups??=[]).push(d.preview);
        }
        d.base=base;d.preview=d.manualCast?review.setCast(base,review.names(d.manualCast)):base;
        d.verify=!!d.manualCast||/侍從|大臣|宮女|衛士/.test(base);
      }
      state.draft=d.preview;return navigate('preview');
    }
    if(n===3&&(d.part||0)+by>=0&&(d.part||0)+by<=2)d.part=(d.part||0)+by;
    else{state.writingStep+=by;d.part=by<0?2:0}
    navigate('write');
  }


  function manuscript(t){
    let n=0;
    return t.split('\n').map(row=>{
      if(!row.trim())return '';
      n++;
      if(n===1)return '<h1>'+escape(row)+'</h1>';
      if(n<4)return '<div class="meta">'+escape(row)+'</div>';
      const m=/^([^：（(]{1,25}[：:])([（(][^）)]*[）)])?(.*)$/.exec(row);
      if(!m)return '<p class="direction">'+escape(row)+'</p>';
      return '<p class="turn"><b class="'+(m[1].startsWith('楚王')?'king':'')+'">'+escape(m[1])+'</b><em>'+escape(m[2])+'</em>'+escape(m[3])+'</p>';
    }).join('');
  }
  function preview(){
    const d=activeFields();
    return '<div class="desk"><article class="folio"><div class="eyebrow">編劇審稿 · 6 / 6　'+(d.extended?'延伸劇本':'基本劇本')+'</div><div id="reading">'+manuscript(state.draft)+'</div><div id="editing" hidden>'+field('draft','我的第四幕',state.draft,'',true,'class="long"')+btn('完成修改','read-script')+'</div></article>'+
      '<aside class="audit"><h2>審稿提示</h2><ol><li>人物 · 楚王及晏子的說話符合他們的性格嗎？</li><li>劇本 · 舞台提示能幫助演員知道怎樣演繹人物嗎？</li><li>情節 · 楚王的刁難、晏子的反擊及結局能互相配合嗎？</li></ol>'+
      (d.verify?'<p class="notice">你修改了文字，請在進階編劇工具核對登場人物。只在對白中被提及的人不用列入。</p>':'')+
      '<details id="tools"><summary>進階編劇工具</summary>'+row(btn('修改名稱及地點','meta','quiet'),btn('核對登場人物','cast','quiet'),btn('增刪及排列段落','segments','quiet'),btn('修改全文','edit-script','quiet'))+
      (d.backups?.length?'<details><summary>先前創作及還原</summary>'+d.backups.map((t,i)=>pre(t)+'<button data-restore="'+i+'">還原這一稿</button>').join('')+'</details>':'')+'</details>'+
      '<p id="form-error" class="error" role="alert"></p>'+controls(btn('已閲讀劇本，進入智慧書房','ai'),btn('修改結局或版本','writing-last','quiet'))+'</aside></div>';
  }

  function commit(text){
    const d=activeFields();
    if(text!==state.draft){
      (d.backups??=[]).push(state.draft);
      review.update(d,text);state.draft=text;
    }
    save();render();
  }
  function segments(){
    if(!C.revisedParts(currentText())||!currentText().includes('幕下'))return notify('請先在全文補回幕名、地點、登場人物及幕下。');
    const {rows,ids}=review.parts(currentText());
    openDialog('安排劇本段落',row(btn('新增人物對白','add-line'),btn('新增舞台提示','add-stage'))+
      ids.map((at,i)=>'<p>'+escape(rows[at])+'</p>'+row(...['上移','下移','刪除'].map((label,j)=>'<button class="quiet" data-move="'+i+','+[-1,1,0][j]+'" '+((j===0&&!i)||(j===1&&i===ids.length-1)?'disabled':'')+'>'+label+'</button>'))).join(''));
  }
  function addPart(spoken){
    openDialog(spoken?'新增人物對白':'新增舞台提示',(spoken?field('speaker','人物（可選擇或自行填寫）','','',false,'list="actors"')+'<datalist id="actors">'+review.names([...review.cast(currentText()),'侍從'].join('、')).map(n=>'<option value="'+escape(n)+'"></option>').join('')+'</datalist>':'')+
      field('action','舞台提示','','',false)+(spoken?field('speech','對白',''):'')+'<p class="error" id="problem"></p>'+btn('加入劇本','append'));
  }


  const verdicts=['採納','部分採納','不採納'];
  function reasons(){
    const list=state.verdict==='不採納'?['原來的內容更符合人物性格。','AI 的建議不符合我的劇情。','原來的表達已經足夠清楚。']:['能令人物對白更生動。','能令故事情節更合理。','能令晏子的反擊更機智。','能令文字表達更清楚。'];
    return [...list,...(state.verdict==='不採納'?[]:['能分清舞台提示和人物對白。','能使結局回應前文。']),'其他原因（自行填寫）'];
  }
  const steps=['取得建議','判斷建議','修訂劇本'];
  let editing=-1, paragraphs=[];
  const stageNo=()=>[1,2,3].includes(state.study)?state.study:1;
  function decisionPanel(){
    const icons=['scroll','bamboo','vessel'];
    const cards=verdicts.map((t,i)=>'<button class="judgment" data-verdict="'+i+'" aria-pressed="'+(state.verdict===t)+'"><img src="assets/icon-'+icons[i]+'.png" alt=""><strong>'+['認同，我會修改。','部分認同，我會按需要修改。','不認同，我有自己的理由。'][i]+'</strong></button>').join('');
    const options=reasons().map((t,i)=>'<button class="choice" data-reason="'+i+'" aria-pressed="'+(state.reason===t)+'">'+t+'</button>').join('');
    return '<div class="judgments">'+cards+'</div>'+(state.verdict?'<h3>選一個原因，進入修訂</h3><div class="reason-list">'+options+'</div>'+
      (state.reason===reasons().at(-1)?field('ownReason','我的原因',state.ownReason||'','',false):''):'');
  }
  function decisionText(){
    const reason=state.reason===reasons().at(-1)?state.ownReason:state.reason;
    return state.verdict&&C.valid(reason)?state.verdict+'：'+reason:'';
  }
  const {heads,labels,parse,read,locate,norm}=coach;
  const demo=()=>'<details class="lesson132" '+(!state.demoSeen?'open':'')+'><summary>舞台提示＝怎樣演　對白＝説甚麼</summary><b>正確例子</b>　老師：<em>（皺着眉頭，嚴肅地）</em>你為甚麼遲到？<br>括號內是神態及語氣，括號外是説話。<br><b>需要改善</b>　老師：（皺着眉頭説：你為甚麼遲到？）<br>人物説的話不應全部放進舞台提示內。</details>';
  const strip=s=>s.trim().replace(/^[（(]([\s\S]*)[）)]$/,'$1');
  const ending=d=>'楚王：（'+strip(d.finalStage)+'）'+d.finalLine;
  const cue=(key,title,value,ph)=>'<div class="cue132">'+field(key,title,value,'',true,'placeholder="'+ph+'"')+'</div>';
  function liveTurn(d,last){
    const who=last?'楚王':'晏子',act=strip(last?d.finalStage:d.yanStage)||'怎樣演',words=(last?d.finalLine:d.yanLine)||'説甚麼';
    return '<strong>即時預覽</strong><div>'+(last&&d.silent?'<em>（楚王'+escape(act)+'）</em>':who+'：<em>（'+escape(act)+'）</em>'+escape(words))+'</div><small>舞台提示：怎樣演。　人物對白：説甚麼。</small>';
  }
  function finishFields(d,s,chips,input){
    return (d.wasSilent?'<p class="notice">已保留舊版舞台提示。新版須補寫楚王最後的對白。</p>'+(d.hiddenLine?'<details><summary>舊版暫存對白</summary>'+pre(d.hiddenLine)+'</details>':''):'')+(d.oldEnding?'<aside class="lesson132">RC1 結局原文，請核對並自行分欄。'+pre(d.oldEnding)+'</aside>':'')+
    cue('finalStage','楚王有甚麼反應？',d.finalStage,'聽完晏子的反擊後，楚王的動作、神態或語氣有甚麼改變？')+
    input('finalLine','楚王最後會説甚麼？','想一想，楚王會怎樣回應晏子，令這件事告一段落？')+
    '<details class="pouch"><summary>思考錦囊 · 詞語錦囊</summary>楚王還能反駁晏子嗎？楚王會否改變原來的安排？楚王對晏子的態度有甚麼改變？<br>'+s.endQ+'<br>'+chips([...s.endWords.split('、'),'神色尷尬','輕輕搖頭'],'finalStage')+'</details>';
  }
  const sections=()=>state.parsed||parse(state.advice);
  function adviceCards(){
    const p=sections(),missing=p.some(x=>!x);
    const card=(title,t,open)=>t?'<details class="lesson132" '+(open?'open':'')+'><summary>'+title+'</summary><div>'+escape(t)+'</div></details>':'';
    return (missing?'<p>只整理到部分標題或未能辨識。請從原文找出建議，自行選擇修改位置。</p>':'')+
    card('我做得好的地方',p[0],false)+card('找一找 · AI 建議我改善甚麼？',[p[1],p[2]].filter(Boolean).join('\n'),true)+
    card('想一想 · 為甚麼要改？',p[3],true)+card('可以怎樣改？',p[4],true)+card('修改錦囊',p[5],false)+
    card(state.oldAdvice===state.advice?'RC1 建議紀錄':'查看原始回覆',state.advice,!p.some(Boolean))+
    (missing?field('note132','我的整理（選填）',state.note132||'','',false):'');
  }
  function selector(){
    return '<label class="field"><span>我要修改 · 可更改位置</span><select name="focus132"><option value="-1">請自行選擇位置</option>'+labels.map((l,i)=>i>=7&&!read(state.draft).extended?'':'<option value="'+i+'" '+(state.focus132===i?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
  }
  const keys132=i=>i>=7?[i]:i===0?[0]:i===1||i===2?[1,2]:i>=3&&i<=5?[3,4]:[];
  const changed=()=>{
    const a=read(state.draft),b=read(state.revision),i=state.focus132;
    if(i===6)return norm(state.draft.replace(/[（）：]/g,''))!==norm(state.revision.replace(/[（）：]/g,''));
    return keys132(i).some(k=>norm(a.values[k])!==norm(b.values[k]));
  };
  function compare132(){
    const i=state.focus132,a=read(state.draft),b=read(state.revision),index=i>=7?i-4:i===0?0:i<3?1:2;
    const row=d=>d.rows[d.ids[index]]||'';
    return '<b>比一比</b><div class="pair132">'+[a,b].map((d,j)=>'<div><strong>修改'+(j?'後':'前')+'</strong><br>'+escape(i===6?d.rows.join('\n'):row(d))+'</div>').join('')+'</div>比較一下：你的新寫法有沒有解決剛才的問題？'+(i===1?'現在能清楚分辨人物怎樣演和説甚麼嗎？':i===2?'反擊更合理、有説服力嗎？':i>=3&&i<=5?'結局更能回應前文嗎？':'説話符合人物身分嗎？');
  }
  function paper(){
    const i=state.focus132,d=read(state.revision),a=read(state.draft),p=sections();
    const help='<div class="lesson132"><b>AI 建議</b>　'+escape(p[4]||state.note132||state.advice)+(p[5]?'<br><b>修改錦囊</b>　'+escape(p[5]):'')+'</div>';
    if(editing==='all')return help+field('revision','修改全文',state.revision,'保留劇本格式。',true,'class="long"')+btn('完成修改','finish-edit');
    const tools='<details class="extras"><summary>進階編劇工具</summary>'+row(btn('修改全文','toggle-full','quiet'),btn('核對登場人物','cast','quiet'),btn('增刪及排列段落','segments','quiet'))+(state.revisionHistory||[]).map((t,k)=>'<button data-undo="'+k+'">還原修訂 '+(k+1)+'</button>').join('')+'</details>';
    const full='<details><summary>完整劇本預覽</summary><div id="full132">'+manuscript(state.revision)+'</div></details>';
    if(state.verdict==='不採納')return help+'<p>可保留原稿。AI 是否誤解了意思？建議符合人物性格及劇情嗎？原來的寫法是否已合理？</p>'+pre(state.decision)+full+tools;
    return selector()+help+(i>=0?((i===6||!d.ok)?btn('修改其他內容 · 全文','toggle-full'):'<b>修改前</b>　'+escape(a.values[i]||a.rows[a.ids[2]])+'<h3>改一改 · 試試用自己的話修改</h3>'+keys132(i).map(k=>[1,3].includes(k)?cue('rev'+k,labels[k],d.values[k],'怎樣演'):field('rev'+k,labels[k],d.values[k],k===4?'請保留最後的對白。':'')).join(''))+'<div class="lesson132" id="pair132">'+compare132()+'</div>':'')+full+tools;
  }
  const prompts133=[[["堅持衣着能反映身分。","質疑衣着簡樸的人是否有才能。"],["外表與才能是否有必然關係？","以貌取人可能帶來甚麼後果？","國君應如何識別有才能的人？"]],[["聲稱食物多寡並不重要。","認為晏子不應計較宴席安排。"],["款待使者的態度反映甚麼？","使者受到的待遇與兩國關係有甚麼關係？"]],[["認為晏子不應計較椅子的好壞。","聲稱座位安排只是小事。"],["晏子代表的是自己還是齊國？","款待使者的方式反映甚麼態度？","個人待遇與國家尊嚴有甚麼關係？"]],[["聲稱禮物價值並不重要。","否認自己有意怠慢晏子。"],["禮物的價值與送禮的誠意有甚麼分別？","送禮的態度可以反映甚麼？","兩國交往為甚麼需要互相尊重？"]]];
  const errors133={direction:'請先選擇一個方向，或寫下自己的想法。',stage:'請寫下人物的動作、神態或語氣。',line:'請寫下人物説的話。',gap:'你的句子還有未完成的空位，請用自己的話補充。',bits:'試試運用這些詞語，組織成角色會説的話。'};
  function issue(value,type){
    const t=(value||'').trim();
    if(/[＿_□▢]|【填寫】/.test(t)||templates.some(f=>t.replace(/\s/g,'').includes(f)))return errors133.gap;
    if(!C.hasText(t))return errors133[type];
    if(type==='line'){
      const {s,r}=plan(activeFields());
      const vocab=new Set((s.words+'、'+r.words+'、大王、臣、貴國、敝國、可是、何況、假如、難道、豈非、然而、反而、所以、身分、尊重、理由、後果').split('、'));
      const pieces=t.split(/[\s\p{P}]+/u).filter(Boolean);
      const fragments=w=>{
        const offsets=new Set([0]);
        for(const pos of offsets)for(const term of vocab)if(term&&w.startsWith(term,pos))offsets.add(pos+term.length);
        return offsets.has(w.length);
      };
      if(pieces.length&&pieces.every(fragments)&&!/[！？?!。]$/.test(t))return errors133.bits;
    }
    return '';
  }
  function basicIssue(d,n){
    const {intent}=plan(d);
    if(n===1)return issue(intent,'direction');
    if(n===2)return issue(d.kingLine,'line');
    if(n===3)return !d.part?issue(d.direction==='own'&&!scene()?d.strategy:d.direction,'direction'):d.part===1?issue(d.yanStage,'stage'):issue(d.yanLine,'line');
    if(d.finish===undefined)return errors133.direction;
    return issue(d.finalStage,'stage')||issue(d.finalLine,'line');
  }
  function extension(d,chips){
    const [king,yan]=prompts133[state.selected]||[['否認做法有問題。','再次嘲笑晏子。','為自己的行為找藉口。'],['楚王的説法有甚麼不合理之處？','可以補充甚麼理據或後果？怎樣保持使者的禮貌？']];
    const slot=(key,title,q,points,words)=>field(key,title,d[key]||'',q)+'<details class="pouch"><summary>思考錦囊 · 詞語錦囊</summary>'+points.map(t=>'<p>'+t+'</p>').join('')+chips(words,key)+'</details>';
    return adventure({bg:scene()?'scene-'+state.selected:'palace-chu',actor:'2 confident',name:'晏子',line:d.yanLine,stage:'楚王：'+d.kingLine,label:'第三關 · '+(scene()?.title||'自創劇情')+'　延伸創作',heading:'讓劇情更精彩',question:'接着第一次交鋒，想想楚王還會提出甚麼質疑。',
      body:slot('againKing','楚王再次出招','楚王不願認輸，他會怎樣回應晏子？',king,['可是','難道','何況'])+
      slot('againYan','晏子進一步反擊','晏子可以補充甚麼新理據，令楚王難以反駁？',yan,['大王','臣','假如','豈非'])+
      '<div class="lesson132" id="duel">'+duel(d)+'</div><p>加入新的交鋒後，再看看原有結局是否仍然合理。</p>'+
      advance('採用延伸劇本，編劇審稿','use-extra','leave-extra')+btn('使用基本劇本，暫存延伸內容','use-basic','quiet')});
  }
  function duel(d){
    return '即時預覽<br>楚王：'+escape(d.againKing||'…')+'<br>晏子：'+escape(d.againYan||'…')+'<br>'+escape(ending(d));
  }
  function selectVersion(use){
    const d=activeFields();
    if(use){
      const msg=issue(d.againKing,'line')||issue(d.againYan,'line');
      if(msg){$('form-error').textContent=msg;$('form-error').scrollIntoView({block:'nearest'});return;}
      d.accepted=[d.againKing,d.againYan];
    }
    d.extended=use;d.extending=false;save();moveInk(1,true);
  }
  const medalNotes=['刻畫人物','分析與反擊','創作與修訂'];
  function awards(){
    return '<div class="awards133">'+L.badges.map((t,i)=>'<div><img src="assets/badge-'+medals[i]+'.png?v=1.3.0" alt="'+t+'"><strong>'+t+'</strong><small>'+medalNotes[i]+'</small></div>').join('')+'</div>';
  }


  function ai(){
    const step=stageNo(),parts=C.revisedParts(state.revision)||C.revisedParts(state.draft)||[];
    const guide=team()?['一起閱讀 Gemini 的回覆，貼上完整回覆。','你們認同 AI 的建議嗎？一起決定取捨。',state.verdict==='不採納'?'你們可以保留原稿。請一起讀一遍。':'合力修改你們的劇本。先看看原句。'][step-1]:['把指令貼到 Gemini，帶回一項能讓劇本更好的建議。','這項建議適合你的故事嗎？由你決定取捨。',state.verdict==='不採納'?'你可以保留原稿。讀一遍，看看演員能否照着演出。':'找出原句，用自己的話修改，再比較前後。'][step-1];
    const nav=steps.map((t,i)=>'<button data-step="'+(i+1)+'" '+(i+1>step?'disabled':i+1===step?'aria-current="step"':'')+'><span>'+(i+1<step?'✓':i+1)+'</span>'+t+'</button>').join('');
    const left='<section class="scene palace-qi"><div class="bookplate"><small>第四幕</small><strong>'+escape(parts[0])+'</strong><span>'+escape(parts[1])+'　·　'+escape(parts[2])+'</span></div><div aria-hidden="true" class="standing character-2 confident"></div>'+speech('晏子',[guide])+'</section>';
    let body='',main='';
    if(step===1){
      body='<div class="send">'+btn('複製審稿指令','prompt')+btn('前往 Gemini ↗','gemini134','quiet')+'</div>'+
        '<div class="tip134"><small id="saved134" '+(verified?'':'hidden')+'>劇本已保存於此裝置。</small><div hidden id="fallback134">未能開新分頁。請保留本頁，在 Safari 另開分頁輸入 gemini.google.com。</div>取得 Gemini 的建議後，請複製完整回覆，再返回原來的遊戲分頁。'+
        '<details><summary>找不到原來的遊戲？</summary>查看 Safari 分頁，或在同一瀏覽器及儲存環境重開原網址，按「繼續創作」。重新掃碼或轉用其他瀏覽器未必讀到進度。轉換前請用「進度管理」複製備份，到新環境還原。</details></div>'+
        '<details><summary>查看完整 AI 指令</summary>'+pre(C.prompt(state.draft,state.student))+'</details>'+
        '<p class="privacy">若 AI 代寫答案，請先理解建議，再自行修改，切勿照抄。送出前，請核對指令中沒有'+(team()?'任何組員姓名、組別、':'姓名、')+'班別、學號或其他個人資料。</p>'+
        (state.rc2Backup?'<details><summary>舊版初稿及修訂備份 · 請核對建議是否仍適用</summary>'+pre(Object.values(state.rc2Backup).join('\n\n'))+'</details>':'')+field('advice','Gemini 完整回覆',''+state.advice,'複製 Gemini 的完整回覆，貼到下方，看看 AI 建議你怎樣改善劇本。')+'<small>劇本初稿已完成，AI 修訂尚未完成。</small>';
      main=btn('判斷這項建議　›','study-next');
    }else{
      body=step===2?adviceCards()+selector()+'<small>AI 有時會直接給出答案。試試先理解它的建議，再用自己的話修改，不要只把答案抄進劇本。</small>':'';
      if(step===2){
        body+='<div id="decision-panel">'+decisionPanel()+'</div>'+(state.previousDecision?'<details><summary>舊版取捨紀錄</summary>'+pre(state.previousDecision)+'</details>':'');
        main='<div id="reason-next">'+reasonNext()+'</div>';
      }else{
        body+='<div id="revision-editor">'+paper()+'</div>';
        main=btn('完成修訂，領取成果卡','check-ai');
      }
    }
    return '<div class="journey study phase-'+step+'">'+left+'<section class="task"><div class="study-title"><h1>金牌編劇・智慧書房</h1></div><nav class="study-nav" aria-label="智慧書房進度">'+nav+'</nav><h2>'+['取得 AI 建議','判斷 AI 建議','修訂劇本'][step-1]+'</h2>'+body+
      '<div class="study-actions"><p class="error" id="form-error" role="alert"></p>'+row(step>1?btn('‹ 返回','study-back','back'):'',btn('稍後繼續','pause','back'),main)+'</div></section></div>';
  }
  function reasonNext(){
    return state.reason?btn('修訂劇本　›','study-next'):'';
  }
  function switchStudy(n){
    if(n===2&&stageNo()===1){state.parsed=parse(state.advice);state.focus132??=locate(state.parsed,state.draft)}
    editing=-1;state.study=n;save();render(true);
  }
  function remember(){
    const history=state.revisionHistory??=[];
    if(history.at(-1)!==state.revision)history.push(state.revision);
  }
  function showEditor(index){
    if(index!==-1)remember();
    const previous=editing;
    editing=index;
    $('revision-editor').innerHTML=paper();
    delete $('revision-editor').baseText;const input=$('revision-editor').querySelector('textarea');
    if(input){input.focus({preventScroll:true});input.scrollIntoView({block:'center'});}
    else if(typeof previous==='number')$('row-'+previous)?.scrollIntoView({block:'nearest'});
    else window.scrollTo(0,0);
  }
  function currentText(){return state.page==='ai'?state.revision:state.draft}
  function updateText(text){
    if(state.page!=='ai')return commit(text);
    remember();state.revision=text;editing=-1;save();render();
  }

  function hasAdvice(){
    return C.hasText(state.advice)&&!/^(沒有|未取得|未有|暫無|沒有建議|未收到)[。！]?$/.test(state.advice.trim());
  }


  function resultSections() {
    const [name, place, cast] = C.revisedParts(state.revision) || [activeFields().title,activeFields().place,activeFields().cast];
    return { name, place, cast, body:C.finalScriptBody(state.revision) };
  }
  function record() {
    if(team())return [C.name,'金牌編劇',signature(),state.badges.join('、'),'最終劇本',state.revision].join('\n\n');
    return `《${C.name}》\n金牌編劇\n使者：${studentLabel()}\n徽章：${state.badges.join('、')}\n\n`+
      state.revision;
  }
  function output() {
    const result = resultSections();
    const scriptBlocks = result.body.split(/\n+/).map(block => {
      const spoken = /^([^：（(]{1,25})\s*[：:]\s*([\s\S]*)$/.exec(block.trim());
      return spoken ? `<div class="script-turn"><strong class="${spoken[1]==='晏子'?'envoy':''}">${escape(spoken[1])}</strong><p>${escape(spoken[2])}</p></div>`
        : `<p class="script-direction">${escape(block)}</p>`;
    }).join('');
    const downloads=`      ${row(btn('下載 Padlet 圖片','png'),btn('下載 A4 PDF','pdf','quiet'))}
      <details class="secondary-exports"><summary>更多劇本選項</summary>${row(btn('下載創作紀錄（含 AI 建議）','download-log','quiet'),btn('複製劇本','copy-record','quiet'),btn('下載劇本文字檔','download-record','quiet'),btn(compare ? '收起劇本比較' : '比較初稿與終稿','compare','quiet'))}</details>
`;
    return panel('<div class="no-print">'+title('三枚徽章已集齊',team()?'恭喜'+escape(state.student.group)+'！你們成為金牌編劇！':'恭喜你成為金牌編劇！')+awards()+'<h3 style="text-align:center">第四幕，由'+(team()?'你們':'你')+'執筆。</h3></div>'+`
      <article id="result-card" class="playbill">
      <header class="playbill-cover"><p>${C.name}</p><h2>第四幕　${escape(result.name)}</h2></header>
      <dl class="playbill-meta"><div><dt>${team()?'共同創作':'使者'}</dt><dd style="white-space:pre-wrap;overflow-wrap:anywhere">${escape(team()?signature():studentLabel())}</dd></div><div><dt>地點</dt><dd>${escape(result.place)}</dd></div><div><dt>登場人物</dt><dd>${escape(result.cast)}</dd></div></dl>
      <section class="playbill-script" aria-label="劇本正文">${scriptBlocks}</section>
      <div class="playbill-awards">${awards()}</div></article><div class="no-print">${downloads}</div>
      ${compare ? '<section id="comparison" class="no-print" tabindex="-1"><h2>劇本比較</h2><div class="compare"><div><h3>初稿</h3>'+pre(state.draft)+'</div><div><h3>終稿</h3>'+pre(state.revision)+'</div></div></section>' : ''}`, 'wide');
  }
  function render(focus = false) {
    const target = atHome ? 'home' : state.page;
    if(target!=='ai')editing=-1;
    const pages = {home,register,prologue,director:()=>quiz(true),reward1:()=>reward(0),mission:()=>quiz(false),
      reward2:()=>reward(1),choose,write,preview,ai,output};
    const stage = pageLevel[target];
    const completed = target === 'output' ? levels.length : stage;
    const current=target==='director'?state.first+1:target==='mission'?state.second+1:target==='choose'?1:target==='write'?state.writingStep+1:target==='preview'?6:0;
    $('progress').innerHTML=atHome?'':'<div class="trail"><b>'+levels[stage]+(current?'　'+current+' / '+(stage===4?6:3):'')+'</b><div>'+levels.map((l,i)=>'<i title="'+l+'" class="'+(i<completed?'done':i===stage?'now':'')+'">'+(i<completed?'✓':'')+'</i>').join('')+'</div></div>';

    $('sound').textContent = (state?.sound ?? soundPreference) ? '音效開' : '音效關';
    $('sound').setAttribute('aria-pressed', String(!!(state?.sound ?? soundPreference)));
    screen.innerHTML = pages[target]();
    screen.querySelectorAll('textarea[name^=rev],textarea[name=yanStage],textarea[name=yanLine],textarea[name=finalStage],textarea[name=finalLine]').forEach(grow132);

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
    const heading = pdf ? ' A4 PDF' : 'Padlet 劇本圖片';
    imageUrls.forEach(url => URL.revokeObjectURL(url));
    imageUrls = [];
    const card = resultSections(), owner = studentLabel(), earned = state.badges.join('　·　');
    openDialog(heading,'<p>正在製作劇本。</p>');
    const icons133=await Promise.all(medals.map(m=>loadArtwork('assets/badge-'+m+'.png?v=1.3.0')));
    if(icons133.some(v=>!v))return openDialog(heading,'徽章圖片未載入，請檢查連線後再試。');
    const cover = location.protocol === 'file:' ? null : await Promise.race([loadArtwork('assets/cover.jpg'),new Promise(ok=>setTimeout(()=>ok(null),2500))]);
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
      ['第四幕　'+card.name,60,'#fff8e9',true,60],
      [team()?signature()+'\n最終劇本':'使者：'+owner,34,'#245044',true,7],
      ['地點：'+card.place+'　登場人物：'+card.cast,34,'#413b31',false,42],
      [card.body,41,'#282c25',false,0]
    ];
    
    const pages=[[]];
    let y=95;
    for(const [text,size,color,bold,gap] of sections){
      ctx.font=font(size,bold);
      const dy=size*1.46;
      function push(line){
        if(y+dy>height-180){pages.push([]);y=95}
        if(!line&&y===95)return;
        pages.at(-1).push({line,size,color,bold,y});
        y+=line?dy:dy*.45;
      }
      for(const p of text.split('\n')){
        let line='';
        for(const ch of p){
          if(ctx.measureText(line+ch).width>width-2*inset-50){
            if('，。！？、：）」'.includes(ch)){push(line+ch);line='';continue}
            push(line);line='';
          }
          line+=ch;
        }
        if(line||!p)push(line);
      }
      y+=gap;
    }
    try{
      const blobs=[];
      for(const [i,items] of pages.entries()){
        ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,width,height);
        const cap=items.filter(x=>x.color.startsWith('#e6')||x.color==='#fff8e9').at(-1);
        const h=cap?cap.y+cap.size*1.5+18:70;
        ctx.fillStyle='#153f37';ctx.fillRect(0,0,width,h);
        if(cover&&cap){
          ctx.save();ctx.beginPath();ctx.rect(0,0,width,h);ctx.clip();ctx.globalAlpha=.18;
          const scale=Math.max(width/cover.width,h/cover.height);
          ctx.drawImage(cover,0,(h-cover.height*scale)/2,width*scale,cover.height*scale);
          ctx.restore();
        }
        ctx.textBaseline='top';
        if(!cap){ctx.fillStyle='#fff8e9';ctx.font=font(28,true);ctx.fillText('第四幕　'+card.name,inset,18,width-inset*2)}
        ctx.fillStyle='#b88a45';ctx.fillRect(0,h,width,5);ctx.fillRect(inset,height-158,width-2*inset,2);
        for(const item of items){
          ctx.fillStyle=item.color;ctx.font=font(item.size,item.bold);ctx.fillText(item.line,inset,item.y);
        }
        ctx.fillStyle='#665339';ctx.font=font(25,true);
        icons133.forEach((img,j)=>{
          const x=inset+375*j,scale=120/Math.max(img.width,img.height);
          ctx.drawImage(img,x,height-144,img.width*scale,img.height*scale);
          ctx.font=font(30,true);ctx.fillText(L.badges[j],x+132,height-125);
          ctx.font=font(25,false);ctx.fillText(medalNotes[j],x+132,height-80);
        });
        ctx.fillText((i+1)+' / '+pages.length,width-inset-90,height-59);
        blobs.push(await new Promise((ok,fail)=>canvas.toBlob(v=>v?ok(v):fail(),pdf?'image/jpeg':'image/png',.94)));
      }
      const files=pdf?[await window.makeImagePdf(blobs,width,height)]:blobs;
      if(serial!==exportSerial||!modal.open||$('dialog-title').textContent!==heading)return;
      imageUrls=files.map(blob=>URL.createObjectURL(blob));
      openDialog(heading,imageUrls.map((url,i)=>{
        const suffix=pdf?'.pdf':(files.length>1?'_'+(i+1):'')+'.png';
        return '<a class="button" href="'+url+'" download="'+escape(fileName+suffix)+'">'+(pdf?'儲存 PDF':'儲存圖片 '+(i+1)+' / '+files.length)+'</a>'+(pdf?'':'<img src="'+url+'" alt="劇本第'+(i+1)+'頁">');
      }).join(''));
    }

 catch {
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
      $('quiz-feedback').textContent = feedback = '這個選項不太合適。看看提示，再試一次。';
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
    if(state.selected!==n && state.drafts[state.selected]?.dirty && !confirm('切換情境會改變劇本。原情境的內容會保留，繼續嗎？')) return;
    state.selected = n;
    if (!state.drafts[n]) {
      state.drafts[n] = Object.fromEntries(L.fields.map(([key]) => [key,'']));
    }
    save();
    render();
  }
  function confirmReset(action, step) {
    confirmAction = action;
    const label = {restart:'重新開始？','change-student':'更換學生？',clear:'清除本機學習紀錄？'}[action];
    openDialog(step === 1 ? label : '再次確認',
      '<p>'+ (step === 1 ? '重新開始或切換模式會移除目前的名冊、進度、劇本和徽章。可先複製備份，只可在教師批准的私人位置暫存。' : '確定移除本機紀錄？此操作完成後無法復原。')+'</p>'+
      row(step===1?btn('先複製進度備份','backup','quiet'):'',btn(step === 1 ? '繼續確認' : '確定移除',step === 1 ? 'confirm-1' : 'confirm-2','danger')));
  }
  const actions = {
    start() { if (!state) { state = C.fresh(); state.student.mode=null; state.sound = soundPreference; } navigate('register'); },
    'add-member'(){state.student.members.push('');save();render();},
    register() {
      if (!C.studentReady(state.student)) {
        if(team()){ $('form-error').textContent='請選擇班別、填寫組別和至少兩位組員的姓名。姓名不可含數字。';return; }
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
    continue() { checkExternal();if(problem&&!dirty){storage.scrollIntoView();return}atHome=false;if(!problem&&JSON.stringify(state)!==base)save();render(true); },
    pause() { if(state&&dirty&&!problem)save(); atHome = true; render(true); },
    director() { navigate('director'); },
    mission() { navigate('mission'); },
    reward2() { navigate('reward2'); },
    choose() { navigate('choose'); },
    'begin-writing'() {
      if (state.selected === null) { $('form-error').textContent = '請先選擇一個劇情。'; return; }
      if(!scene()){if(!validInk(activeFields().opening))return $('form-error').textContent='請交代新的刁難事件。';Object.assign(activeFields(),{purpose:'own',direction:'own'})}state.writingStep=1;activeFields().part=0;
      navigate('write');
    },
    allow132(){closeDialog();moveInk(1,true)},
    'writing-prev'(){moveInk(-1)},
    cast(){
      openDialog('核對登場人物',field('cast','登場人物',review.cast(currentText()).join('、'),'用頓號分隔姓名，可新增或刪除。記得列出有動作但沒有對白的人物。',false)+btn('確認人物','confirm-cast'));
    },
    'confirm-cast'(){
      const list=review.names($('f-cast').value);
      if(!list.length)return $('f-cast').focus();
      closeDialog();updateText(review.setCast(currentText(),list));
      if(state.page==='ai')return;
      activeFields().manualCast=list.join('、');activeFields().verify=false;save();render();
    },
    segments,'add-line'(){addPart(true)},'add-stage'(){addPart(false)},
    append(){
      const who=$('f-speaker')?.value||'',stage=$('f-action').value,line=$('f-speech')?.value||'';
      if($('f-speaker')?(!C.valid(who)||!C.valid(line)):!C.valid(stage))return $('problem').textContent='請填妥人物及對白，或寫下舞台提示。';
      closeDialog();updateText(review.add(currentText(),who,stage,line));
    },

    'download-log'(){
      const blob=new Blob(['\ufeff',logText()],{type:'text/plain;charset=utf-8'});
      const link=URL.createObjectURL(blob);download(link,C.fileName(state.student)+'_創作紀錄.txt');setTimeout(()=>URL.revokeObjectURL(link),30000);
    },

    'edit-script'(){const d=activeFields();(d.backups??=[]).push(state.draft);save();$('reading').hidden=true;$('editing').hidden=false;$('f-draft').focus();},
    'read-script'(){render();},
    extend(){const d=activeFields(),problem=basicIssue(d,4);if(problem)return $('form-error').textContent=problem;d.extending=true;save();render(true)},
    'use-extra'(){selectVersion(true)},
    'use-basic'(){const problem=basicIssue(activeFields(),4);if(problem)return $('form-error').textContent=problem;selectVersion(false)},
    'leave-extra'(){activeFields().extending=false;save();render(true)},
    'writing-last'(){state.writingStep=4;navigate('write');},
    'writing-next'(){moveInk(1)},
    ai(){
      if(state.page==='preview'){
        if(activeFields().verify){$('tools').open=true;return actions.cast()}
        if(!whole(state.draft))return $('form-error').textContent='請填好空位，保留幕名、地點、登場人物、幕啟、楚王出招、晏子舞台提示與對白、楚王收場和幕下。';
      }
      if(state.rc2Backup&&!state.rc2Resumed){state.rc2Resumed=true;state.revision=state.draft;state.focus132=null;state.study=1;}
      if(!state.revision)state.revision=state.draft;
      state.study=1;
      navigate('ai');
    },

    next:advanceQuiz,
    previousSave(){rawBackup(previousKey)},
    invalidSave(){rawBackup(KEY)},
    gemini134,
    url134(){copy(new URL('.',location.href).href,'遊戲網址')},
    retry134(){if(state)save();else location.reload()},
    load134(){
      if(!state||confirm('讀取裝置進度會離開本頁，未保存的內容會遺失。已備份本頁並繼續嗎？'))location.reload();
    },
    prompt() { copy(C.prompt(state.draft,state.student),'審稿指令'); },
    'toggle-full'(){showEditor('all')},
    'finish-edit'(){save();showEditor(-1)},
    'study-back'(){switchStudy(Math.max(1,stageNo()-1))},
    'study-next'(){
      if(!hasAdvice()){
        $('form-error').textContent='請記下一項 Gemini 真實提供的建議，或儲存並稍後繼續。';return;
      }
      if(stageNo()===2&&!decisionText()){
        $('form-error').textContent='請選擇或填寫原因。';return;
      }
      switchStudy(Math.min(3,stageNo()+1));
    },

    meta(){
      const parts=C.revisedParts(state.draft);
      if(!parts)return notify('請在全文補回幕名、地點及登場人物。');
      openDialog('修改名稱及地點',field('title','劇本名稱',parts[0],'',false)+field('place','地點',parts[1],'',false)+btn('儲存','save-meta'));
    },
    'save-meta'(){
      const title=$('f-title').value.trim(),place=$('f-place').value.trim();
      if(!C.valid(title)||!C.valid(place))return notify('請填寫劇本名稱和地點。');
      const lines=state.draft.split('\n'),ids=lines.map((l,i)=>l.trim()?i:-1).filter(i=>i>=0);
      lines[ids[0]]='第四幕　'+title;lines[ids[1]]='地點：'+place;
      const verify=activeFields().verify;
      closeDialog();commit(lines.join('\n'));activeFields().verify=verify;save();render();
    },
    keep132(){screen.querySelector('textarea,select')?.focus()},
    'check-ai'(){
      const error=t=>$('form-error').textContent=t;
      if(!hasAdvice())return error('請記下一項 Gemini 實際提供的建議。暫時用不到 Gemini，可儲存並稍後繼續。');
      if(!verdicts.includes(state.verdict))return error('請選擇採納、部分採納或不採納。');
      if(!reasons().includes(state.reason)||!decisionText())return error('請選擇或填寫原因。');
      if(!whole(state.revision))return error('請保留幕名、地點、登場人物、幕啟、楚王出招、晏子舞台提示與對白、楚王收場及幕下。');
      if(state.verdict!=='不採納'&&!(Number.isInteger(state.focus132)&&state.focus132>=0))return error('請選擇要修改的位置。');
      if(state.verdict!=='不採納'&&!changed()){
        $('form-error').innerHTML='你剛才選擇了採納建議，但作品仍未有改動。試試根據建議修改，或重新考慮是否採納。'+row(btn('繼續修改','keep132','quiet'),btn('重新考慮 AI 建議','study-back','quiet'));return;
      }
      state.decision=decisionText();
      badge(2);sound();navigate('output');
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
    async 'confirm-2'() {
      if(confirmAction==='clear'&&!await save(true)){closeDialog();storage.scrollIntoView();return}
      if(confirmAction!=='clear'){checkExternal();if(problem){closeDialog();storage.scrollIntoView();return}}
      closeDialog(); state = null; compare = false; exportSerial++;
      imageUrls.forEach(url => URL.revokeObjectURL(url)); imageUrls = [];
      if (confirmAction !== 'clear') { actions.start(); }
      else { atHome = true; render(true); notify('已清除目前的學習紀錄。'); }
    },
    backup() { if (state) copy(JSON.stringify(state,null,2),'進度備份'); },
    restore() {
      openDialog('還原進度備份',field('backup','貼上由本遊戲複製的進度備份','')+'<p class="error" id="restore-error" role="alert"></p>'+row(btn('載入備份','load-backup')));
    },
    'load-backup'() {
      try {
        checkExternal();if(problem){closeDialog();storage.scrollIntoView();return}
        const data = decode($('f-backup').value);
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
    if(target.dataset.ink){
      const el=$('f-'+target.dataset.targetField),word=target.dataset.ink;if(!el||!screen.contains(el))return;
      if(!word.includes('_')&&el.value.includes(word))return notify('這個詞語已在編輯區。');
      const at=el.selectionEnd,sep=/Stage$/.test(el.name)&&/[\p{L}\p{N}]/u.test(el.value[at-1]||'')?'，':'';
      el.setRangeText(sep+word,at,at,'end');
      if(word.includes('_'))el.setSelectionRange(at+word.indexOf('_'),at+word.indexOf('_')+8);
      el.dispatchEvent(new Event('input',{bubbles:true}));
      save();el.focus();return;
    }
    if(state?.page==='register'&&!state.resume){
      const d=state.student,{mode,remove}=target.dataset;
      if(mode){
        if(mode===d.mode)return;
        if((d.name||d.number||d.group||d.members?.some(Boolean))&&!confirm('切換模式會清空已填的名冊，只保留班別。確定切換？'))return;
        state.student={mode,className:d.className,...(mode==='group'?{group:'',members:Array(4).fill('')}:{name:'',number:''})};
        save();render();return;
      }
      if(remove!==undefined&&d.members.length>2){d.members.splice(+remove,1);save();render();return;}
    }

    if(state?.page==='ai'){
      const {step,editline,verdict,reason,undo}=target.dataset;
      if(step)return switchStudy(+step);
      if(editline!==undefined)return showEditor(+editline);
      if(undo!==undefined){
        if(confirm('還原這一稿？目前修訂稿會先備份。'))updateText(state.revisionHistory[+undo]);
        return;
      }
      if(verdict!==undefined||reason!==undefined){
        if(verdict!==undefined){
          const choice=verdicts[+verdict];
          if(choice!==state.verdict){
            state.reasonCache??={};
            if(state.verdict)state.reasonCache[state.verdict]=state.reason;
            state.verdict=choice;state.reason=state.reasonCache[choice]||'';
          }
        }else state.reason=reasons()[+reason];
        state.decision=decisionText();save();
        if(reason!==undefined&&state.reason!==reasons().at(-1))return switchStudy(3);
        $('decision-panel').innerHTML=decisionPanel();$('reason-next').innerHTML=reasonNext();
        $('form-error').textContent='';
        if($('f-ownReason'))$('f-ownReason').focus();
        return;
      }
    }

    if(target.dataset.move){
      const [i,by]=target.dataset.move.split(',').map(Number);
      if(!by&&!confirm('刪除這一段？原稿會備份。'))return;
      updateText(review.change(currentText(),i,by));segments();return;
    }

    if(target.dataset.restore!==undefined){
      if(confirm('還原這一稿？目前作品會先備份。'))commit(activeFields().backups[+target.dataset.restore]);
      return;
    }

    if(state?.page==='preview'&&!$('editing')?.hidden&&['segments','cast','meta'].includes(target.dataset.action))render();
    if (target.dataset.action && Object.hasOwn(actions,target.dataset.action)) actions[target.dataset.action]();
    else if (target.dataset.answer !== undefined) quizAnswer(target);
    else if (target.dataset.scene !== undefined) selectScene(Number(target.dataset.scene));
    else if(target.dataset.option) option(target.dataset.option);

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
  function grow132(el){if(el.clientHeight&&el.scrollHeight>el.clientHeight)el.style.height=(el.scrollHeight+6)+'px'}
  screen.addEventListener('input', e => {
    if(e.target.matches('textarea:not([name=advice])'))grow132(e.target);
    if (!state || !e.target.name) return;
    if(state.page==='write'&&$('form-error'))$('form-error').textContent='';
    const {name,value} = e.target;
    if (state.page === 'register') {
      const d=state.student;
      if(name.startsWith('member'))d.members[+name.slice(6)]=value;
      else if(name==='groupChoice'){d.custom=value==='other';d.group=d.custom?'':value;save();render();return;}
      else d[name]=value;

      $('student-preview').textContent = studentLabel() || '選擇班別後填寫姓名和學號';
    } else if (state.page === 'write') {
      const d=activeFields();d[name]=value;if(d.extending){$('duel').innerHTML=duel(d);save();return;}d.dirty=true;$('live').innerHTML=manuscript(script(d));if($('turn132'))$('turn132').innerHTML=liveTurn(d,state.writingStep===4);
    }else if(state.page==='choose'){activeFields()[name]=value;}
    else if(state.page==='preview'&&name==='draft'){
      state.draft=value;review.update(activeFields(),value);
    }else if(state.page==='ai'){
      if(name==='focus132'){state.focus132=+value;save();if(stageNo()===3)render();return}
      if(name==='note132')state.note132=value;
      if(/^rev\d$/.test(name)){
        const i=+name.slice(3),model=read($('revision-editor').baseText??=state.revision),v=model.values.slice();
        for(const k of keys132(i))v[k]=[1,3].includes(k)?strip($('f-rev'+k).value):$('f-rev'+k).value;
        state.revision=model.replace(i,v);
        $('pair132').innerHTML=compare132();$('full132').innerHTML=manuscript(state.revision);
        $('form-error').textContent='';
      }else if(name.startsWith('part')){
        paragraphs[Number(name.slice(4))]=value;
        state.revision=paragraphs.join('');
        e.target.style.height='auto';e.target.style.height=(e.target.scrollHeight+6)+'px';
      }else if(['advice','revision','ownReason'].includes(name)){
        state[name]=value;
        if(name==='advice'){state.ownReason='';state.reasonCache={};state.focus132=null;state.parsed=parse(value);state.reason='';state.verdict='';state.decision='';state.note132=''}if(name==='ownReason')state.decision=decisionText();
      }
    }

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
  $('manage').addEventListener('click', () => openDialog('進度管理','<p>備份含登記資料，只可貼到本遊戲還原。請勿傳送給他人或 Gemini，用後複製普通文字取代剪貼簿內容。</p>'+
    row(state ? btn('複製進度備份','backup')+ ' '+btn('重新開始','restart','quiet')+' '+btn('更換學生','change-student','quiet')+' '+btn('清除本機學習紀錄','clear','danger') : '',
      btn('還原進度備份','restore','quiet'))));

  render();
})();






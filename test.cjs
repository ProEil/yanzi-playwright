const assert = require('node:assert/strict');
global.window = global;
require('./data.js');
require('./writing.js');
require('./core.js');
require('./pdf.js');
const { director, scenes, fields } = lesson;
const C = gameCore;
assert.equal(director.length,9);
assert.equal(scenes.length,5);
const seen = [new Set(),new Set(),new Set(),new Set()];
const positions = new Set();
for (let i=0;i<1000;i++) {
  const s = C.fresh();
  assert.ok(C.validSave(JSON.parse(JSON.stringify(s))));
  s.director.forEach((n,j) => seen[j].add(n));
  seen[3].add(s.mission);
  s.orders.forEach(order => {
    assert.deepEqual([...order].sort(),[0,1,2]);
    positions.add(order.indexOf(0));
  });
}
assert.deepEqual(seen.map(s=>s.size),[3,3,3,5]);
assert.equal(positions.size,3);
for (const q of director) {
  assert.equal(new Set(q.options).size,3);
  assert.ok(q.hint && q.why);
}
for (const s of scenes) {
  assert.equal(s.steps.length,3);
  assert.ok(s.steps.every(row=>new Set(row).size===3));
}
const sample = Object.fromEntries(fields.map(([id])=>[id,'自訂內容']));
Object.assign(sample,{title:'兩國之禮',place:'楚國大殿',cast:'楚王、晏子',kingStage:'（冷笑着）',finalStage:'收起笑容',finalLine:'請先生入座。'});
const draft = C.script(sample);
assert.match(draft,/楚王：（冷笑着）自訂內容/);
assert.match(draft,/晏子：（自訂內容）自訂內容/);
assert.deepEqual(C.revisedParts(draft),['兩國之禮','楚國大殿','楚王、晏子']);
assert.ok(C.validateRevision(draft));
assert.equal(C.finalScriptBody(draft),draft.slice(draft.indexOf('（幕啟。）')));
assert.ok(C.hasText('**建議一：** 可在此用「既然……，便……」的句式。'));
assert.ok(!C.hasText(' **……** '));
const pastedRevision = draft.replace('第四幕：','## **第四幕：** ').replace('地點：','\n**地點:** ')
  .replace('楚王：','**楚王:** ').replace('（幕啟。）','**( 幕啟。 )**')
  .replace('晏子：','晏子 : ').replace('（幕下。）','(幕下。)').replace('晏子：','晏子 : ');
assert.ok(C.validateRevision(pastedRevision.replace('自訂內容\n\n晏子','等一等……\n\n晏子')));
assert.ok(!C.validateRevision(draft.replace(/晏子：[^\n]+/, '晏子：（拱手）……')));
assert.ok(!C.validateRevision(draft.replace('晏子：','')));
assert.ok(!C.validateRevision(draft.replace('兩國之禮','……')));
assert.equal(C.prompt(draft).split(draft).length,2);
assert.ok(!C.prompt(draft).includes('班別'));
for (const text of ['', '　','……','待填','請填寫：場景','＿','( )',...lesson.frames,...fields.map(field=>field[2])]) assert.ok(!C.valid(text),text);
assert.ok(C.valid('大王果然深明待客之道。'));
assert.ok(!C.validSave({...C.fresh(),orders:[]}));
for (const bank of [...Object.values(writingChoices.banks),writingChoices.examples]) {
  assert.equal(bank.length,12);
  assert.ok(bank.every(options=>options.length===3 && new Set(options).size===3 && options.every(C.valid)));
  assert.equal(new Set(bank[2].map(option=>option.split('、').sort().join('、'))).size,3);
  for(let i=0;i<3;i++) {
    const play = C.script(Object.fromEntries(fields.map(([id],j)=>[id,bank[j][i]])));
    assert.ok(C.validateRevision(play));
  }
}
const student = {className:'6D',name:'王小明',number:'1'};
assert.ok(C.studentReady(student));
assert.equal(C.normalizeStudent(student).number,'01');
assert.equal(C.fileName(student),'6D_王小明_01_晏子出使楚國');
for(const number of ['','0','100','1.5','-1','1e1']) assert.ok(!C.studentReady({...student,number}));
for(const key of ['6D','王小明','01']) assert.ok(!C.prompt('使者是 6D 王小明 01。',student).includes(key));
const old = {...C.fresh(),version:1,page:'write',selected:2,drafts:{2:{...sample,reaction:'（收起笑容）請入座。'}}};
const migrated = C.migrate(old);
assert.ok(C.validSave(migrated));
assert.deepEqual([migrated.page,migrated.resume,migrated.drafts[2].finalStage,migrated.drafts[2].finalLine],['register','write','收起笑容','請入座。']);
(async () => {
  const pdf = await window.makeImagePdf([new Blob(['test']),new Blob(['test'])],1440,2037);
  const raw = Buffer.from(await pdf.arrayBuffer());
  const str = raw.toString('latin1');
  assert.match(str,/^%PDF-1.4/);
  assert.equal((str.match(/\/Type \/Page\b/g)||[]).length,2);
  assert.equal((str.match(/595\.28 841\.89/g)||[]).length,2);
  const xref = Number(/startxref\n(\d+)/.exec(str)[1]);
  assert.equal(str.slice(xref,xref+4),'xref');
  const entries = str.slice(xref).split('\n').slice(3,11);
  for(const [i,line] of entries.entries()) assert.match(str.slice(Number(line.slice(0,10))),new RegExp('^'+(i+1)+' 0 obj'));
  console.log('通過：題庫、隨機與存檔、四套預設和自創示例、登記補零與命名、舊檔遷移、Prompt 去識別、A4 PDF 分頁與索引。');
})().catch(error=>{console.error(error);process.exitCode=1;});


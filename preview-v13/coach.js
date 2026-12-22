window.coach=(()=>{
const heads=['做得好的地方','建議修改的位置','找出原句','為甚麼要改','可以怎樣改','修改錦囊'];
const labels=['楚王的刁難對白','晏子的舞台提示','晏子的反擊對白','楚王的反應','楚王最後的對白','故事結局','其他進階內容'];
function parse(raw){
 const out=Array(6).fill('');
 const re=new RegExp('^[\\t #>*_\\d.、（()）【〔［\\[「-]*('+heads.join('|')+'|為什麼要改)[】〕］\\]」）)*_:：?？ \\t]*','gm');
 const all=[...raw.matchAll(re)];
 all.forEach((m,i)=>{const j=heads.indexOf(m[1].replace('什','甚'));out[j]+=(out[j]?'\n':'')+raw.slice(m.index+m[0].length,all[i+1]?.index).trim()});
 return out;
}
function read(text){
 const rows=text.includes('\n\n')?text.split(/(\n{2,})/):text.split(/\n(?=\n|[^\n：]{1,24}[：:]|（幕下|（楚王)/),k=[],y=[];
 rows.forEach((l,i)=>{if(/^楚王[：:]/.test(l))k.push(i);if(/^晏子[：:]/.test(l))y.push(i)});
 const act=rows.findLastIndex(l=>/^（楚王[^）]*）$/.test(l));
 const ids=[k[0],y[0],act>y[0]&&act>k.at(-1)?act:k.at(-1)];
 const pure=ids[2]===act&&act>=0;
 const split=i=>rows[i]?.slice(3).match(/^(?:（([^）]*)）)?(.*)$/s);
 const a=split(ids[0]),b=split(ids[1]),c=split(ids[2]);
 const values=[a?.[2],b?.[1],b?.[2],pure?rows[act].slice(3,-1):c?.[1],pure?'':c?.[2]].map(x=>x||'');
 const ok=k.length===(pure?1:2)&&y.length===1&&ids[0]<ids[1]&&ids[1]<ids[2];
 return {values,ok,ids,rows,pure,replace(i,v){
  const p=i===0?0:i<3?1:2;
  if(p===0)rows[ids[0]]=rows[ids[0]].slice(0,rows[ids[0]].length-values[0].length)+v[0];
  if(p===1)rows[ids[1]]='晏子：（'+v[1]+'）'+v[2];
  if(p===2)rows[ids[2]]=v[4].trim()?'楚王：'+(v[3]?'（'+v[3]+'）':'')+v[4]:'（楚王'+v[3]+'）';
  return rows.join(text.includes('\n\n')?'':'\n');
 }};
}
const norm=t=>t.replace(/\s/g,'');
function locate(parts,text){
 const d=read(text),quote=parts[2].replace(/^[「『“"]|[」』”"]$/g,'');
 if(!quote||!d.ok)return -1;
 const matches=d.values.map((v,i)=>v&&(v===quote||([1,3].includes(i)&&'（'+v+'）'===quote))?i:-1).filter(i=>i>=0);
 const cat=labels.findIndex(l=>parts[1].includes(l));
 if(matches.length===1&&(cat<0||cat===matches[0]||cat===5&&matches[0]>=3))return matches[0];
 if(cat>=0&&cat<6&&quote===d.rows[d.ids[cat===0?0:cat<3?1:2]])return cat;
 return -1;
}
return {heads,labels,parse,read,locate,norm};
})();



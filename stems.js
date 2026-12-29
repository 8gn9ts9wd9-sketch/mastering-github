(()=>{const go=document.getElementById('go'),b=document.createElement('button');b.textContent='Stem ayır ve mixle';go.after(b);
const box=document.createElement('div');document.getElementById('out').before(box);
const N={vocals:'Vokal',drums:'Davul',bass:'Bas',other:'Diğer'},say=t=>document.getElementById('s').textContent=t;
const el=(tag,p,t)=>{const e=document.createElement(tag);if(t)e.textContent=t;p.append(e);return e};
async function api(u,o){const r=await fetch(u,o);if(!r.ok)throw Error('Stem ayırma için Python sunucusu gerekir ('+r.status+')');return r.json()}
function show(r,f){box.textContent='';const base=`/files/${r.id}/`,gains={},orig=URL.createObjectURL(f);
el('h3',box,'Stemler');const player=el('audio',box);player.controls=true;let cur=null;
const play=(url,n)=>{const t=player.currentTime;cur=n;player.src=url;player.volume=Math.min(1,10**(((gains[n]||0)-6)/20));player.onloadedmetadata=()=>{player.currentTime=t;player.play()}};
for(const[n,label]of Object.entries(N)){const s=r.stems[n],d=el('div',box);el('strong',d,label+' ');
el('button',d,'Orijinal').onclick=()=>play(base+n+'_orig.wav',n);el('button',d,'İşlenmiş').onclick=()=>play(base+n+'.wav',n);
const val=el('span',d,'0 dB'),sl=el('input',d);Object.assign(sl,{type:'range',min:-12,max:6,step:.5,value:0});sl.style.width='95%';sl.setAttribute('aria-label',label+' seviyesi');
sl.oninput=()=>{gains[n]=+sl.value;val.textContent=sl.value+' dB';if(cur==n)player.volume=Math.min(1,10**((gains[n]-6)/20))};
const det=el('details',d);el('summary',det,'Analiz ve işlemler');
if(s.before)el('p',det,`LUFS ${s.before.lufs} → ${s.after?.lufs}, True Peak ${s.before.true_peak} → ${s.after?.true_peak}, sorunlar: ${s.before.issues.join(', ')||'yok'}`);
s.steps.forEach(t=>el('p',det,t))}
el('h3',box,'Tam şarkı');const info=el('p',box);const sum=m=>info.textContent=`Orijinal ${r.before.lufs} LUFS / ${r.before.true_peak} dBTP, yeni mix ${m.after.lufs} LUFS / ${m.after.true_peak} dBTP`;sum(r);
let v=Date.now();el('button',box,'Orijinal şarkı').onclick=()=>{play(orig);player.volume=Math.min(1,10**((r.after.lufs-r.before.lufs)/20))};
el('button',box,'Yeni mix').onclick=()=>{play(base+'mix.wav?v='+v);player.volume=Math.min(1,10**((r.before.lufs-r.after.lufs)/20))};
const re=el('button',box,'Seviyelerle yeniden mixle');re.onclick=async()=>{re.disabled=true;say('Yeniden mixleniyor…');try{const m=await api(`/api/stems/${r.id}/remix`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...gains,target:+document.getElementById('t').value})});Object.assign(r,m);v=Date.now();sum(r);say('Yeni mix hazır.')}catch(e){say(e.message)}re.disabled=false};
for(const x of['wav','mp3']){const a=el('a',box,'Mix '+x.toUpperCase()+' indir');a.className='b';a.href=base+'mix.'+x;a.download='mix.'+x;a.onclick=()=>a.href=base+'mix.'+x+'?v='+v}}
b.onclick=async()=>{const f=document.getElementById('f').files[0];if(!f)return say('Önce bir MP3 veya WAV seç.');b.disabled=true;
try{const fd=new FormData();fd.append('file',f);fd.append('target',document.getElementById('t').value);say('Yükleniyor…');const{id}=await api('/api/stems',{method:'POST',body:fd});
for(;;){await new Promise(r=>setTimeout(r,4000));let r;try{r=await api('/api/stems/'+id)}catch(e){continue}if(r.state=='error')throw Error(r.error);if(r.state=='done'){show(r,f);say('Stem mix hazır.');break}say(r.state)}}catch(e){say('İşlenemedi: '+e.message)}b.disabled=false}})();
// GitHub Pages: stem ayırma düğmesi Colab not defterini açar
if(location.hostname.endsWith('.github.io'))(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Stem ayır ve mixle');
const user=location.hostname.split('.')[0],repo=location.pathname.split('/')[1]||location.hostname;
b.textContent="Stem ayırma (Colab'da aç)";b.onclick=()=>window.open(`https://colab.research.google.com/github/${user}/${repo}/blob/main/Mastering_Studio_iPhone.ipynb`,'_blank')})();

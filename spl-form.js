(()=>{
'use strict';
const esc=profileText,cache=new Map(),pending=new Map();
function avatar(p){
 const fallback='<span role="img">'+esc(initials(p.name))+'</span>';
 return /^https?:\/\//i.test(p.photo)?'<img loading="lazy" alt="" src="'+esc(p.photo)+'">':fallback;
}
async function stats(f){
 const key=JSON.stringify(f),old=cache.get(key);
 if(old&&Date.now()-old.time<300000)return old.values;
 if(pending.has(key))return pending.get(key);
 const request=(async()=>{
 const {data,error}=await sb.rpc('league_stats_read',{p_fixture_id:f.id,p_player:null});
 const m=data?.find(x=>String(x.fixture_id)===String(f.id));
 if(error||m?.state?.status!=='completed'||!m.visits?.length||m.state.legs[0]!==f.s1||m.state.legs[1]!==f.s2)throw Error('Missing scorecard');
 const values=m.config.players.map(name=>{
 const a=SPLMetrics.measure([m],name),best=a.legs.find(l=>l.won&&l.darts===a.best);
 const visits=m.visits.map(row=>row.visit).filter(v=>m.config.players[v.player]===name);
 const seven=visits.filter(v=>{
   const last=v.darts.at(-1);
   return v.checkout && last?.n===7 && last.m===2 && last.before===14;
 }).length;
 const misses=visits.reduce((sum,v)=>sum+v.darts.filter(d=>d.n===0).length,0);
 return {name,seven,misses,classic:a.visits26,mad:a.madhouse,high:a.finishes[0]?.score,route:a.finishes[0]?.route,best:a.best,where:best?'R'+f.round+' · Leg '+best.leg:''};
 });
 cache.set(key,{time:Date.now(),values});return values;
 })();pending.set(key,request);try{return await request}finally{pending.delete(key)}
}
class Season extends HTMLElement{
 disconnectedCallback(){this.resize?.disconnect();this.lazy?.disconnect()}
 connectedCallback(){
 const root=this.attachShadow({mode:'open'}),$=id=>root.getElementById(id);
 const rounds=state.rounds.map(r=>({...r,fixtures:r.fixtures.filter(f=>f.status==='completed'&&f.s1!=null&&f.s2!=null)})).filter(r=>r.fixtures.length);
 if(!rounds.length){this.textContent='Player form and leaderboards will appear after the first completed match.';return}
 const fixtures=rounds.flatMap(r=>r.fixtures.map(f=>({...f,round:r.number})));
 const players=getStandings().filter(p=>p.p).map(({player:name})=>{
 const scores=rounds.map(r=>{let pts=0,darts=0;for(const f of r.fixtures){const slot=f.p1===name?1:f.p2===name?2:0;if(slot&&f['darts'+slot]){pts+=Number(f['pts'+slot]);darts+=Number(f['darts'+slot])}}return darts?3*pts/darts:null});
 const change=scores.length>1&&scores[0]!=null&&scores.at(-1)!=null?scores.at(-1)-scores[0]:null;
 return {name,photo:state.players.find(p=>p.name===name)?.avatar_url||'',rounds:scores,change};
 });
 const signed=n=>Number(n)>0?'+'+n:n;
 const person=(p,r)=>`<a class=person href="#player/${encodeURIComponent(p.name)}"><span class=rank>${r}</span>${avatar(p)}${esc(p.name)}</a>`;
 root.innerHTML=`<style>
body{background:#0c0e15;color:#f6f7fb;font:15px "Segoe UI",sans-serif;font-variant-numeric:tabular-nums}main,.bar{width:min(1150px,94%);margin:auto;padding:0}header{background:#11131c;border-bottom:1px solid #2b2e39;position:static}.bar,.flex,.person,nav,.key button{display:flex;align-items:center;gap:12px}.bar{height:78px}.bar img{height:58px}.bar b,.label{font-size:12px;letter-spacing:1.6px;text-transform:uppercase}.bar span{margin-left:auto;color:#a6afc6;font-size:12px}main{padding-bottom:72px}section{margin-top:38px;scroll-margin-top:12px}.flex{justify-content:space-between;flex-wrap:wrap}h1,h2,h3{font-family:Impact,'Arial Narrow',sans-serif;letter-spacing:.015em;font-weight:400;margin:5px 0 12px;line-height:1.08;text-transform:uppercase}h1{font-size:clamp(38px,5vw,62px)}h2{font-size:36px}h3{font-size:26px}.label,.green{color:#e6ff36}nav{gap:6px;flex-wrap:wrap;margin:0 0 14px}nav a,button{color:#d5d9e6;background:#1b1e2c;border:1px solid #393d4b;padding:9px 14px;border-radius:9px;font-weight:600;font-size:13px;text-decoration:none;cursor:pointer}nav a:hover,button:hover{border-color:#e6ff36}.panel,.table-wrap{border:1px solid #383b49;border-radius:17px;background:#141620;overflow:hidden}table{min-width:0;width:100%;border-collapse:collapse;background:transparent}td,th{padding:10px 17px;border-color:#292c38}th{font-size:11px;color:#aeb6cb;background:#191c28}td{font-weight:600}tr:last-child td{border:0}tr:first-child td{background:#e6ff3608}tr:hover td{background:#232635}.person img,.key img{object-fit:cover;border-radius:50%;width:32px;height:32px}.person{gap:10px}.rank{width:25px;text-align:center;color:#a6afc6;font-weight:700}.top .rank{background:#e6ff36;color:#121620;border-radius:7px;padding:4px 0}.top td:last-child{color:#e6ff36}.pair{display:grid;grid-template-columns:1fr 1fr;gap:18px}.intro{padding:20px 20px 14px}.intro h3{margin:0 0 5px}p,small{color:#aab3c7;font-size:13px;margin:0;line-height:1.5}.pair td:last-child{font-size:18px;font-weight:800}.pair small{display:block;font-weight:400;font-size:11px}.plot{padding:20px}.chart{display:grid;grid-template-columns:1fr 330px;gap:22px;margin-top:16px}.key{display:grid;gap:5px}.key button{padding:5px 9px;gap:8px;text-align:left;background:#1a1d29;color:white;border-color:transparent}.key button[aria-pressed=false]{opacity:.58;background:transparent}.key i{height:11px;width:11px;border-radius:50%;background:var(--c)}.key button[aria-pressed=false] i{background:transparent;border:1px solid var(--c)}.key strong{margin-left:auto}.key img{width:24px;height:24px}.key button:hover{border-color:var(--c)}svg{width:100%;display:block}#readout{min-height:48px;background:#202331;padding:12px;border-radius:10px;font-size:14px;line-height:1.6}#readout b{color:#e6ff36}.tools{display:flex;gap:6px}.tools button{padding:7px 10px}.tools .on{background:#e6ff36;color:#11131c}.chartbox{min-width:0}.keytitle{display:flex;justify-content:space-between;color:#aab3c7;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 8px 7px}.down{color:#ff99a1}.plot p{max-width:640px}.pair .person{font-size:14px}.pair .panel{align-self:start}.pair button{width:100%;border:0;border-radius:0;padding:13px;color:#e6ff36}.pair button:hover{background:#282d39}#standings .table-wrap{overflow:auto}#standings td:last-child{font-weight:800}#standings th:nth-child(5),#standings td:nth-child(5){color:#e6ff36}#standings table{min-width:560px}
@media(max-width:900px){.chart{grid-template-columns:1fr}.key{grid-template-columns:1fr 1fr}.pair{grid-template-columns:1fr}.keytitle{margin-top:5px}.bar b{font-size:11px}td,th{padding:9px}.plot{padding:13px}.key button{font-size:12px}.bar{height:65px}.bar img{height:46px}}
@media(max-width:590px){.key{grid-template-columns:1fr}.bar b{max-width:120px}.bar span{max-width:110px;text-align:right}.person{gap:5px}#standings th:nth-child(2),#standings td:nth-child(2),#standings th:nth-child(6),#standings td:nth-child(6){display:none}#standings table{min-width:0}#standings td,#standings th{padding:9px 4px;font-size:12px}#standings .person img{width:23px;height:23px}.rank{width:20px;flex-shrink:0}.pair td{padding:9px 7px}.pair .person{font-size:13px}.pair small{font-size:10px}section{margin-top:26px}.intro{padding:15px}nav a{padding:8px 10px}.plot .flex{gap:7px}#readout{font-size:12px}h2{font-size:30px}}
 :host{display:block;font:15px Inter,Segoe UI,sans-serif;color:#f6f7fb;font-variant-numeric:tabular-nums}*{box-sizing:border-box}button{font-family:inherit}h2,h3{font-family:"Barlow Condensed",Impact,sans-serif;font-weight:800}th,td{border-bottom:1px solid #292c38;text-align:right}th:first-child,td:first-child{text-align:left}th{text-transform:uppercase;letter-spacing:.07em}a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}.person{font-weight:650}.person img,.key img{flex:none}.person span[role],.key span[role]{border-radius:50%;background:#36394a;display:grid;place-items:center;width:26px;height:26px;font-size:11px;flex:none}.key button{min-width:0}.key button[aria-pressed=false]{opacity:.72}.tools{flex-wrap:wrap}.pair .intro{min-height:94px}.pair tr[hidden]{display:none}.pair .person{overflow-wrap:anywhere}#readout{overflow-wrap:anywhere}.pair td:last-child{white-space:nowrap}.pair small{white-space:normal}.pair{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:900px){.pair{grid-template-columns:minmax(0,1fr)}}#prizes .panel{background:linear-gradient(130deg,#211d32,#141620 48%);border-color:#4f4466}#prizes h3{font-size:clamp(22px,3vw,28px)}#prizes .intro{min-height:122px}#prizes .intro p{max-width:410px}#prizes tr.top td{background:#e5ff3f0b}#prizes .top td:last-child{font-size:23px}#prizes td{padding:11px 16px}#prizes .panel{align-self:start}#awards{padding-bottom:60px}@media(max-width:900px){#prizes .intro{min-height:auto}#prizes td{padding:9px}} </style><section id=form><div class=label>Round by round</div><h2>Player form</h2><div class="panel plot"><div class=flex><b>Three-dart average</b><div class=tools><button id=all>All players</button><button id=most>Top 3 improvers</button><button id=clear>Clear</button></div></div><div class=chart><div class=chartbox><div id=graph></div><div id=readout></div></div><div><div class=keytitle><span>Tap to compare</span><span>Change</span></div><div class=key id=key></div></div></div></div></section>
<section id=boards><div class=label>Season records</div><h2>Leaderboards</h2><div id=loading role=status>Loading season records…</div><div class=pair id=cards></div><section id=awards><div class=label>SPL specials</div><h2>Season awards</h2><div class=pair id=prizes></div></section></section>`;
 root.querySelector('.keytitle span:last-child').textContent='R'+rounds[0].number+' → R'+rounds.at(-1).number+' change';
 const values=players.flatMap(p=>p.rounds).filter(Number.isFinite);
 const low=Math.min(20,Math.floor(Math.min(...values)/5)*5),high=Math.max(55,Math.ceil(Math.max(...values)/5)*5),step=high-low>45?10:5;
 const load=async()=>{
 this.started=true;
 $('loading').textContent='Loading season records…';
 const records=players.map(p=>({...p,classic:0,mad:0,seven:0,misses:0})),queue=[...fixtures],results=[];
 async function worker(){while(queue.length&&this.isConnected)results.push(await stats(queue.shift()))}
 try{await Promise.all([worker.call(this),worker.call(this),worker.call(this)]);
 if(!this.isConnected)return;
 for(const group of results)for(const a of group){
 const p=records.find(p=>p.name===a.name);if(!p)throw Error('Roster mismatch');
 p.seven+=a.seven;p.misses+=a.misses;p.classic+=a.classic;p.mad+=a.mad;
 if(a.high!=null&&(p.high==null||a.high>p.high)){p.high=a.high;p.route=a.route}
 if(a.best!=null&&(p.best==null||a.best<p.best)){p.best=a.best;p.where=a.where}
 }
 $('loading').hidden=true;
 for(const [k,title,desc,col] of [['mad','Most trips to the madhouse','One trip per visit with a dart thrown from 2.','Trips'],['classic','Most 26s','Visits scoring exactly 26, excluding busts.','26s'],['high','Highest checkout','Best finish of the season and the route taken.','Out'],['best','Best leg','Fewest darts used to win a leg.','Darts'],['seven','The Semi Ajayi Double 7 Award','Every leg won on double 7, regardless of the starting score.','D7 finishes'],['misses','The Baba Vanga Award','Each dart recorded as MISS, including any bounce-outs logged as misses.','Misses']]){
 const list=[...records].sort((a,b)=>(k==='best'?1:-1)*((a[k]??(k==="best"?Infinity:-1))-(b[k]??(k==="best"?Infinity:-1)))||a.name.localeCompare(b.name)),box=document.createElement('article');box.className='panel';
 box.innerHTML=`<div class=intro><h3>${title}</h3><p>${desc}</p></div><table><thead><tr><th>Player</th><th>${col}</th></tr></thead><tbody>${list.map((p,i)=>{const rank=list.findIndex(q=>q[k]===p[k])+1;return `<tr class="${rank===1?'top':''}" ${i>=5?'hidden':''}><td>${person(p,rank)}</td><td>${p[k]??"—"}<small>${k==='high'?esc(p.route):k==='best'?p.where:''}</small></td></tr>`}).join('')}</tbody></table><button aria-expanded=false>Show all ${list.length} ↓</button>`;
 const btn=box.querySelector('button');btn.hidden=list.length<=5;btn.onclick=()=>{let show=btn.getAttribute('aria-expanded')==='false';btn.setAttribute('aria-expanded',show);btn.textContent=show?'Show top 5 ↑':`Show all ${list.length} ↓`;box.querySelectorAll('tbody tr:nth-child(n+6)').forEach(row=>row.hidden=!show)};$(k==='seven'||k==='misses'?'prizes':'cards').append(box)
}

 if(this.jumpPending){this.jumpPending=false;this.shadowRoot.getElementById('awards').scrollIntoView({block:'center'})}
 }catch(e){this.jumpPending=false;queue.length=0;if(!this.isConnected)return;$('loading').hidden=false;$('cards').replaceChildren();$('prizes').replaceChildren();$('loading').innerHTML='Some scorecards are unavailable. <button>Retry</button>';$('loading').querySelector('button').onclick=load}
 };
 this.showAwards=()=>{this.lazy.disconnect();if(!this.started)load();else if(!$('loading').hidden)$('loading').scrollIntoView({block:"center"})};this.lazy=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){this.lazy.disconnect();load()}},{rootMargin:'300px'});this.lazy.observe($('boards'));
 const order=[...players].sort((a,b)=>(b.change??-Infinity)-(a.change??-Infinity)),colors=['#e5ff3f','#49d5ff','#ff954f','#c09aff','#fb79bd','#6de0b6','#ff6666','#789eff','#ffd666','#b9c7d8'];
let active=new Set(order.slice(0,3)),focusPlayer=order[0];
const delta=p=>p.change==null?'—':signed(p.change.toFixed(2));
function draw(){
 const w=Math.max(260,$('graph').clientWidth),h=w<480?270:345,x=i=>44+(rounds.length===1?(w-88)/2:i*(w-88)/(rounds.length-1)),y=v=>h-36-(v-low)*(h-60)/(high-low);
 let html=`<svg viewBox="0 0 ${w} ${h}" aria-label="Three-dart averages by round" role="img">`;
 for(let v=low;v<=high;v+=step)html+=`<path d="M38 ${y(v)}H${w-24}" stroke="#323645" stroke-dasharray="4 4"/><text x="6" y="${y(v)+4}" fill="#aab3c7" font-size="12">${v}</text>`;
 for(let i=0;i<rounds.length;i++)html+=`<text x="${x(i)}" y="${h-10}" text-anchor="middle" fill="#cdd2dc" font-size="12">${w<530?'R':'Round '}${rounds[i].number}</text>`;
 for(const p of [...active].sort((a,b)=>Number(a===focusPlayer)-Number(b===focusPlayer))){
 const c=colors[order.indexOf(p)];html+=`<g data-i="${order.indexOf(p)}" opacity="${active.size>4&&p!==focusPlayer?.57:1}"><path fill="none" stroke="${c}" stroke-width="${p===focusPlayer?3.8:2.4}" d="${p.rounds.map((v,i)=>v==null?'':(i&&p.rounds[i-1]!=null?'L':'M')+x(i)+','+y(v)).join(' ')}"/>`;
 p.rounds.forEach((v,i)=>{if(v==null)return;html+=`<circle cx="${x(i)}" cy="${y(v)}" r="5" stroke="#141620" stroke-width="2" fill="${c}"><title>${esc(p.name)} · R${i+1} · ${v.toFixed(2)}</title></circle>`;if(p===focusPlayer&&(rounds.length<2||(w-88)/(rounds.length-1)>42))html+=`<text text-anchor="middle" x="${x(i)}" y="${y(v)-12}" font-size="13" font-weight="bold" stroke="#141620" stroke-width="4" paint-order="stroke" fill="${c}">${v.toFixed(2)}</text>`});html+='</g>'}
 $('graph').innerHTML=html+'</svg>';
 $('graph').querySelectorAll('g').forEach(g=>g.onclick=()=>{focusPlayer=order[g.dataset.i];draw()});
 $('readout').innerHTML=focusPlayer?`<b style="color:${colors[order.indexOf(focusPlayer)]}">${esc(focusPlayer.name)}</b> &nbsp; ${focusPlayer.rounds.map(v=>v==null?'—':v.toFixed(2)).join(' → ')} &nbsp; (${delta(focusPlayer)})`:'Choose a player to see their averages.';
 $('all').classList.toggle('on',active.size===order.length);$('most').classList.toggle('on',active.size===3&&order.slice(0,3).every(p=>active.has(p)));
 [...$('key').children].forEach((b,i)=>b.setAttribute('aria-pressed',active.has(order[i])))
}
order.forEach((p,i)=>{const b=document.createElement('button');b.style.setProperty('--c',colors[i]);b.innerHTML=`<i></i>${avatar(p)}${esc(p.name)}<strong class="${p.change<0?'down':'green'}">${delta(p)}</strong>`;b.onclick=()=>{if(active.has(p)){active.delete(p);if(p===focusPlayer&&(rounds.length<2||(w-88)/(rounds.length-1)>42))focusPlayer=[...active][0]}else{active.add(p);focusPlayer=p}draw()};b.onmouseenter=()=>{if(active.has(p)){focusPlayer=p;draw()}};$('key').append(b)});
function pick(n){active=new Set(order.slice(0,n));focusPlayer=[...active][0];draw()}
$('all').onclick=()=>pick(order.length);$('clear').onclick=()=>pick(0);$('most').onclick=()=>pick(3);this.resize=new ResizeObserver(draw);this.resize.observe($('graph'));draw();

 if(!players.some(p=>p.change!=null)){$('most').hidden=true;pick(order.length)}
 }
}
customElements.define('spl-season',Season);
class Jump extends HTMLElement{
 connectedCallback(){
 this.innerHTML='<div style="display:flex;gap:8px;margin:0 0 14px;flex-wrap:wrap"><button class="btn secondary" data-to="form">Player form ↓</button><button class="btn secondary" data-to="boards">Leaderboards ↓</button><button class="btn secondary" data-to="awards">Season awards ↓</button></div>';
 this.onclick=e=>{const id=e.target.dataset.to;if(id){const el=document.querySelector('spl-season');if(id==='awards'&&el?.showAwards&&!el.shadowRoot.getElementById('loading').hidden){el.jumpPending=true;el.showAwards();el.shadowRoot.getElementById('loading').scrollIntoView({block:'center'});return}const target=el?.shadowRoot?.getElementById(id)||el;if(target)window.scrollBy({top:target.getBoundingClientRect().top-document.querySelector('.site-header').offsetHeight-12,behavior:'smooth'})}}
 }
}
customElements.define('spl-table-jump',Jump);
const original=renderTablePage;
renderTablePage=function(){return original().replace('<div class="table-wrap">','<spl-table-jump></spl-table-jump><div class="table-wrap">').replace('<section class="section grid three">','<spl-season></spl-season><section class="section grid three">')};
if(location.hash==='#table'&&!state.loading&&!state.error)route();
})();

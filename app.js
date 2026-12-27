{
const sb=supabase.createClient(CONFIG.url,CONFIG.chave,{auth:{flowType:'implicit'}});
const AQUI=location.origin+location.pathname;
const volta=new URLSearchParams(location.hash.slice(1));
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CO=[['localiza','Localiza','#0a7a45'],['movida','Movida','#f47a1f'],['unidas','Unidas','#3550c8'],['foco','Foco','#c8102e'],['movami','Movami','#a67c00'],['carmoov','Carmoov','#1590d8']];
const G='A B C CE CS F FS FH FX FA AP G GC GI GH GX L LE LY HC HM SV GR GP LP GS NX NP GY P RX U US VP V T'.split(' '),gn=g=>g=='AP'?'AP (BYD)':g;
const RULES=[['local','Local de retirada','text'],['data','Data de retirada','text'],['hora','Horário','text'],['diarias','Número de diárias','text'],['protecao','Proteção e taxas','text']];
const VIEWS=['tabela','torres','montanha','pesquisa','pessoas'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),br=s=>s.split('-').reverse().join('/');
const n2=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),rs=v=>'R$ '+n2(v);
const num=v=>typeof v=='number'&&isFinite(v);
let me=null,edita=false,days={},cfg={},maps={},cur=null,ready=false,undo=[],queue=Promise.resolve();
const P=(d=cur)=>days[d]?.prices||{};
const vals=g=>CO.map(c=>[c,P()[g]?.[c[0]]]).filter(x=>num(x[1]));
function rate(g){const v=vals(g),o={};if(v.length<2)return o;const a=v.map(x=>x[1]),lo=Math.min(...a),hi=Math.max(...a);v.forEach(([c,x])=>o[c[0]]=lo==hi?'tie':x==lo?'ok':x==hi?'bad':'mid');return o}
function stats(){const s={n:0,ok:0,bad:0,tie:0,gap:null};for(const g of G){const r=rate(g).localiza;if(!r)continue;s.n++;if(s[r]!=null)s[r]++;
 const mine=P()[g].localiza,o=vals(g).filter(x=>x[0][0]!='localiza').sort((a,b)=>a[1]-b[1])[0],d=mine-o[1];if(d>0&&(!s.gap||d>s.gap.d))s.gap={d,g,c:o[0][1]}}return s}
function headline(s){if(!s.n)return Object.keys(P()).some(g=>vals(g).length)?'Ainda sem grupos para comparar com a Localiza':'Nenhum preço lançado em '+br(cur);
 return s.bad>=s.ok?`Localiza é a mais cara em ${s.bad} de ${s.n} grupos comparados`:`Localiza é a mais barata em ${s.ok} de ${s.n} grupos comparados`}
const show=v=>num(v)?n2(v):v=='nf'?'n/e':'';
$('grid').innerHTML='<thead><tr><th class="name">Grupo</th>'+CO.map(c=>`<th data-h="${c[0]}" style="background:${c[2]}">${c[1]}</th>`).join('')+'</tr></thead><tbody>'+G.map(g=>`<tr id="r-${g}"><th class="name" scope="row">${gn(g)}</th>`+CO.map(c=>`<td><input id="c-${g}-${c[0]}" data-g="${g}" data-c="${c[0]}" inputmode="text" autocomplete="off" aria-label="${gn(g)}, ${c[1]}" disabled></td>`).join('')+'</tr>').join('')+'</tbody>';
$('grp').innerHTML=G.map(g=>`<option value="${g}">${gn(g)}</option>`).join('');$('grp').value='B';
$('co').innerHTML=CO.slice(1).map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');
$('rules').innerHTML=RULES.map(r=>`<label>${r[1]}<input class="f" id="q-${r[0]}" data-q="${r[0]}" placeholder="A definir"></label>`).join('');
$('map').innerHTML=G.map(g=>`<label>${gn(g)}<input class="f" id="m-${g}" data-m="${g}" autocomplete="off"></label>`).join('');
function drawTable(){const has=G.some(g=>vals(g).length),all=$('empty').checked||!has,vd=CO.filter(c=>!G.some(g=>P()[g]?.[c[0]]!=null)).map(c=>c[0]);$('grid').classList.toggle('all',all||CO.length-vd.length>4);document.querySelectorAll('[data-h]').forEach(h=>h.classList.toggle('void',vd.includes(h.dataset.h)));for(const g of G){const r=rate(g);let any=false;for(const c of CO){const i=$(`c-${g}-${c[0]}`),v=P()[g]?.[c[0]];if(v!=null)any=true;if(document.activeElement!==i)i.value=show(v);i.disabled=!ready||!edita;i.parentNode.className=(r[c[0]]||'')+(vd.includes(c[0])?' void':'')}
 $('r-'+g).hidden=!(all||any||$('r-'+g).contains(document.activeElement))}}
const panels=()=>G.filter(g=>vals(g).length>($('solo').checked?0:1));
function sub(g){const a=vals(g).map(x=>x[1]),lo=Math.min(...a),hi=Math.max(...a);return a.length<2?'Sem comparação':lo==hi?'Empate':`Diferença de ${rs(hi-lo)} (${Math.round((hi-lo)/lo*100)}%)`}
function drawTowers(){const p=panels();$('tw').innerHTML=p.map(g=>{const v=vals(g),hi=Math.max(...v.map(x=>x[1]));return `<div class="p${v.length>3?' wide':''}"><h3>${gn(g)}</h3><small>${sub(g).replace('Diferença de','Dif.')}</small><div class="cols">${v.map(([c,x])=>`<div class="c" title="${c[1]}: ${rs(x)}">${n2(x)}<i style="height:${(x/hi*84).toFixed(1)}%;background:${c[2]}"></i></div>`).join('')}</div><div class="nm">${v.map(([c])=>`<span>${c[1]}</span>`).join('')}</div></div>`}).join('')||'<p class="mut">As torres aparecem quando houver pelo menos dois preços no mesmo grupo.</p>'}
function drawArea(){const s=$('area'),W=s.clientWidth;if(!W)return;const H=340,g=$('grp').value,ds=Object.keys(days).sort().filter(d=>CO.some(c=>num(P(d)[g]?.[c[0]]))),on=CO.filter(c=>ds.some(d=>num(P(d)[g]?.[c[0]])));
 $('aleg').innerHTML=on.map(c=>`<span><i style="background:${c[2]}"></i>${c[1]}</span>`).join('');
 if(ds.length<2){s.innerHTML='';s.style.height='0';$('tip').textContent=ds.length?'Há só um dia com preço neste grupo. A montanha se forma a partir do segundo dia.':'Nenhum preço salvo neste grupo.';$('aleg').innerHTML='';return}
 s.style.height=H+'px';const hi=Math.max(...ds.flatMap(d=>on.map(c=>P(d)[g]?.[c[0]]).filter(num))),st=[10,20,50,100,200,500,1000].find(x=>hi/x<=5)||1000,top=Math.ceil(hi/st)*st,t0=+new Date(ds[0]+'T12:00'),t1=+new Date(ds.at(-1)+'T12:00'),x=d=>52+(new Date(d+'T12:00')-t0)/(t1-t0)*(W-76),y=v=>300-v/top*284;
 let o='';for(let v=0;v<=top;v+=st)o+=`<path d="M52 ${y(v)}H${W-24}" stroke="var(--line)"/><text x="46" y="${y(v)+4}" text-anchor="end" font-size="13" fill="var(--mut)">${v.toLocaleString('pt-BR')}</text>`;
 const k=Math.ceil(ds.length/Math.max(2,Math.floor(W/90)));ds.forEach((d,i)=>{if(i%k==0)o+=`<text x="${x(d)}" y="324" text-anchor="middle" font-size="13" fill="var(--mut)">${br(d).slice(0,5)}</text>`});
 for(const c of on){const q=ds.filter(d=>num(P(d)[g]?.[c[0]])),l=q.map(d=>x(d)+' '+y(P(d)[g][c[0]])).join('L');o+=`<path d="M${x(q[0])} 300L${l}L${x(q.at(-1))} 300Z" fill="${c[2]}" opacity=".12"/><path d="M${l}" fill="none" stroke="${c[2]}" stroke-width="2" stroke-linejoin="round"/>`+q.map(d=>`<circle cx="${x(d)}" cy="${y(P(d)[g][c[0]])}" r="4.5" fill="${c[2]}" stroke="var(--bg)" stroke-width="2"/>`).join('')}
 s.innerHTML=o+'<path id="cross" stroke="var(--mut)"/>';const tip=d=>{$('cross').setAttribute('d',`M${x(d)} 16V300`);$('tip').textContent=br(d)+': '+on.filter(c=>num(P(d)[g]?.[c[0]])).map(c=>c[1]+' '+rs(P(d)[g][c[0]])).join(' · ')};tip(ds.at(-1));
 s.onpointermove=s.onpointerdown=e=>{const m=e.clientX-s.getBoundingClientRect().left;tip(ds.reduce((a,b)=>Math.abs(x(b)-m)<Math.abs(x(a)-m)?b:a))}}
function drawRules(){for(const r of RULES){const i=$('q-'+r[0]);if(document.activeElement!==i)i.value=cfg[r[0]]||'';i.disabled=!ready||!edita}const m=maps[$('co').value]||{};for(const g of G){const i=$('m-'+g);if(document.activeElement!==i)i.value=m[g]||'';i.disabled=!ready||!edita}}
function draw(){$('day').value=cur;const s=stats(),ks=Object.keys(days).sort();$('head').textContent=headline(s);
 $('kpi').innerHTML=s.n?`<div><b>${s.ok}</b><span>${s.ok==1?'grupo':'grupos'} em que é a mais barata</span></div><div><b>${s.tie}</b><span>${s.tie==1?'grupo empatado':'grupos empatados'}</span></div><div><b>${s.gap?rs(s.gap.d):'R$ 0'}</b><span>${s.gap?`maior diferença a mais: ${gn(s.gap.g)}, contra ${s.gap.c}`:'nenhuma concorrente mais barata'}</span></div>`:'';
 $('prev').disabled=!ks.some(d=>d<cur);$('next').disabled=!ks.some(d=>d>cur);$('undo').disabled=!undo.length;$('undo').hidden=$('dica').hidden=!edita;const d=days[cur];$('msg').textContent=!ready?'':d?`Preços de ${br(cur)}${d.fonte?'. '+d.fonte:''}`:`Dia ${br(cur)} ainda em branco.`;
 drawTable();drawTowers();drawArea();drawRules()}
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v)||v=='pessoas'&&me?.papel!='admin')v=VIEWS[0];VIEWS.forEach(x=>$(x).hidden=x!=v);document.querySelectorAll('nav a').forEach(a=>{const on=a.hash=='#'+v;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});drawArea()}
const save=(tabela,linha)=>queue=queue.then(async()=>{const{error}=await sb.from(tabela).upsert(linha);if(error)throw error}).catch(()=>{$('msg').textContent='Não foi possível salvar. Confira a internet e tente de novo.';load()});
function put(day,g,c,v){const d=structuredClone(days[day]||{date:day,prices:{}});d.prices??={};d.prices[g]??={};if(v==null)delete d.prices[g][c];else d.prices[g][c]=v;days[day]=d;save('dias',{data:day,precos:d.prices,fonte:d.fonte||''});draw()}
function parse(t){t=t.trim().replace(/^R\$\s*/i,'');if(!t)return null;if(/^(x|n\/?e)$/i.test(t))return 'nf';if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return /^\d+(\.\d{1,2})?$/.test(t)&&+t>0?+t:undefined}
$('grid').addEventListener('change',e=>{const {g,c}=e.target.dataset,old=P()[g]?.[c]??null,v=parse(e.target.value);if(v===undefined){e.target.value=show(old);$('msg').textContent='Valor não reconhecido. Use o formato 351,95 ou x para não encontrado.';return}e.target.value=show(v);if(v!==old){undo.push([cur,g,c,old]);put(cur,g,c,v)}});
$('grid').addEventListener('focusin',e=>e.target.select?.());
$('grid').addEventListener('keydown',e=>{if(e.key!='Enter')return;const l=[...document.querySelectorAll(`#grid tr:not([hidden]) input[data-c="${e.target.dataset.c}"]`)];(l[l.indexOf(e.target)+1]||e.target).focus()});
$('undo').onclick=()=>{const u=undo.pop();if(u){cur=u[0];put(...u)}};
$('empty').onchange=drawTable;$('solo').onchange=drawTowers;$('grp').onchange=drawArea;$('co').onchange=drawRules;
$('day').onchange=e=>{if(e.target.value){cur=e.target.value;draw()}};
$('prev').onclick=()=>{cur=Object.keys(days).sort().filter(d=>d<cur).at(-1)||cur;draw()};$('next').onclick=()=>{cur=Object.keys(days).sort().find(d=>d>cur)||cur;draw()};
$('rules').addEventListener('change',e=>{cfg={...cfg,[e.target.dataset.q]:e.target.value.trim()};save('ajustes',{id:'busca',valor:cfg})});
$('map').addEventListener('change',e=>{const c=$('co').value;maps[c]={...maps[c],[e.target.dataset.m]:e.target.value.trim()};save('ajustes',{id:'eq-'+c,valor:maps[c]})});
// exportação: fundo branco, sempre igual ao que o dia mostra
const F='Figtree,Arial,sans-serif',txt=(x,t,a,b,s,w=600,c='#10231a',al='center')=>{x.font=`${w} ${s}px ${F}`;x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.fillText(t,a,b)};
function sheet(W,H,title){const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#00482b';x.fillRect(0,0,W,92);x.fillStyle='#a5e832';x.fillRect(0,92,W,6);txt(x,title,32,47,36,800,'#fff','left');txt(x,br(cur),W-32,47,30,800,'#a5e832','right');return [k,x]}
function imgT(){const gs=G.filter(g=>vals(g).length),W=1500,rh=38,H=98+22+50+gs.length*rh+76,[k,x]=sheet(W,H,'Comparativo de preços | Locadoras'),gw=150,cw=(W-64-gw)/6;let y=120;x.fillStyle='#333';x.fillRect(32,y,gw-3,47);txt(x,'Grupo',32+gw/2,y+24,21,800,'#fff');CO.forEach((c,i)=>{x.fillStyle=c[2];x.fillRect(32+gw+i*cw,y,cw-3,47);txt(x,c[1],32+gw+i*cw+cw/2,y+24,22,800,'#fff')});y+=50;
 const col={ok:'#a6e04a',mid:'#ffb566',bad:'#ff8078',tie:'#c3d8f5'};for(const g of gs){const r=rate(g);x.fillStyle='#dfe5e1';x.fillRect(32,y,gw-3,rh-3);txt(x,gn(g),32+gw/2,y+18,19,800);CO.forEach((c,i)=>{const v=P()[g]?.[c[0]];x.fillStyle=col[r[c[0]]]||'#f3f6f4';x.fillRect(32+gw+i*cw,y,cw-3,rh-3);if(v!=null)txt(x,num(v)?rs(v):'n/e',32+gw+i*cw+cw/2,y+18,19)});y+=rh}
 let lx=32;[['ok','Mais barato'],['mid','Intermediário'],['bad','Mais caro'],['tie','Empate geral'],[0,'Sem comparação']].forEach(([a,t])=>{x.fillStyle=col[a]||'#dfe5e1';x.fillRect(lx,y+26,24,24);txt(x,t,lx+34,y+39,19,600,'#10231a','left');lx+=x.measureText(t).width+74});return k}
function imgG(){const gs=G.filter(g=>vals(g).length>1),n=4,W=1500,ph=300,H=98+Math.ceil(gs.length/n)*ph+30,[k,x]=sheet(W,H,'Torres de preço por grupo (R$)'),pw=(W-64)/n;gs.forEach((g,i)=>{const X=32+i%n*pw,Y=122+Math.floor(i/n)*ph,v=vals(g),hi=Math.max(...v.map(q=>q[1])),s=Math.min(84,(pw-30)/v.length);txt(x,gn(g),X,Y+10,26,800,'#10231a','left');txt(x,sub(g),X,Y+38,17,400,'#51635a','left');v.forEach(([c,q],j)=>{const h=q/hi*150,cx=X+s*j+s/2;x.fillStyle=c[2];x.beginPath();x.roundRect(cx-17,Y+232-h,34,h,[5,5,0,0]);x.fill();txt(x,n2(q),cx,Y+220-h,16);txt(x,c[1],cx,Y+248,16,600,'#51635a')});x.fillStyle='#51635a';x.fillRect(X,Y+232,pw-30,1)});return k}
function wa(){const s=stats(),l=G.filter(g=>vals(g).length>1).map(g=>{const v=vals(g),lo=Math.min(...v.map(x=>x[1])),w=v.filter(x=>x[1]==lo).map(x=>x[0][1]).join(' e '),m=P()[g].localiza;return `• *${gn(g)}*: ${w} ${rs(lo)}`+(num(m)&&m>lo?` (Localiza ${rs(m)})`:'')});return `*Comparativo de preços - ${br(cur)}*\n\n${headline(s)}.\n\n*Menor preço por grupo*\n${l.join('\n')}`}
const blob=(k,t)=>new Promise(r=>k.toBlob(r,t,.92));
document.querySelector('footer').addEventListener('click',async e=>{const m=e.target.dataset.x;if(!m)return;const o=$('out');if(!G.some(g=>vals(g).length)){o.textContent='Este dia ainda não tem preços.';return}
 try{if(m=='w'){await navigator.clipboard.writeText(wa());o.textContent='Texto copiado.';return}
 await document.fonts.ready;let data,name;
 if(m=='p'){const pdf=new jspdf.jsPDF({orientation:'landscape',unit:'pt',format:'a4'}),pg=G.some(g=>vals(g).length>1)?[imgT(),imgG()]:[imgT()];pg.forEach((k,i)=>{if(i)pdf.addPage();const s=Math.min(794/k.width,547/k.height);pdf.addImage(k.toDataURL('image/jpeg',.92),'JPEG',(842-k.width*s)/2,24,k.width*s,k.height*s)});data=pdf.output('blob');name='comparativo-'+cur+'.pdf'}
 else{if(m=='g'&&!G.some(g=>vals(g).length>1)){o.textContent='As torres precisam de dois preços no mesmo grupo.';return}data=await blob(m=='t'?imgT():imgG(),'image/png');name=(m=='t'?'tabela-':'torres-')+cur+'.png'}
 const u=URL.createObjectURL(data),l=document.createElement('a');l.href=u;l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(u),30000);o.textContent='Arquivo gerado: '+name}catch(x){o.textContent=m=='w'?'Não foi possível copiar. Tente de novo.':'O arquivo não foi salvo. Tente de novo.'}});
addEventListener('hashchange',route);const ro=new ResizeObserver(drawArea);ro.observe($('montanha'));
// ---------- dados ----------
async function load(){const[a,b]=await Promise.all([sb.from('dias').select('data,precos,fonte').order('data',{ascending:false}).limit(120),sb.from('ajustes').select('id,valor')]);
 if(a.error||b.error){if(!ready)$('head').textContent='Não foi possível carregar os preços';$('msg').textContent='Confira a internet e abra a página de novo.';return}
 days={};a.data.forEach(d=>days[d.data]={date:d.data,prices:d.precos,fonte:d.fonte});cfg={};maps={};b.data.forEach(x=>{if(x.id=='busca')cfg=x.valor;else if(x.id.startsWith('eq-'))maps[x.id.slice(3)]=x.valor});
 ready=true;cur||=Object.keys(days).sort().at(-1)||iso(new Date());draw()}
// ---------- pessoas (só administrador) ----------
const PAPEL={leitor:'Só visualiza',editor:'Edita preços',admin:'Administrador'},ST={pendente:'Aguardando',aprovado:'Aprovado',recusado:'Sem acesso'};
async function people(){if(me?.papel!='admin')return;const{data,error}=await sb.from('perfis').select('id,nome,email,status,papel').order('criado_em',{ascending:false});if(error){$('pm').textContent='Não foi possível carregar a lista.';return}
 const o={pendente:0,aprovado:1,recusado:2};data.sort((a,b)=>o[a.status]-o[b.status]);const n=data.filter(p=>p.status=='pendente').length;$('n').hidden=!n;$('n').textContent=n;$('pm').textContent=n?`${n} ${n==1?'pessoa aguardando':'pessoas aguardando'} a sua decisão.`:'Ninguém aguardando.';
 $('pl').innerHTML=data.map(p=>`<div class="who" data-id="${esc(p.id)}"><div><strong>${esc(p.nome||'Sem nome')}</strong> <span class="tag ${esc(p.status)}">${ST[p.status]||''}</span><br><span class="mut">${esc(p.email)}</span></div>`+(p.id==me.id?'<span class="mut">Você</span>':`<div class="row">${p.status=='aprovado'?`<select class="f" id="pp-${esc(p.id)}" aria-label="Permissão de ${esc(p.nome)}">${Object.keys(PAPEL).map(k=>`<option value="${k}"${k==p.papel?' selected':''}>${PAPEL[k]}</option>`).join('')}</select><button data-s="recusado">Remover acesso</button>`:`<button class="go" style="width:auto" data-s="aprovado">Aprovar</button>${p.status=='pendente'?'<button data-s="recusado">Recusar</button>':''}`}</div>`)+'</div>').join('')}
async function decide(id,muda){const{data,error}=await sb.from('perfis').update(muda).eq('id',id).select('id');await people();if(error||!data?.length)$('pm').textContent='A mudança não foi salva. Tente de novo.'}
$('pl').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){e.target.disabled=true;decide(e.target.closest('.who').dataset.id,s=='aprovado'?{status:s,papel:'leitor'}:{status:s})}});
$('pl').addEventListener('change',e=>decide(e.target.closest('.who').dataset.id,{papel:e.target.value}));
$('rel').onclick=people;
// ---------- entrada ----------
const campo=(id,t,tipo,ac,ex='')=>`<label>${t}<span class="${tipo=='password'?'pw':''}"><input class="f" id="${id}" type="${tipo}" autocomplete="${ac}" required ${ex}>${tipo=='password'?`<button type="button" data-ver="${id}">Mostrar</button>`:''}</span></label>`;
const NOVA='minlength="8" maxlength="72"',lk=(v,t)=>`<button type="button" class="lk" data-v="${v}">${t}</button>`;
const TELAS={
 entrar:['Entrar','Use o e-mail e a senha do seu cadastro.',campo('em','E-mail','email','email')+campo('se','Senha','password','current-password')+'<button class="go">Entrar</button>',lk('esqueci','Esqueci minha senha')+'<br>'+lk('cadastrar','Criar cadastro')],
 cadastrar:['Criar cadastro','Depois do cadastro, o administrador precisa liberar a sua entrada.',campo('no','Nome completo','text','name','maxlength="80"')+campo('em','E-mail','email','email')+campo('se','Crie uma senha (mínimo de 8 caracteres)','password','new-password',NOVA)+campo('s2','Repita a senha','password','new-password',NOVA)+'<button class="go">Cadastrar</button>',lk('entrar','Já tenho cadastro')],
 esqueci:['Recuperar senha','Você recebe um link por e-mail para criar uma senha nova.',campo('em','E-mail','email','email')+'<button class="go">Enviar link</button>',lk('entrar','Voltar')],
 nova:['Criar senha nova','Escolha uma senha com pelo menos 8 caracteres.',campo('se','Senha nova','password','new-password',NOVA)+campo('s2','Repita a senha nova','password','new-password',NOVA)+'<button class="go">Salvar senha</button>',''],
 aguardando:['Cadastro recebido','O administrador ainda precisa liberar a sua entrada. Esta tela verifica sozinha a cada 20 segundos.','<button class="go">Verificar agora</button>',lk('sair','Sair')],
 recusado:['Acesso não liberado','Este cadastro está sem acesso. Se achar que é engano, fale com o administrador.','<button class="go">Verificar de novo</button>',lk('sair','Sair')]};
let tela='',relogio=0;
const aviso=(t,ruim)=>{$('an').textContent=t||'';$('an').classList.toggle('err',!!ruim)};
function abre(v,t,ruim){const m=$('em')?.value||'';tela=v;clearInterval(relogio);const[h,s,f,p]=TELAS[v];$('app').hidden=true;$('auth').hidden=false;$('at').textContent=h;$('as').textContent=s;$('af').innerHTML=`<form id="fo">${f}</form><div style="margin-top:10px">${p}</div>`;if($('em'))$('em').value=m;aviso(t,ruim);if(v=='aguardando')relogio=setInterval(entra,20000)}
const ERR={invalid_credentials:'E-mail ou senha incorretos.',email_not_confirmed:'Confirme o seu e-mail pelo link que enviamos antes de entrar.',weak_password:'Essa senha é fraca. Escolha outra, mais longa.',same_password:'A senha nova precisa ser diferente da atual.',over_email_send_rate_limit:'Muitos e-mails foram pedidos agora há pouco. Espere um pouco e tente de novo.',over_request_rate_limit:'Muitas tentativas seguidas. Espere alguns minutos.',email_address_not_authorized:'O envio de e-mails do site ainda não foi configurado. Avise o administrador.',email_address_invalid:'Esse e-mail não parece válido.',signup_disabled:'Os cadastros estão fechados no momento.',user_already_exists:'Já existe um cadastro com esse e-mail. Entre ou recupere a senha.'};
const diz=e=>ERR[e?.code]||'Não deu certo. Confira a internet e tente de novo.';
async function entra(){const{data:{session}}=await sb.auth.getSession();if(!session)return abre('entrar');if(sessionStorage.nova)return abre('nova');
 const{data,error}=await sb.from('perfis').select('id,nome,status,papel').eq('id',session.user.id).maybeSingle();
 if(error){if(tela!='aguardando')abre('entrar','Não foi possível verificar o seu acesso. Confira a internet e tente de novo.',1);return}
 if(!data){await sb.auth.signOut({scope:'local'});return abre('entrar','Este cadastro não existe mais.',1)}
 if(data.status!='aprovado'){const v=data.status=='pendente'?'aguardando':'recusado';if(tela!=v)abre(v);return}
 clearInterval(relogio);tela='';me=data;edita=data.papel!='leitor';$('auth').hidden=true;$('app').hidden=false;$('tp').hidden=data.papel!='admin';route();await load();people()}
async function sair(){await sb.auth.signOut({scope:'local'});sessionStorage.removeItem('nova');location.replace(AQUI)}
$('sair').onclick=sair;
$('auth').addEventListener('click',e=>{const d=e.target.dataset;if(d.v=='sair')sair();else if(d.v)abre(d.v);else if(d.ver){const i=$(d.ver),m=i.type=='password';i.type=m?'text':'password';e.target.textContent=m?'Ocultar':'Mostrar'}});
$('auth').addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('.go'),em=$('em')?.value.trim(),se=$('se')?.value;aviso('');
 if($('s2')&&$('s2').value!=se)return aviso('As duas senhas não são iguais.',1);b.disabled=true;
 try{
  if(tela=='entrar'){const{error}=await sb.auth.signInWithPassword({email:em,password:se});if(error)aviso(diz(error),1);else await entra()}
  else if(tela=='cadastrar'){const{data,error}=await sb.auth.signUp({email:em,password:se,options:{data:{nome:$('no').value.trim()},emailRedirectTo:AQUI}});if(error)aviso(diz(error),1);else if(data.session)await entra();else abre('entrar','Quase lá: abra o link que enviamos para o seu e-mail. Se você já tinha cadastro, é só entrar ou recuperar a senha.')}
  else if(tela=='esqueci'){const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:AQUI});if(error)aviso(diz(error),1);else abre('entrar','Se houver um cadastro com esse e-mail, o link chega em alguns minutos. Olhe também o spam.')}
  else if(tela=='nova'){const{error}=await sb.auth.updateUser({password:se});if(error)aviso(diz(error),1);else{sessionStorage.removeItem('nova');await entra()}}
  else await entra()
 }catch{aviso(diz(),1)}finally{b.disabled=false}});
if(volta.get('type')=='recovery'&&volta.get('access_token'))sessionStorage.nova='1';
sb.auth.onAuthStateChange(ev=>{if(ev=='PASSWORD_RECOVERY'){sessionStorage.nova='1';setTimeout(()=>abre('nova'))}else if(ev=='SIGNED_OUT'&&me)location.replace(AQUI)});
document.addEventListener('visibilitychange',async()=>{if(document.hidden||!me||$('grid').contains(document.activeElement))return;await queue;const{data}=await sb.from('perfis').select('status,papel').eq('id',me.id).maybeSingle();if(!data)return;if(data.status!='aprovado'||data.papel!=me.papel)return location.reload();load();people()});
if(volta.get('error')){history.replaceState(null,'',AQUI);abre(volta.get('error_code')=='otp_expired'?'esqueci':'entrar',volta.get('error_code')=='otp_expired'?'Esse link venceu ou já foi usado. Peça outro.':'O link não funcionou. Tente de novo.',1)}else entra().catch(()=>abre('entrar',diz(),1));
}

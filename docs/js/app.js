
const REPO='ssamuT768/Astra-Texture-Manager',app=document.getElementById('app');
const url=p=>`https://raw.githubusercontent.com/${REPO}/HEAD/`+p.split('/').map(encodeURIComponent).join('/');
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(Boolean));return e};
const text=async p=>{const r=await fetch(url(p));return r.ok?(await r.text()).replace(/^\uFEFF|\0/g,''):''};
let packs=[],failed=false,q='',res='',tag='';
async function load(){try{const r=await fetch(`https://api.github.com/repos/${REPO}/git/trees/HEAD?recursive=1`);if(!r.ok)throw 0;
const d={};for(const{path,type}of(await r.json()).tree){const p=path.split('/');if(type=='blob'&&p.length>1&&p[0]!='docs')(d[p[0]]??=[]).push(path)}
packs=(await Promise.all(Object.entries(d).filter(([,f])=>f.some(x=>/\/(uwp|opticraft)\/data(-\d+)?\.zip$/i.test(x))).map(async([name,f])=>{
const find=n=>f.find(x=>x.toLowerCase()==(name+'/'+n).toLowerCase()),cf=find('config.txt')??find('configs.txt'),vf=find('video.txt');
const[c,v]=await Promise.all([cf?text(cf):'',vf?text(vf):'']);
const lines=c.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),tags=lines.map(l=>l.match(/^\[tag\]\s*(.+?)\s*(#[0-9a-f]{6})$/i)).filter(Boolean);
return{name,tags,lines:lines.filter(l=>!/^\[tag\]/i.test(l)),res:name.match(/(\d+)x/i)?.[1]??'',sky:/^\[positivo\].*skybox/im.test(c),
vid:v.match(/(?:[?&]v=|youtu\.be\/|\/(?:shorts|embed|live)\/)([\w-]{11})/)?.[1],
pics:f.filter(x=>/\/images\/[^/]+\.(png|jpe?g|webp|gif)$/i.test(x)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(url)}})))}catch{failed=true}route()}
const chip=m=>{const s=h('span',{className:'lg',textContent:m[1]});s.style.setProperty('--c',m[2]);return s};
const ytImg=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const thumb=p=>p.vid?ytImg(p.vid):p.pics[0];
const card=p=>h('a',{className:'card',href:'#/pack/'+encodeURIComponent(p.name)},thumb(p)?h('img',{src:thumb(p),loading:'lazy',alt:p.name}):h('span',{className:'ph',textContent:'✦'}),
h('div',{},h('b',{textContent:p.name}),h('span',{className:'row'},p.res&&chip([0,p.res+'x','#3b9bea']),p.sky&&chip([0,'SkyBox','#22c55e']),...p.tags.map(chip))));
const grid=l=>l.length?h('div',{className:'grid'},...l.map(card)):h('p',{textContent:failed?'No se pudo cargar la lista. Espera unos minutos y recarga.':'No hay texturas para mostrar.'});
const search=()=>h('input',{placeholder:'Buscar texturas…',value:q,ariaLabel:'Buscar',onkeydown:e=>{if(e.key=='Enter'){q=e.target.value;res=tag='';location.hash='#/packs';route()}}});
const allTags=()=>[...new Map(packs.flatMap(p=>p.tags).map(t=>[t[1],t])).values()];
const quick=(label,set)=>h('button',{className:'btn',textContent:label,onclick:()=>{q=res=tag='';set();location.hash='#/packs';route()}});
function home(){const sec=(t,l)=>l.length?[h('h2',{textContent:t}),grid(l.slice(0,8))]:[];
app.replaceChildren(h('section',{className:'hero'},h('h1',{innerHTML:'Texturas PvP para <span class="g">MCPE 0.15.10</span>'}),h('p',{textContent:'Cielos SkyBox, espadas, bloques y más. Elige tu pack y aplícalo con Astra Texture Manager.'}),search(),
h('div',{className:'row center'},...[...new Set(packs.map(p=>p.res).filter(Boolean))].map(r=>quick(r+'x',()=>res=r)),...allTags().map(t=>quick(t[1],()=>tag=t[1])))),
...sec('Texturas con SkyBox',packs.filter(p=>p.sky)),...sec('Anime',packs.filter(p=>p.tags.some(t=>t[1]=='Anime'))),h('h2',{textContent:'Todas las texturas'}),grid(packs))}
function list(){const out=h('div'),draw=()=>out.replaceChildren(grid(packs.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())&&(!res||p.res==res)&&(!tag||p.tags.some(t=>t[1]==tag)))));
const sel=(label,vals,cur,set)=>h('select',{ariaLabel:label,onchange:e=>{set(e.target.value);draw()}},h('option',{value:'',textContent:label}),...vals.map(([v,t])=>h('option',{value:v,textContent:t,selected:v==cur})));
const s=search();s.oninput=()=>{q=s.value;draw()};
app.replaceChildren(h('h2',{textContent:'Texturas'}),h('div',{className:'row'},s,sel('Resolución',[...new Set(packs.map(p=>p.res).filter(Boolean))].map(r=>[r,r+'x']),res,v=>res=v),sel('Tag',allTags().map(t=>[t[1],t[1]]),tag,v=>tag=v)),h('p',{textContent:' '}),out);draw()}
function pack(name){const p=packs.find(x=>x.name==name);if(!p)return app.replaceChildren(h('h2',{textContent:'Textura no encontrada'}));
const big=p.pics[0]&&h('img',{className:'big',src:p.pics[0],alt:name});
let video;
if(p.vid){video=h('button',{className:'poster',ariaLabel:'Reproducir video'},h('img',{src:ytImg(p.vid),alt:name}),h('span',{textContent:'▶'}));
video.onclick=()=>{if(location.protocol=='file:')return open('https://www.youtube.com/watch?v='+p.vid,'_blank');
video.replaceWith(h('iframe',{src:`https://www.youtube-nocookie.com/embed/${p.vid}?autoplay=1`,allow:'autoplay; fullscreen; encrypted-media',allowFullscreen:true,title:'Video de '+name,referrerPolicy:'strict-origin-when-cross-origin'}))}}
const linked=t=>t.split(/(https:\/\/\S+)/).map((x,i)=>i%2?h('a',{href:x,target:'_blank',rel:'noopener',textContent:x}):x);
const step=(n,title,...k)=>h('section',{className:'box step'},h('i',{textContent:n}),h('h3',{textContent:title}),...k);
const release='https://github.com/'+REPO+'/releases/latest';
app.replaceChildren(h('h2',{textContent:name}),h('div',{className:'pack'},
h('div',{className:'col'},video,big,p.pics.length>1&&h('div',{className:'thumbs'},...p.pics.map(src=>h('img',{src,alt:'',onclick:()=>big.src=src}))),!video&&!big&&h('div',{className:'box',textContent:'No hay contenido disponible'}),
step(1,'Instala la app',h('p',{textContent:'Descarga Astra Texture Manager e instálalo. Solo se hace una vez.'}),h('p',{},h('a',{className:'btn',href:release,textContent:'Descargar la app'}))),
step(2,'Descarga la textura',h('p',{textContent:'Pulsa Download y acepta abrir Astra Texture Manager cuando el navegador lo pregunte.'})),
step(3,'Cómo usar la textura',h('ol',{},...['Cierra Minecraft si está abierto.','Elige la carpeta del juego la primera vez.','Pulsa Aplicar y espera a que termine la barra.','El juego se abre solo. Para volver atrás, usa Volver a default.'].map(t=>h('li',{textContent:t}))))),
h('aside',{className:'col box'},h('span',{className:'row'},p.res&&chip([0,p.res+'x','#3b9bea']),...p.tags.map(chip)),h('a',{className:'btn main',textContent:'⬇ Download',href:'astra://aplicar/'+encodeURIComponent(name)}),
h('small',{textContent:'Se abre en Astra Texture Manager. Si no pasa nada, instala o actualiza la app.'}),
h('ul',{},...p.lines.map(l=>{const m=l.match(/^\[(positivo|negativo)\]\s*(.*)$/i);return h('li',{className:m?(m[1].toLowerCase()=='positivo'?'si':'no'):''},h('span',{},...linked(m?m[2]:l)))})))),
h('h2',{textContent:'También te puede gustar'}),grid(packs.filter(x=>x!=p).sort(()=>Math.random()-.5).slice(0,4)))}
function faq(){app.replaceChildren(h('h2',{textContent:'Ayuda'}),...[['¿Cómo aplico una textura?','Instala Astra Texture Manager, entra a una textura y pulsa Download.'],['¿Para qué versión son?','Para Minecraft PE 0.15.10, en UWP y OptiCraft.'],['¿Puedo volver a la original?','Sí, con el botón Volver a default de la app.']].map(([a,b])=>h('details',{className:'box'},h('summary',{textContent:a}),h('p',{textContent:b}))))}
function route(){const[,page,arg]=location.hash.split('/');scrollTo(0,0);page=='packs'?list():page=='pack'?pack(decodeURIComponent(arg??'')):page=='faq'?faq():home()}
onhashchange=route;app.textContent='Cargando texturas…';load();
const c=document.getElementById('s'),x=c.getContext('2d'),st=Array.from({length:150},()=>[Math.random(),Math.random(),Math.random()*7]),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function draw(t){c.width=innerWidth;c.height=innerHeight;x.fillStyle='#fff';for(const[a,b,f]of st){x.globalAlpha=still?.5:Math.max(0,Math.sin(t/900+f));x.fillRect(a*c.width,b*c.height,2,2)}requestAnimationFrame(draw)})(0);

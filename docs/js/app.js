
const REPO='ssamuT768/Astra-Texture-Manager',app=document.getElementById('app');
const url=p=>`https://raw.githubusercontent.com/${REPO}/HEAD/`+p.split('/').map(encodeURIComponent).join('/');
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(Boolean));return e};
const text=async p=>{const r=await fetch(url(p));return r.ok?(await r.text()).replace(/^\uFEFF|\0/g,''):''};
let packs=[],failed=false,q='',res='',tag='',heroTimer=null;
let api='';
async function counter(){try{const t=(await text('docs/counter.txt')).trim().replace(/\/+$/,'');if(!/^https:\/\/[\w.-]+\.workers\.dev$/.test(t))return;api=t;
const c=await(await fetch(api+'/counts',{signal:AbortSignal.timeout(4000)})).json();packs.forEach(p=>p.n=c[p.name]??0)}catch{}}
const hit=name=>api&&fetch(api+'/hit',{method:'POST',body:name,keepalive:true}).catch(()=>{});
async function load(){try{const r=await fetch(`https://api.github.com/repos/${REPO}/git/trees/HEAD?recursive=1`);if(!r.ok)throw 0;
const d={};for(const{path,type}of(await r.json()).tree){const p=path.split('/');if(type=='blob'&&p.length>1&&p[0]!='docs')(d[p[0]]??=[]).push(path)}
packs=(await Promise.all(Object.entries(d).filter(([,f])=>f.some(x=>/\/(uwp|opticraft)\/data(-\d+)?\.zip$/i.test(x))).map(async([name,f])=>{
const find=n=>f.find(x=>x.toLowerCase()==(name+'/'+n).toLowerCase()),cf=find('config.txt')??find('configs.txt'),vf=find('video.txt'),df=find('date.txt');
const[c,v,date]=await Promise.all([cf?text(cf):'',vf?text(vf):'',df?text(df):'']);
const lines=c.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),tags=lines.map(l=>l.match(/^\[tag\]\s*(.+?)\s*(#[0-9a-f]{6})$/i)).filter(Boolean);
const zipsOf=(kind)=>{const re=new RegExp('/'+kind+'/','i'),list=f.filter(x=>re.test(x)&&/data(-\d+)?\.zip$/i.test(x));
const parts=list.map(x=>[x,+(x.match(/data-(\d+)\.zip$/i)?.[1]??0)]).filter(p=>p[1]).sort((a,b)=>a[1]-b[1]);
let data=list.find(x=>/\/data\.zip$/i.test(x));data=data?[data]:(parts.length&&parts.every((p,i)=>p[1]==i+1)?parts.map(p=>p[0]):[]);
const bin=kind=='opticraft'?f.find(x=>/\/opticraft\/bin\.zip$/i.test(x)):null;return bin?[...data,bin]:data};
return{name,tags,date:date.trim(),n:0,lines:lines.filter(l=>!/^\[tag\]/i.test(l)),res:name.match(/(\d+)x/i)?.[1]??'',sky:/^\[positivo\].*skybox/im.test(c),
vid:v.match(/(?:[?&]v=|youtu\.be\/|\/(?:shorts|embed|live)\/)([\w-]{11})/)?.[1],
pics:f.filter(x=>/\/images\/[^/]+\.(png|jpe?g|webp|gif)$/i.test(x)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(url),
zips:{uwp:zipsOf('uwp'),opticraft:zipsOf('opticraft')}}})));await counter()}catch{failed=true}route()}
const chip=m=>{const s=h('span',{className:'lg',textContent:m[1]});s.style.setProperty('--c',m[2]);return s};
const ytImg=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const thumb=p=>p.pics[0]||(p.vid?ytImg(p.vid):'');
const card=p=>h('a',{className:'card',href:'#/pack/'+encodeURIComponent(p.name)},
  thumb(p)?h('img',{src:thumb(p),loading:'lazy',alt:p.name}):h('span',{className:'ph',textContent:'✦'}),
  h('div',{className:'card-body'},h('b',{textContent:p.name}),
    h('span',{className:'row'},p.res&&chip([0,p.res+'x','#3b9bea']),p.sky&&chip([0,'SkyBox','#22c55e']),...p.tags.slice(0,3).map(chip),p.n>0&&chip([0,'⬇ '+p.n,'#9ca3af']))));
const grid2=l=>l.length?h('div',{className:'grid-2'},...l.map(card)):h('p',{textContent:failed?'No se pudo cargar la lista.':'No hay texturas.'});
const grid=l=>l.length?h('div',{className:'grid'},...l.map(card)):h('p',{textContent:failed?'No se pudo cargar la lista. Espera unos minutos y recarga.':'No hay texturas para mostrar.'});
const allTags=()=>[...new Map(packs.flatMap(p=>p.tags).map(t=>[t[1],t])).values()];
function downloadApp(){
  modal('Elige tu versión',
    h('p',{textContent:'¿Tu Windows es de 64 o de 32 bits?'}),
    h('div',{className:'row center'},
      h('button',{className:'btn main',type:'button',textContent:'64 bits',onclick:()=>downloadSetup('x64')}),
      h('button',{className:'btn main',type:'button',textContent:'32 bits',onclick:()=>downloadSetup('x86')})))}
async function downloadSetup(arch){
  closeModal();
  try{const r=await fetch(`https://api.github.com/repos/${REPO}/releases/latest`,{cache:'no-cache'});if(!r.ok)throw 0;
  const a=(await r.json()).assets?.find(x=>x.name===`AstraTextureManager_Setup_${arch}.exe`);
  if(!a?.browser_download_url)throw 0;
  const ael=h('a',{href:a.browser_download_url,download:a.name,rel:'noopener'});document.body.append(ael);ael.click();ael.remove()}
  catch{location.href=`https://github.com/${REPO}/releases/latest`}}
document.getElementById('dl-app')?.addEventListener('click',e=>{e.preventDefault();downloadApp()});
document.getElementById('search-btn')?.addEventListener('click',()=>{location.hash='#/packs';setTimeout(()=>document.querySelector('.search-bar input')?.focus(),50)});

function heroBanner(list){
  const slides=list.filter(p=>thumb(p)).slice(0,8);
  if(!slides.length)return h('div',{className:'hero-banner'},h('div',{className:'hero-info'},h('h2',{textContent:'Astra Packs'})));
  let i=0;
  const stage=h('div',{className:'hero-slides'}),dots=h('div',{className:'hero-dots'});
  const nodes=slides.map((p,idx)=>{
    const el=h('div',{className:'hero-slide'+(idx===0?' on':'')},
      h('img',{src:thumb(p),alt:p.name}),
      h('div',{className:'veil'}),
      h('div',{className:'hero-info'},
        h('h2',{textContent:p.name}),
        h('span',{className:'row'},p.res&&chip([0,p.res+'x','#3b9bea']),p.sky&&chip([0,'SkyBox','#22c55e']),...p.tags.slice(0,4).map(chip)),
        h('div',{className:'row'},
          h('a',{className:'btn main',href:'#/pack/'+encodeURIComponent(p.name),textContent:'Ver textura'}),
          h('button',{className:'btn main',type:'button',textContent:'⬇ Download',onclick:e=>{e.preventDefault();openDownload(p)}}))));
    const d=h('button',{type:'button',className:idx===0?'on':'',ariaLabel:'Slide '+(idx+1)});
    d.onclick=()=>go(idx);dots.append(d);stage.append(el);return el;
  });
  function go(n){i=(n+slides.length)%slides.length;nodes.forEach((el,j)=>el.classList.toggle('on',j===i));[...dots.children].forEach((d,j)=>d.classList.toggle('on',j===i))}
  clearInterval(heroTimer);heroTimer=setInterval(()=>go(i+1),5500);
  return h('div',{className:'hero-banner'},stage,h('div',{className:'hero-fade'}),dots);
}

function home(){
  clearInterval(heroTimer);
  const withArt=packs.filter(p=>thumb(p));
  const byDate=[...packs].sort((a,b)=>b.date.localeCompare(a.date)),byUse=[...packs].sort((a,b)=>b.n-a.n);
  // cada textura sale una sola vez en la página (el carrusel de arriba no cuenta)
  const used=new Set();
  const take=(l,max=Infinity)=>{const out=l.filter(p=>!used.has(p.name)).slice(0,max);out.forEach(p=>used.add(p.name));return out};
  const withThumb=l=>l.filter(p=>thumb(p));
  const [newest]=take(withThumb(byDate),1),[top]=take(withThumb(byUse),1);
  const featCard=(label,p)=>p?h('a',{className:'feat-card',href:'#/pack/'+encodeURIComponent(p.name)},
    h('img',{src:thumb(p),alt:p.name}),h('div',{className:'lab'},h('span',{textContent:label}),p.name)):'';
  // las tags con menos texturas eligen portada primero
  const tags=allTags(),has=(p,t)=>p.tags.some(x=>x[1]===t[1]),covers=new Map();
  [...tags].sort((a,b)=>withArt.filter(p=>has(p,a)).length-withArt.filter(p=>has(p,b)).length)
    .forEach(t=>covers.set(t[1],take(withArt.filter(p=>has(p,t)),1)[0]));
  const tagCard=t=>{
    const cover=covers.get(t[1]);
    return h('a',{className:'tag-card',href:'#/packs',onclick:()=>{tag=t[1];q=res='';}},
      cover?h('img',{src:thumb(cover),alt:t[1],loading:'lazy'}):h('span',{style:`position:absolute;inset:0;background:linear-gradient(135deg,${t[2]},#160d30)`}),
      h('b',{textContent:t[1]}));
  };
  const section=(title,l)=>l.length?h('section',{},h('h2',{textContent:title}),grid2(l)):'';
  const recent=take(byDate,8),popular=take(byUse,8),rest=take(packs);
  app.replaceChildren(
    heroBanner(withArt.length?withArt:packs),
    h('section',{className:'feat'},h('div',{className:'feat-row'},featCard('RECIENTES',newest),featCard('POPULARES',top))),
    tags.length?h('section',{},h('h2',{textContent:'Explorar por tag'}),h('div',{className:'tag-rail'},...tags.map(tagCard))):'',
    section('Recientes',recent),
    section('Populares',popular),
    section('Más texturas',rest),
    packs.length?'':grid2(packs)
  );
}
function list(){
  clearInterval(heroTimer);
  const out=h('div'),draw=()=>out.replaceChildren(grid2(packs.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())&&(!res||p.res==res)&&(!tag||p.tags.some(t=>t[1]==tag)))));
  const sel=(label,vals,cur,set)=>h('select',{ariaLabel:label,onchange:e=>{set(e.target.value);draw()}},h('option',{value:'',textContent:label}),...vals.map(([v,t])=>h('option',{value:v,textContent:t,selected:v==cur})));
  const s=h('input',{placeholder:'Buscar texturas…',value:q,ariaLabel:'Buscar'});s.oninput=()=>{q=s.value;draw()};
  app.replaceChildren(h('div',{className:'search-bar'},s),h('div',{className:'row center'},
    sel('Resolución',[...new Set(packs.map(p=>p.res).filter(Boolean))].map(r=>[r,r+'x']),res,v=>res=v),
    sel('Tag',allTags().map(t=>[t[1],t[1]]),tag,v=>tag=v)),h('p',{textContent:' '}),out);draw();
}
/* —— popups de descarga —— */
function closeModal(){document.querySelector('.modal')?.remove()}
function modal(title,...kids){closeModal();
const m=h('div',{className:'modal',onclick:e=>{if(e.target==m)closeModal()}},
h('div',{className:'box modal-box'},h('b',{textContent:title}),...kids,
h('button',{className:'btn',textContent:'Cancelar',onclick:closeModal})));
document.body.append(m);return m}
function crc32(buf){let c=~0;for(let i=0;i<buf.length;i++){c^=buf[i];for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1}return~c>>>0}
function u16(n){const a=new Uint8Array(2);new DataView(a.buffer).setUint16(0,n,true);return a}
function u32(n){const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n,true);return a}
function zipStore(files){const locals=[],central=[],enc=s=>new TextEncoder().encode(s);let off=0;
for(const{name,data}of files){const n=enc(name),crc=crc32(data),sz=data.length;
const local=new Uint8Array([0x50,0x4b,0x03,0x04,...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(sz),...u32(sz),...u16(n.length),...u16(0),...n,...data]);
locals.push(local);central.push(new Uint8Array([0x50,0x4b,0x01,0x02,...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(sz),...u32(sz),...u16(n.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off),...n]));
off+=local.length}
const cen=central.reduce((a,b)=>a+b.length,0),end=new Uint8Array([0x50,0x4b,0x05,0x06,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cen),...u32(off),...u16(0)]);
const out=new Uint8Array(off+cen+end.length);let p=0;for(const x of locals){out.set(x,p);p+=x.length}for(const x of central){out.set(x,p);p+=x.length}out.set(end,p);return out}
async function downloadVariant(p,kind){const paths=p.zips[kind];if(!paths?.length){alert('Esta textura no tiene versión '+kind+'.');return}
closeModal();
try{const files=[];for(const path of paths){const r=await fetch(url(path));if(!r.ok)throw 0;files.push({name:path.split('/').pop(),data:new Uint8Array(await r.arrayBuffer())})}
const blob=new Blob([files.length==1?files[0].data:zipStore(files)],{type:'application/zip'});
const a=h('a',{href:URL.createObjectURL(blob),download:p.name+'.zip'});a.click();URL.revokeObjectURL(a.href);hit(p.name)}
catch{alert('No se pudo descargar. Revisa tu conexión.')}}
function openDownload(p){
modal('¿Desde dónde descargas?',
h('div',{className:'row center',style:'margin-top:10px'},
h('button',{className:'btn main',textContent:'Computadora',onclick:()=>openPC(p)}),
h('button',{className:'btn',textContent:'Mobile',onclick:()=>modal('Mobile',h('p',{textContent:'Por ahora las texturas se aplican desde la PC con Astra Texture Manager. En el móvil puedes ver la galería y los videos.'}))})))}
function openPC(p){
modal('Computadora',
h('p',{textContent:'Elige cómo quieres obtener la textura.'}),
h('div',{className:'row center'},
h('button',{className:'btn main',textContent:'Tengo la App',onclick:()=>{closeModal();location.href='astra://aplicar/'+encodeURIComponent(p.name)}}),
h('button',{className:'btn',textContent:'Descarga Manual',onclick:()=>openManual(p)})))}
function openManual(p){
modal('Descarga Manual',
h('p',{textContent:'Elige la versión del juego. El archivo se descargará como '+p.name+'.zip'}),
h('div',{className:'row center'},
h('button',{className:'btn main',textContent:'Opticraft',onclick:()=>downloadVariant(p,'opticraft')}),
h('button',{className:'btn main',textContent:'UWP (launchers)',onclick:()=>downloadVariant(p,'uwp')})))}
function carousel(p){
  const slides=[];
  if(p.vid)slides.push({type:'video',id:p.vid});
  for(const src of p.pics)slides.push({type:'img',src});
  if(!slides.length)return h('div',{className:'box',textContent:'No hay contenido disponible'});
  let i=0;
  const stage=h('div',{className:'car-stage'}),dots=h('div',{className:'car-dots'});
  const prev=h('button',{className:'car-arr car-prev',type:'button',ariaLabel:'Anterior',textContent:'‹'});
  const next=h('button',{className:'car-arr car-next',type:'button',ariaLabel:'Siguiente',textContent:'›'});
  function show(n){
    i=(n+slides.length)%slides.length;
    const s=slides[i];stage.replaceChildren();
    if(s.type==='video'){
      const poster=h('button',{className:'poster',type:'button',ariaLabel:'Reproducir video'},
        h('img',{src:ytImg(s.id),alt:p.name}),h('span',{textContent:'▶'}));
      poster.onclick=()=>{
        if(location.protocol==='file:')return open('https://www.youtube.com/watch?v='+s.id,'_blank');
        stage.replaceChildren(h('iframe',{src:`https://www.youtube-nocookie.com/embed/${s.id}?autoplay=1`,allow:'autoplay; fullscreen; encrypted-media',allowFullscreen:true,title:'Video de '+p.name,referrerPolicy:'strict-origin-when-cross-origin'}));
      };
      stage.append(poster);
    }else stage.append(h('img',{className:'car-img',src:s.src,alt:p.name}));
    [...dots.children].forEach((d,j)=>d.classList.toggle('on',j===i));
    prev.style.display=next.style.display=slides.length>1?'':'none';
  }
  slides.forEach((_,j)=>{const d=h('button',{className:'car-dot',type:'button',ariaLabel:'Slide '+(j+1)});d.onclick=()=>show(j);dots.append(d)});
  prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);
  let x0=null;stage.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  stage.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)show(i+(dx<0?1:-1))},{passive:true});
  show(0);
  return h('div',{className:'carousel'},stage,prev,next,slides.length>1&&dots);
}
function pack(name){clearInterval(heroTimer);const p=packs.find(x=>x.name==name);if(!p)return app.replaceChildren(h('h2',{textContent:'Textura no encontrada'}));
const linked=t=>t.split(/(https:\/\/\S+)/).map((x,i)=>i%2?h('a',{href:x,target:'_blank',rel:'noopener',textContent:x}):x);
const step=(n,title,...k)=>h('section',{className:'box step'},h('i',{textContent:n}),h('h3',{textContent:title}),...k);
const recs=packs.filter(x=>x!==p).sort(()=>Math.random()-.5).slice(0,4);
const recCard=r=>h('a',{className:'rec',href:'#/pack/'+encodeURIComponent(r.name)},
  thumb(r)?h('img',{src:thumb(r),loading:'lazy',alt:r.name}):h('span',{className:'ph',textContent:'✦'}),
  h('div',{},h('b',{textContent:r.name}),h('span',{className:'row'},r.res&&chip([0,r.res+'x','#3b9bea']),...r.tags.slice(0,2).map(chip))));
app.replaceChildren(h('h2',{textContent:name}),h('div',{className:'pack'},
h('div',{className:'col'},
  carousel(p),
  step(1,'Instala la app',h('p',{textContent:'Descarga Astra Texture Manager e instálalo. Solo se hace una vez.'}),
    h('p',{},h('button',{className:'btn',type:'button',textContent:'Descargar la app',onclick:e=>downloadApp()}))),
  step(2,'Descarga la textura',h('p',{textContent:'Pulsa Download, elige Computadora → Tengo la App (o Descarga Manual si prefieres el zip).'})),
  step(3,'Cómo usar la textura',h('ol',{},...['Cierra Minecraft si está abierto.','Elige la carpeta del juego la primera vez.','Pulsa Aplicar y espera a que termine la barra.','El juego se abre solo. Para volver atrás, usa Volver a default.'].map(t=>h('li',{textContent:t}))))),
h('aside',{className:'col'},
  h('div',{className:'box side-box'},h('span',{className:'row'},p.res&&chip([0,p.res+'x','#3b9bea']),...p.tags.map(chip),p.n>0&&chip([0,'⬇ '+p.n,'#9ca3af'])),
    h('button',{className:'btn main',type:'button',textContent:'⬇ Download',onclick:()=>openDownload(p)}),
    h('small',{textContent:'Con la app instalada, “Tengo la App” la abre y aplica la textura sola.'}),
    h('ul',{},...p.lines.map(l=>{const m=l.match(/^\[(positivo|negativo)\]\s*(.*)$/i);return h('li',{className:m?(m[1].toLowerCase()=='positivo'?'si':'no'):''},h('span',{},...linked(m?m[2]:l)))}))),
  recs.length&&h('div',{className:'recs'},h('h3',{textContent:'También te puede gustar'}),...recs.map(recCard)))))}
function faq(){clearInterval(heroTimer);app.replaceChildren(h('h2',{textContent:'Ayuda'}),...[['¿Cómo aplico una textura?','Instala Astra Texture Manager, entra a una textura y pulsa Download → Computadora → Tengo la App.'],['¿Para qué versión son?','Para Minecraft PE 0.15.10, en UWP y OptiCraft.'],['¿Puedo volver a la original?','Sí, con el botón Volver a default de la app.']].map(([a,b])=>h('details',{className:'box'},h('summary',{textContent:a}),h('p',{textContent:b}))))}
function route(){const[,page,arg]=location.hash.split('/');scrollTo(0,0);banner();if(page=='terminos'||page=='politicas'){clearInterval(heroTimer);return page=='terminos'?legal(['Términos y condiciones','Terms and conditions','Termos e condições'][L[lang]],TERMS):legal(['Políticas de uso','Usage policy','Políticas de uso'][L[lang]],POLICY)}page=='packs'?list():page=='pack'?pack(decodeURIComponent(arg??'')):page=='faq'?faq():home()}
onhashchange=route;app.textContent='Cargando texturas…';load();
const c=document.getElementById('s'),x=c.getContext('2d'),st=Array.from({length:120},()=>[Math.random(),Math.random(),Math.random()*7]),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function draw(t){c.width=innerWidth;c.height=innerHeight;x.fillStyle='#fff';for(const[a,b,f]of st){x.globalAlpha=still?.35:Math.max(0,Math.sin(t/900+f)*.5);x.fillRect(a*c.width,b*c.height,1.5,1.5)}requestAnimationFrame(draw)})(0);

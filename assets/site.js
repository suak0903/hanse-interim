const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const nav=$('#nav'),totop=$('#totop'),heroBg=$('#heroBg'),isHome=document.body.classList.contains('home');
/* Kopfleiste, Parallaxe 50 % im Kopfbild, Nach-oben-Knopf */
let tick=false;
function onScroll(){const y=scrollY;
  if(heroBg&&!reduce&&y<innerHeight*1.3)heroBg.style.transform='translate3d(0,'+(y*0.5)+'px,0)';
  nav.classList.toggle('solid',y>40);
  totop&&totop.classList.toggle('show',y>640);tick=false}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
totop&&totop.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
/* Untermenüs: Klick, Tastatur, Hover */
$$('.dd > button.ddb').forEach(bt=>{const li=bt.parentElement;
  bt.addEventListener('click',e=>{e.stopPropagation();const o=!li.classList.contains('open');$$('.dd.open').forEach(x=>{if(!x.contains(li)){x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false')}});li.classList.toggle('open',o);bt.setAttribute('aria-expanded',o)})});
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))$$('.dd.open').forEach(x=>{x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false')})});
/* Mobiles Menü */
const b=$('#burger'),m=$('#mnav');
function menu(o){if(!m)return;m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Menü schließen':'Menü öffnen');
  nav.classList.toggle('menu-open',o);document.body.classList.toggle('menu-open',o);
  if(o)m.removeAttribute('inert');else m.setAttribute('inert','')}
b&&b.addEventListener('click',()=>menu(!m.classList.contains('open')));
m&&$$('a',m).forEach(a=>a.addEventListener('click',()=>menu(false)));
m&&$$('.plus',m).forEach(p=>p.addEventListener('click',()=>{const li=p.closest('.mi'),o=!li.classList.contains('auf');li.classList.toggle('auf',o);p.setAttribute('aria-expanded',o)}));
if(m){let sx=null,sy=null;m.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  m.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(dx>58&&Math.abs(dx)>Math.abs(dy))menu(false);sx=null},{passive:true})}
addEventListener('keydown',e=>{if(e.key==='Escape'){menu&&m&&menu(false);$$('.dd.open').forEach(x=>x.classList.remove('open'));closeLb()}});
/* Demo-Leiste */
const db=$('#demobar');
$('#demoClose')&&$('#demoClose').addEventListener('click',()=>db.classList.add('hide'));
const foot=$('footer');
if(foot)new IntersectionObserver(es=>es.forEach(e=>{db&&db.classList.toggle('away',e.isIntersecting);totop&&totop.classList.toggle('away',e.isIntersecting);$('.side')&&$('.side').classList.toggle('away',e.isIntersecting)}),{threshold:.2}).observe(foot);
/* Formulare: im Entwurf öffnet sich das Mailprogramm */
$$('form[data-mailto]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();
  const lines=[];$$('[data-l]',f).forEach(el=>{let v='';
    if(el.type==='checkbox'){if(!el.checked)return;v='ja'}else if(el.dataset.group){return}else v=el.value;
    if(v)lines.push(el.dataset.l+': '+v)});
  $$('[data-group]',f).forEach(g=>{const v=$$('input:checked',g).map(i=>i.value).join(', ');if(v)lines.push(g.dataset.group+': '+v)});
  location.href='mailto:'+f.dataset.mailto+'?subject='+encodeURIComponent(f.dataset.betreff||'Anfrage')+'&body='+encodeURIComponent(lines.join('\n'))}));
/* Einblenden und Zähler */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(el=>io.observe(el));
const fmt=n=>n.toLocaleString('de-DE');
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,to=+el.dataset.count,suf=el.dataset.suffix||'';
  if(reduce){el.textContent=fmt(to)+suf;return}const t0=performance.now(),dur=1600;
  (function step(t){const k=Math.min(1,(t-t0)/dur),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=fmt(v)+suf;if(k<1)requestAnimationFrame(step)})(t0)}),{threshold:.6});
$$('[data-count]').forEach(el=>co.observe(el));
/* Lightbox für Bilder im Inhalt */
const lb=$('#lb');let lbList=[],lbI=0;
function showLb(i){lbI=(i+lbList.length)%lbList.length;const im=lbList[lbI];$('#lbImg').src=im.currentSrc||im.src;$('#lbImg').alt=im.alt;$('#lbCount').textContent=(lbI+1)+' / '+lbList.length;}
function openLb(list,i){lbList=list;showLb(i);lb.hidden=false;document.body.style.overflow='hidden';$('#lbClose').focus()}
function closeLb(){if(lb&&!lb.hidden){lb.hidden=true;document.body.style.overflow=''}}
if(lb){const imgs=$$('.prose img:not(.nolb)');imgs.forEach((im,i)=>{im.classList.add('zoomable');im.addEventListener('click',()=>{const g=im.closest('.gallery');const list=g?$$('img',g):imgs;openLb(list,list.indexOf(im))})});
  $('#lbClose').addEventListener('click',closeLb);$('#lbPrev').addEventListener('click',()=>showLb(lbI-1));$('#lbNext').addEventListener('click',()=>showLb(lbI+1));
  lb.addEventListener('click',e=>{if(e.target===lb)closeLb()});
  addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='ArrowLeft')showLb(lbI-1);if(e.key==='ArrowRight')showLb(lbI+1)});
  let sx=null;lb.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)showLb(lbI+(dx<0?1:-1));sx=null})}
/* Beitragsliste: Filter und Suche */
const pl=$('#postlist');
if(pl){const cards=$$('.post',pl),chips=$$('.fchip'),q=$('#postq'),more=$('#more');let cat='alle',shown=24;
  function apply(){const s=(q&&q.value||'').toLowerCase();let n=0,vis=0;
    cards.forEach(c=>{const ok=(cat==='alle'||c.dataset.cat===cat)&&(!s||c.textContent.toLowerCase().includes(s));if(ok){n++;c.hidden=n>shown}else c.hidden=true;if(!c.hidden)vis++});
    $('#postcount').textContent=n+' Beiträge';more.hidden=n<=shown}
  chips.forEach(ch=>ch.addEventListener('click',()=>{chips.forEach(x=>x.setAttribute('aria-pressed','false'));ch.setAttribute('aria-pressed','true');cat=ch.dataset.cat;shown=24;apply()}));
  q&&q.addEventListener('input',()=>{shown=24;apply()});more.addEventListener('click',()=>{shown+=24;apply()});apply()}
/* Suche über alle Seiten */
const sq=$('#siteq');
if(sq){const out=$('#siteres'),root=sq.dataset.root;let data=null;
  fetch(root+'suchindex.json').then(r=>r.json()).then(d=>{data=d;const p=new URLSearchParams(location.search).get('q');if(p){sq.value=p;run()}});
  function run(){if(!data)return;const s=sq.value.trim().toLowerCase();if(s.length<2){out.innerHTML='';$('#sitecount').textContent='';return}
    const words=s.split(/\s+/);const hits=data.filter(d=>words.every(w=>(d.t+' '+d.x+' '+d.k).toLowerCase().includes(w))).slice(0,80);
    $('#sitecount').textContent=hits.length+(hits.length===80?'+':'')+' Treffer';
    out.innerHTML=hits.map(h=>'<li><a href="'+root+h.u+'"><span class="st">'+h.k+'</span><b>'+h.t.replace(/</g,'&lt;')+'</b><span>'+h.x.replace(/</g,'&lt;')+'</span></a></li>').join('')}
  sq.addEventListener('input',run)}
/* Videos erst auf Klick */
$$('.yt').forEach(y=>y.addEventListener('click',e=>{e.preventDefault();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+y.dataset.id+'?autoplay=1';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.title=y.dataset.title||'Video';y.replaceWith(f)}));
/* Startseite: Funktionsfinder */
const panel=$('#panel');
if(panel&&window.FINDER){$$('.chip').forEach(c=>c.addEventListener('click',()=>{
  $$('.chip').forEach(x=>x.setAttribute('aria-pressed','false'));c.setAttribute('aria-pressed','true');
  const d=FINDER[+c.dataset.k];$('h3',panel).textContent=d.t;$('p',panel).textContent=d.p;$('ul',panel).innerHTML=d.l.map(x=>'<li>'+x+'</li>').join('');
  ['h3','p','ul'].forEach(s=>{const e=$(s,panel);e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')});
  if(innerWidth<1020)panel.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})}))}

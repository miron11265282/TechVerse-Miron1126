(function(){
var d=document.documentElement,$=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var ru=function(){return d.dataset.l==='ru'};
$('#lang').onclick=function(){var l=ru()?'en':'ru';d.dataset.l=l;d.lang=l;localStorage.setItem('tv_l',l);drawYear()};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- BIOS boot (once per session) ---------- */
var boot=$('#boot');
function endBoot(){boot.classList.add('out');setTimeout(function(){boot.remove()},600);startTiles()}
if(sessionStorage.getItem('tv_boot')||reduce){boot.remove();startTilesLater()}else{
 sessionStorage.setItem('tv_boot',1);
 var L=[
  '<span class="hl">miron1126 TechVerse BIOS v5.3.2</span>  (C) 1979-2026',
  '','CPU : Fonya Quantum 1126 @ 4.20 GHz',
  'Memory Test : <span id="mem">0</span>K OK',
  '','Detecting drives...',
  '  Primary Master   : OS Collection (515 systems)  <span class="ok">OK</span>',
  '  Primary Slave    : Phone Archive (331 devices)  <span class="ok">OK</span>',
  '  Secondary Master : PC Parts 1981-2026           <span class="ok">OK</span>',
  '','Loading Metro shell'];
 var pre=$('#bootTxt'),i=0;
 (function line(){if(i>=L.length){var n=0,t=setInterval(function(){pre.innerHTML+='.';if(++n>5){clearInterval(t);endBoot()}},110);return}
  pre.innerHTML+=L[i]+'\n';
  if(L[i].indexOf('mem')>0){var m=$('#mem'),k=0,mt=setInterval(function(){k+=131072;m.textContent=k;if(k>=2097152){clearInterval(mt);i++;setTimeout(line,120)}},28);return}
  i++;setTimeout(line,L[i-1]===''?60:150)})();
 $('#bootSkip').onclick=endBoot;
 addEventListener('keydown',function k(){removeEventListener('keydown',k);if(document.body.contains(boot))endBoot()});
}
function startTilesLater(){setTimeout(startTiles,50)}

/* ---------- live tiles ---------- */
var started=false;
function startTiles(){if(started)return;started=true;
 $$('[data-count]').forEach(function(e){var to=+e.dataset.count,t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/1200);e.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)});
 var flips=$$('.flip');if(!reduce)setInterval(function(){var f=flips[Math.floor(Math.random()*flips.length)];f.classList.toggle('on')},2200);
}
/* market sparkline */
var cv=$('#spark'),cx=cv.getContext('2d'),pts=[],v=1;
for(var k=0;k<40;k++){v=Math.max(.7,Math.min(1.4,v+(Math.random()-.48)*.05));pts.push(v)}
function spark(){v=Math.max(.7,Math.min(1.4,v+(Math.random()-.48)*.05));pts.push(v);pts.shift();
 cx.clearRect(0,0,300,80);cx.beginPath();pts.forEach(function(p,i){var x=i*300/39,y=80-(p-.65)*100;i?cx.lineTo(x,y):cx.moveTo(x,y)});
 cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();cx.lineTo(300,80);cx.lineTo(0,80);cx.fillStyle='rgba(255,255,255,.25)';cx.fill();
 $('#rate').textContent='×'+v.toFixed(2)}
spark();if(!reduce)setInterval(spark,1500);

/* ---------- case opening ---------- */
var RAR={c:{ru:'Обычная',en:'Common',col:'#9aa4b2',p:115,w:55},u:{ru:'Необычная',en:'Uncommon',col:'#3ecf6e',p:290,w:26},r:{ru:'Редкая',en:'Rare',col:'#3b8cff',p:720,w:12},e:{ru:'Эпическая',en:'Epic',col:'#b45cff',p:2000,w:6.6},l:{ru:'Легендарная',en:'Legendary',col:'#ffb020',p:7200,w:.36},s:{ru:'Секретная',en:'Secret',col:'#ff2d6f',p:36000,w:.04}};
var ED=[['',1,85],['BETA',1.25,10],['DEV',1.6,4],['GOLD',3,1]];
var OS=window.TV_OS||[],BY={};OS.forEach(function(o){(BY[o[2]]=BY[o[2]]||[]).push(o)});
function pickR(){var t=0,k;for(k in RAR)t+=RAR[k].w;var x=Math.random()*t;for(k in RAR){x-=RAR[k].w;if(x<=0)return k}return 'c'}
function pick(){var r=pickR(),L=BY[r]||OS,o=L[Math.floor(Math.random()*L.length)];var e=ED[0],x=Math.random()*100;for(var j=0;j<ED.length;j++){x-=ED[j][2];if(x<=0){e=ED[j];break}}return {n:o[0],y:o[1],r:r,ed:e[0],m:e[1]}}
function glyph(n){n=n.toLowerCase();if(/win|xp|vista/.test(n))return '⊞';if(/mac|ios|ipad|watch|tvos/.test(n))return '⌘';if(/android|one ui|miui|hyper|color|oxygen|emui|funtouch|realme|nothing|pixel/.test(n))return '◉';if(/dos|cp\/m/.test(n))return 'C:\\';if(/linux|ubuntu|debian|fedora|mint|arch|suse|gentoo|kde|gnome|elementary|zorin|manjaro|red hat|slack|centos|pop/.test(n))return '🐧';if(/bsd|unix|solaris|aix|hp-ux|irix/.test(n))return '$_';return '▣'}
function card(it){var c=document.createElement('div');c.className='card';c.style.setProperty('--c',RAR[it.r].col);
 c.innerHTML='<span class="glyph"></span><b></b><small></small>';c.querySelector('.glyph').textContent=glyph(it.n);c.querySelector('b').textContent=it.n;c.querySelector('small').textContent=it.y+(it.ed?' · '+it.ed:'');return c}
var strip=$('#strip'),bal=5000,opened=0,inv=[],busy=false,CW=148;
function fill(n,win){strip.innerHTML='';var items=[];for(var i=0;i<n;i++)items.push(i===n-6?win:pick());items.forEach(function(it){strip.appendChild(card(it))});return items}
fill(30,pick());
function fmt(n){return '$'+Math.round(n).toLocaleString('ru-RU')}
function ui(){$('#bal').textContent=fmt(bal);$('#opened').textContent=opened;$('#sell').disabled=!inv.length;
 var s=$('#spin');if(bal<540){s.innerHTML=ru()?'Взять кредит +$2 000':'Take a loan +$2,000';s.dataset.loan=1}else if(s.dataset.loan){delete s.dataset.loan;s.innerHTML='<span class="ru">Открыть кейс</span><span class="en">Open case</span> · $540'}}
var flash=document.createElement('div');flash.className='flash';document.body.appendChild(flash);
$('#spin').onclick=function(){if(busy)return;
 if(this.dataset.loan){bal+=2000;ui();return}
 busy=true;bal-=540;opened++;ui();
 var win=pick(),N=60;fill(N,win);
 CW=strip.children[0].getBoundingClientRect().width+8;
 var reelW=strip.parentNode.clientWidth,target=(N-6)*CW+CW/2-reelW/2+(Math.random()-.5)*(CW*.6);
 strip.style.transition='none';strip.style.transform='translateX(0)';strip.offsetWidth;
 strip.style.transition='transform '+(reduce?.01:4.2)+'s cubic-bezier(.12,.75,.12,1)';strip.style.transform='translateX('+(-target)+'px)';
 setTimeout(function(){busy=false;var val=RAR[win.r].p*win.m*(0.85+Math.random()*.3);win.v=val;inv.push(win);
  var dr=$('#drop');dr.classList.remove('pop');dr.offsetWidth;dr.classList.add('pop');
  dr.innerHTML='<span class="rn" style="color:'+RAR[win.r].col+'">'+RAR[win.r][ru()?'ru':'en']+(win.ed?' · '+win.ed:'')+'</span>';
  var t=document.createElement('span');t.textContent=win.n+' ('+win.y+') — '+fmt(val);dr.appendChild(t);
  var ch=document.createElement('span');ch.style.setProperty('--c',RAR[win.r].col);ch.textContent=win.n;$('#inv').prepend(ch);
  if('els'.indexOf(win.r)>=0){flash.style.background='radial-gradient(circle,'+RAR[win.r].col+',transparent 70%)';flash.classList.remove('go');flash.offsetWidth;flash.classList.add('go')}
  ui()},reduce?50:4300)};
$('#sell').onclick=function(){var s=inv.reduce(function(a,b){return a+b.v},0);bal+=s;inv=[];$('#inv').innerHTML='';$('#drop').textContent=(ru()?'Продано за ':'Sold for ')+fmt(s);ui()};
ui();

/* ---------- time machine ---------- */
var yr=$('#yr');
function drawYear(){var y=+yr.value;$('#year').textContent=y;var L=OS.filter(function(o){return o[1]===y}),box=$('#oslist');box.innerHTML='';
 if(!L.length){var e=document.createElement('em');e.textContent=ru()?'В этом году в игре нет систем. Попробуй соседний.':'No systems from this year in the game. Try the next one.';box.appendChild(e);return}
 L.slice(0,40).forEach(function(o,i){var s=document.createElement('span');s.style.setProperty('--c',RAR[o[2]].col);s.style.animationDelay=(i*25)+'ms';s.textContent=o[0];box.appendChild(s)});
 if(L.length>40){var m=document.createElement('em');m.textContent=' +'+(L.length-40);box.appendChild(m)}}
yr.oninput=drawYear;drawYear();

/* ---------- lightbox ---------- */
var lb=$('#lb');$$('.g').forEach(function(a){a.onclick=function(e){e.preventDefault();lb.querySelector('img').src=a.href;lb.hidden=false}});lb.onclick=function(){lb.hidden=true};
addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true});

/* ---------- release info ---------- */
fetch('https://api.github.com/repos/miron11265282/TechVerse-Miron1126/releases/latest').then(function(r){return r.ok?r.json():null}).then(function(j){if(!j)return;
 $('#ver').textContent=j.tag_name.replace(/^v/,'');
 $$('.dlt[data-f]').forEach(function(a){var f=a.dataset.f,as=(j.assets||[]).filter(function(x){return x.name.indexOf(f)>=0})[0];if(as){a.href=as.browser_download_url;a.querySelector('small').textContent=Math.round(as.size/1048576)+' MB'}})}).catch(function(){});
})();

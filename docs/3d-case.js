// TechVerse case opener: the reel spins on the 3D monitor, the result and balance sit next to it.
(function(){
var RAR={c:['Обычная','#9aa4b2',115,55],u:['Необычная','#3ecf6e',290,26],r:['Редкая','#3b8cff',720,12],e:['Эпическая','#b45cff',2000,6.6],l:['Легендарная','#ffb020',7200,.36],s:['Секретная','#ff2d6f',36000,.04]};
var OS=window.TV_OS||[],BY={};OS.forEach(function(o){(BY[o[2]]=BY[o[2]]||[]).push(o)});
function pick(){var t=0,k;for(k in RAR)t+=RAR[k][3];var v=Math.random()*t,r='c';for(k in RAR){v-=RAR[k][3];if(v<=0){r=k;break}}var L=BY[r]||OS,o=L[Math.random()*L.length|0];return{n:o[0],y:o[1],r:r}}
var c=document.createElement('canvas');c.width=1024;c.height=768;var x=c.getContext('2d');window.WCANVAS=c;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var items=[],off=0,t0=0,dur=4200,target=0,spinning=false,win=null,bal=3000,inv=[];
for(var i=0;i<12;i++)items.push(pick());
var CW=230;
function card(it,px){var col=RAR[it.r][1];x.fillStyle='#1b1e2b';x.fillRect(px,250,CW-14,260);x.fillStyle=col;x.fillRect(px,494,CW-14,16);
 x.fillStyle='#fff';x.font='700 26px "Golos Text"';var w=it.n.split(' '),ln=[''],j=0;w.forEach(function(s){if((ln[j]+' '+s).length>13&&ln[j]){ln[++j]=s}else ln[j]=(ln[j]+' '+s).trim()});
 ln.slice(0,3).forEach(function(s,k){x.fillText(s,px+16,300+k*34)});x.fillStyle='#9aa4b2';x.font='500 22px "Golos Text"';x.fillText(it.y,px+16,470)}
function draw(t){var g=x.createLinearGradient(0,0,0,768);g.addColorStop(0,'#141632');g.addColorStop(1,'#07080f');x.fillStyle=g;x.fillRect(0,0,1024,768);
 x.fillStyle='#fff';x.font='800 44px Unbounded';x.fillText('TechVerse',48,96);x.font='500 24px "Golos Text"';x.fillStyle='#b9c0d4';x.fillText('Баланс $'+Math.round(bal).toLocaleString('ru-RU')+'   Кейс $540',48,140);
 if(spinning){var p=Math.max(0,Math.min(1,(t-t0)/dur)),e=1-Math.pow(1-p,4);off=target*e;if(p>=1){spinning=false;done()}}
 var first=Math.max(0,Math.floor(off/CW));for(var i=first;i<first+6&&i<items.length;i++)card(items[i],i*CW-off+40);
 x.fillStyle='#F2700C';x.fillRect(511,226,4,310);
 if(win&&!spinning){x.fillStyle=RAR[win.r][1];x.font='800 34px Unbounded';x.fillText(RAR[win.r][0],48,620);x.fillStyle='#fff';x.font='600 34px "Golos Text"';x.fillText(win.n+', '+win.y,48,672)}
 window.WDIRTY=1;requestAnimationFrame(draw)}
var btn=document.getElementById('spin'),res=document.getElementById('drop'),sell=document.getElementById('sell');
function ui(){btn.textContent=bal<540?'Взять кредит +$2 000':'Открыть кейс за $540';sell.disabled=!inv.length;sell.textContent=inv.length?'Продать всё ('+inv.length+')':'Продать всё'}
function done(){var v=RAR[win.r][2]*(0.85+Math.random()*.3);win.v=v;inv.push(win);res.innerHTML='<b style="color:'+RAR[win.r][1]+'">'+RAR[win.r][0]+'</b> '+win.n+' ('+win.y+'), стоит $'+Math.round(v).toLocaleString('ru-RU');ui()}
btn.onclick=function(){if(spinning)return;if(bal<540){bal+=2000;ui();return}bal-=540;win=pick();
 var N=46;items=[];for(var i=0;i<N;i++)items.push(i===N-4?win:pick());off=0;target=(N-4)*CW+40+(CW-14)/2-512+(Math.random()-.5)*CW*.5;t0=performance.now();dur=reduce?10:4200;spinning=true;res.textContent='Крутится…';ui();
 var s=document.querySelectorAll('.ch,.end')[+btn.closest('section').dataset.i||0]};
sell.onclick=function(){var s=inv.reduce(function(a,b){return a+b.v},0);bal+=s;inv=[];res.textContent='Продано за $'+Math.round(s).toLocaleString('ru-RU');ui()};
ui();requestAnimationFrame(draw);
})();

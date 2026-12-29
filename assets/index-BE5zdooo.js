import{r as Cs,g as Vs}from"./engine-DXXWZowi.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const n of i.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&s(n)}).observe(document,{childList:!0,subtree:!0});function t(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(a){if(a.ep)return;a.ep=!0;const i=t(a);fetch(a.href,i)}})();const rs=["jan","ruta","saven"],et=o=>Math.floor(o/6),ot=o=>"./ui/"+rs[et(o)],hs=o=>"./ui/"+(o%3===2?"plate-"+Math.floor(o/3):"leaf-"+o)+".webp",Me={ru:[{name:"Ян",role:"Палач",title:"Семь грошей",power:"Приговор",skill:"Точное слово бьёт на 30% сильнее, если у врага меньше половины здоровья."},{name:"Рута",role:"Лодочница",title:"Ещё разок",power:"Подхват",skill:"Каждое второе точное слово подряд бьёт крюком дважды."},{name:"Савен",role:"Певчий",title:"Нижний голос",power:"Двуголосие",skill:"Каждое третье точное слово подряд отзывается во всех врагах."}],en:[{name:"Jan",role:"Executioner",title:"Seven Pennies",power:"Sentence",skill:"Clean words hit 30% harder against enemies below half health."},{name:"Ruta",role:"Ferrywoman",title:"One More Pull",power:"Heave",skill:"Every second clean word in a row lands a second hook strike."},{name:"Saven",role:"Cantor",title:"The Lower Part",power:"Counterpoint",skill:"Every third clean word in a row echoes through every foe."}]},Je={ru:[{name:"Аббатство Золы",bridge:"Меновой мост",title:"Аббат Вейр"},{name:"Свечной бор",bridge:"Дом резчика",title:"Князь корней"},{name:"Затонувший склеп",bridge:"Соляная пристань",title:"Левиафан"},{name:"Горн глубин",bridge:"Цепной пролёт",title:"Кузнец оков"},{name:"Храм инея",bridge:"Ледяная галерея",title:"Королева инея"},{name:"Собор Алой Луны",bridge:"Переход певчих",title:"Серафим Безмолвия"}],en:[{name:"Ashfall Abbey",bridge:"The Toll Bridge",title:"Abbot Veir"},{name:"Wickwood",bridge:"The Cutter’s Hut",title:"The Root King"},{name:"The Drowned Crypt",bridge:"Salt Wharf",title:"Leviathan"},{name:"The Deep Forge",bridge:"The Chain Span",title:"The Chainsmith"},{name:"Shrine of Rime",bridge:"The Ice Gallery",title:"Queen of Rime"},{name:"Red Moon Cathedral",bridge:"The Choir Walk",title:"Seraph of Silence"}]};function Et(o,e){const t=Je[o][Math.floor(e/3)];return[t.name,t.bridge,t.title][e%3]}const R=(o,e,t)=>Math.max(e,Math.min(t,o)),de=(o,e)=>Math.hypot(o.x-e.x,o.y-e.y),ie=(o,e,t)=>o+(e-o)*t,ee=(o=0,e=0)=>({x:o,y:e}),X=({x:o,y:e})=>({x:o,y:e});function Ne(o){return o=Math.imul(o^o>>>16,2146121005),o=Math.imul(o^o>>>15,2221713035),(o^o>>>16)>>>0}function Ae(o){return()=>Ne(o+=2654435769)/4294967296}const ls=["abbey","wickwood","crypt","forge","rime","cathedral"],Rt=["cloister","cause","wharf","mill","observatory","organs"],Qe=["abbot","stag","leviathan","smith","queen","seraph"],cs=[["skeleton","cultist","guard"],["wolf","wisp","thorn"],["drowned","siren","crab"],["imp","ember","brute"],["lynx","oracle","sentinel"],["hound","acolyte","knight"]],O=.56,Xe=384,Fe=228,Es=[[-11,10,11],[10,-11,9,-12],[-10,-12,12,11],[12,-9,-11,10],[10,-11,10,-10,-12],[-12,10,12,-11,10]],Rs=[[[3,3,4,4],[3,4,4,5]],[[3,4,4,5,5],[4,5,5,5,6]],[[4,4,5,5,6],[4,5,6,6,7]],[[4,5,5,6,6],[5,6,6,7,7]],[[4,5,5,6,6,7],[5,6,6,7,7,8]],[[5,5,6,6,7,8],[6,6,7,7,8,9]]];function zs(o){const e=Math.floor(o/3),t=o%3,s=[],a=t===2?[1]:[...Rs[e][t]];let i=0,n=0;if(t===1)for(let r=0;r<a.length;r++){const h=Es[e][r]??0;s.push({x:i,y:n,style:(e+r*2)%3,width:[7,6,5,6][(r+e)%4]}),i+=Math.abs(h)*32,n+=h*16/O}else s.push({x:i,y:n,style:0,width:10});return{seed:Ne(713+o*601),biome:e,room:t,nodes:s,packs:a,alternate:t===0&&[2,4].includes(e),mirror:[3,8,11,15].includes(o),variant:[0,1,1,0,2,0][e]}}function ds(o,e){let t=0;for(;t<o.length-2&&e>o[t+1].x;)t++;return t}function zt(o,e){if(o.length<=1)return 0;const t=ds(o,e),s=o[t],a=o[t+1];return ie(s.y,a.y,(e-s.x)/(a.x-s.x))}function He(o,e){const t=zt(o,e)*O,s=ds(o,e),a=Math.min(o[s].width,o[s+1].width)*16;let i=t-a,n=t+a;for(const r of o){const h=144+r.style*16-Math.abs(e-r.x)*.5;h<0||(i=Math.min(i,r.y*O-h),n=Math.max(n,r.y*O+h))}return{top:i,bottom:n}}function Ge(o,e,t=!1){if(o.room===1){e.x=R(e.x,-110,o.nodes[o.nodes.length-1].x+112);const h=He(o.nodes,e.x),c=t?38:29;return e.y=R(e.y,(h.top+c)/O,(h.bottom-c)/O),e}let s=o.mirror?-e.x:e.x;const a=t?o.room===2?211:160:245;s=R(s,-a,a);const n=(o.biome===1||o.biome===5&&!o.alternate)&&!o.room?-.19*s:0,r=(t?o.room===2?82:63:85)*Math.sqrt(1-(s/(a+24))**2);return e.y=R(e.y,(n-r)/O,(n+r)/O),e.x=o.mirror?-s:s,e}function Os(o){return o.room===1?ee(-74,zt(o.nodes,-74)):o.room===2?ee(-95,32):ee(-4,2)}function Ws(o,e,t,s,a){const i=Ne(o.seed+a*4623)*Math.PI/2147483648,n=o.room===1,r=s.filter(l=>l.health>0),h=(l,d)=>Math.hypot(l.x-d.x,(l.y-d.y)*O*1.14);let c=Ge(o,ee(e.x,e.y)),u=-1/0;for(let l=0;l<72;l++){const d=i+l*2.39996323,f=Math.sqrt(l)*21,m=l?Ge(o,ee(e.x+Math.cos(d)*f,e.y+Math.sin(d)*f/O)):c;n&&l&&Ge(o,m,!0);let g=h(m,t)/(n?84:89);for(const y of r)g=Math.min(g,h(m,y)/(y.role===3?83:57));if(g>=1)return m;g>u&&(c=m,u=g)}return c}const ce=O*1.1,fe=(o,e)=>Math.hypot(o.x-e.x,(o.y-e.y)*ce),xe=o=>o.role===3?73:o.role===2?55:48;function Re(o){o.walking=!1,o.vx=o.vy=0}function ft(o,e,t,s){const a=t.x-o.x,i=(t.y-o.y)*ce;if(Math.abs(a)>s+10||Math.abs(i)>s+10)return;const n=a*a+i*i,r=a*e.x+i*e.y;if(r<=0||n<1e-5)return;const h=Math.sqrt(n),c=r/h-Math.max(0,h-s);c<=0||(e.x-=c*a/h,e.y-=c*i/h)}const Ft=(o,e)=>o.role===3||e.role===3?55:o.role===2||e.role===2?39:33;function jt(o,e,t,s,a){const i=s.x-o.x,n=(s.y-o.y)*ce;if(Math.abs(i)>a+9||Math.abs(n)>a+9)return 1;const r=e*i+t*n;if(r<=0)return 1;const h=Math.sqrt(i*i+n*n);return Math.max(0,h*(h-a)/r)}function nt(o,e,t,s,a,i,n,r){const h=r?o:void 0,c=e.x-o.x,u=(e.y-o.y)*ce,l=Math.hypot(c,u),d=l-t;if(d<=.32||a<=0){Re(o);return}const f=Math.min(s,d*(h?5.8:8.6)),m=1-Math.exp(-a*(h?14:18));let g=o.vx??0,y=o.vy??0;g+=(c/l*f-g)*m,y+=(u/l*f-y)*m;const b=Math.min(a,d/Math.max(.001,Math.hypot(g,y))),S={x:g*b,y:y*b};if(h&&r){for(const $ of n){if($===h||!$.health)continue;const L=Ft(h,$),C=$.x-o.x,I=($.y-o.y)*ce;if(Math.abs(C)>L+20||Math.abs(I)>L+20)continue;const E=Math.hypot(C,I);if(C*c+I*u>l*E*.65&&E<L+17&&E>.2&&d>10){const B=c*I-u*C,N=(Math.abs(B)<.01?h.id%2?1:-1:Math.sign(B))*Math.min(.68,(L+17-E)/24)*f*b/E;S.x+=I*N,S.y-=C*N}ft(o,S,$,L)}ft(o,S,r,xe(h)-1)}else for(const $ of n)$.health&&ft(o,S,$,xe($)-1);const p=a*s,w=Math.min(1,p/Math.max(1e-5,Math.hypot(S.x,S.y))),v=Ge(i,{x:o.x+S.x*w,y:o.y+S.y*w/ce},!h),H=Math.hypot(v.x-o.x,(v.y-o.y)*ce),M=v.x-o.x,x=(v.y-o.y)*ce;let T=Math.min(1,p/Math.max(H,1e-5));for(const $ of n){if($===h||!$.health)continue;const L=h?Ft(h,$)-1:xe($)-1.5;T=Math.min(T,jt(o,M,x,$,L))}h&&r&&(T=Math.min(T,jt(o,M,x,r,xe(h)-1.5))),o.vx=(v.x-o.x)*T/a,o.vy=(v.y-o.y)*ce*T/a,o.x+=(v.x-o.x)*T,o.y+=(v.y-o.y)*T;const A=H*T;o.walking=A>a*(o.walking?4:9),o.walking&&(o.stride=((o.stride??0)+A/(h?35:88))%1)}function Nt(o,e,t,s,a,i){t?nt(o,t,8,189,s,a,i):e?nt(o,e,xe(e)+4,160,s,a,i):Re(o)}function Ps(o,e,t,s,a){nt(o,e,1,226,t,s,a)}function Gt(o,e,t,s,a,i){const n=i?215:o.speed*(o.fury>0?1.19:1);nt(o,i??e,i?4:o.role===1?138:xe(o),n,t,s,a,e)}const ut=o=>o.radius>0&&o.spell!=="mend"&&(o.boss||["nova","meteor","hail","roots","tide","cross","charge"].includes(o.spell)&&!!o.need);function Bs(o,e,t){const s=e.x-o.x,a=(e.y-o.y)*ce,i=s*s+a*a;let n=0;for(const r of t){if(!r.health)continue;const h=r.x-o.x,c=(r.y-o.y)*ce,u=R((h*s+c*a)/i,0,1);if(u<=0)continue;const l=xe(r)-1-Math.hypot(h-s*u,c-a*u);l>0&&(n+=165+l*23)}return n}const Fs=Array.from({length:24},(o,e)=>({x:Math.cos(e*Math.PI/12),y:Math.sin(e*Math.PI/12)/ce})),pt=1e-6;function js(o,e,t,s,a){const i=s[s.length-1].id,n={...X(o),id:i,check:.19,start:o.evade?.start??X(o),moved:o.evade?.moved??!1,resolved:o.evade?.resolved??!1,clipped:o.evade?.clipped??!1},r=l=>s.reduce((d,f)=>Math.max(d,f.radius+14-de(l,f)),0),h=r(o);if(h<=0)return n;const c=t.find(l=>l.id===s[0].source);let u=h*28+(h>10?440:0);for(const l of Fs)for(const d of[38,56,74,96,118,144,177,215]){const f=Ge(e,{x:o.x+d*l.x,y:o.y+d*l.y},!0),m=fe(o,f);if(m<9)continue;const g=r(f),y=e.room===2?Math.max(0,Math.hypot(f.x/175,f.y/116)-.82)*120:0;let b=(g>10?385:0)+g*20+m*.84+y;if(!(b>=u-pt)&&(b+=Bs(o,f,t),!(b>=u-pt))){for(const S of s){const p=R((S.delay/a-.046)*224/m,0,1);if(p>=1)continue;const w=o.x+(f.x-o.x)*p-S.x,v=o.y+(f.y-o.y)*p-S.y;b+=Math.max(0,S.radius+5-Math.hypot(w,v))*12}if(c&&(b+=Math.max(0,fe(c,f)-115)*.22),b<u-pt&&(u=b,n.x=f.x,n.y=f.y),!g&&b<m+12)break}}return n}const qt=new Map;function ye(o){if(typeof window>"u"||!window.__VESPER_FILES__)return o;const e=o.replace(/^\.\//,""),t=qt.get(e);if(t)return t;const s=window.__VESPER_FILES__[e];if(!s)throw new Error("Missing bundled asset "+e);const[a,i]=s,n=atob(i),r=new Uint8Array(n.length);for(let c=0;c<n.length;c++)r[c]=n.charCodeAt(c);const h=URL.createObjectURL(new Blob([r],{type:a}));return qt.set(e,h),delete window.__VESPER_FILES__[e],h}const fs=()=>({ash:0,upgrades:[0,0,0,0],opened:0,killed:0,words:0,best:0,wins:0,catalogue:Array(16).fill(null),deaths:0,topSpeed:0,hymn:-1,vows:0,folio:Array(18).fill(0),bounty:Array(18).fill(0),cleared:0,losses:Array(18).fill(0),vowsWon:Array(6).fill(!1)}),qe=o=>[14,26,43,62,86][o]??1/0,Ze=o=>o.id>>2,Dt=o=>o?[1,3,5,9,15][o.tier]+o.rank:0,Ns=o=>1+.26*o.tier+.15*o.rank,mt=["#d6ccc0","#86daa7","#79c5ff","#d2a0ff","#ffbc5f"],Gs={ru:["Обычный","Необычный","Редкий","Эпический","Легендарный"],en:["Common","Uncommon","Rare","Epic","Legendary"]},qs=["Обычное","Необычное","Редкое","Эпическое","Легендарное"],Ds=["Обычная","Необычная","Редкая","Эпическая","Легендарная"];function Ut(o,e){const t=Ze(o);return e==="ru"&&t===2?qs[o.tier]:e==="ru"&&t===3?Ds[o.tier]:Gs[e][o.tier]}const tt={ru:["Клинок","Доспех","Кольцо","Реликвия"],en:["Blade","Armour","Ring","Relic"]},st={ru:["Сталь паломника","Клык метели","Язык горна","Игла грома","Кольчуга дозора","Терновый панцирь","Багряная мантия","Крылья зари","Капля крови","Сердце леса","Глаз бури","Перстень жнеца","Медный голос","Звёздный кодекс","Пески забвения","Малое солнце"],en:["Pilgrim's Steel","Frostfang","Furnace Tongue","Storm Needle","Watchmail","Briar Plate","Crimson Mantle","Wings of Dawn","Blood Drop","Forest Heart","Eye of the Storm","Reaper's Seal","Bronze Voice","Star Codex","Sands of Oblivion","Little Sun"]},gt=o=>ye("./ui/voice-"+o+".png"),us=o=>ye("./ui/item-"+o+".png"),Ot=o=>Math.round(Ns(o)*[13,9,10,8,24,5,10,14,7,1,20,24,30,5,6,2][o.id]);function vt(o,e){const t=o.catalogue[e.id];(!t||e.tier>t.tier||e.tier===t.tier&&e.rank>t.rank)&&(o.catalogue[e.id]={...e})}const ps=[[6,10],[3,5],[2,3],[4,6],[8,13],[2,3]];function ms(o){return o.mark===void 0||o.tier<3?0:ps[o.mark]?.[o.tier-3]??0}function je(o,e){let t=0;for(const s of o)s?.mark===e&&(t+=ms(s));return t}function Us(o,e){if(o.mark===void 0)return"";const t=ms(o);if(!t)return"";const s=e==="ru"?[" к здоровью","% к урону оружия","% к заряду крита"," к барьеру","% к урону длинных слов"," здоровья при звоне"]:[" health","% weapon damage","% crit charge"," barrier","% long word damage"," health on chime"];return"+"+t+s[o.mark]}function Ys(o,e){const t=Ot(o);return(e==="ru"?["+"+t+"% к урону оружия","+"+t+"% к урону. Слова замедляют врагов","+"+t+"% к урону. Слова поджигают цель","+"+t+"% к урону. Слова бьют цепной молнией","+"+t+" к запасу здоровья","−"+t+"% урона. Возвращает половину удара","+"+t+"% к урону. +1 здоровья за 3 убийства","+"+t+" к здоровью. Барьер при входе","+"+t+"% к заряду критического удара","+"+t+" здоровья за каждые 3 точных слова","+"+t+"% к урону быстрых слов","+"+t+"% к урону по раненым врагам","+"+t+"% к урону звона. Он срабатывает на слово раньше","+"+t+" урона от последней буквы слова","Враги атакуют на "+t+"% медленнее","+"+t+" здоровья при звоне. Воскрешает один раз за главу"]:["+"+t+"% weapon damage","+"+t+"% damage. Words chill enemies","+"+t+"% damage. Words ignite the target","+"+t+"% damage. Words arc between foes","+"+t+" maximum health","−"+t+"% damage taken. Returns half of each hit","+"+t+"% damage. Heal 1 per 3 kills","+"+t+" health. Start with a barrier","+"+t+"% crit charge","+"+t+" health every 3 perfect words","+"+t+"% fast word damage","+"+t+"% damage to injured foes","+"+t+"% bell damage. Ring one word sooner","+"+t+" damage on the final letter","Enemies attack "+t+"% slower","+"+t+" health on bell. Revive once per chapter"])[o.id]}function ge(o,e){const t=o[e>>2];return t?.id===e?Ot(t):0}function Ks(o,e,t){const[s,a,i,n]=t.upgrades,r=h=>ge(o,h);return{health:100+3*(e-1)+s*22+r(4)+r(7)+je(o,0),attack:(1+.038*(e-1)+(Ot(o[0])+r(6)+je(o,1))/100)*(1+a*.16),shield:16+i*6+je(o,3),crit:.065+(r(8)+je(o,2))/100+n*.055,armour:r(5)/100,bell:r(12)?4:5,time:1-r(14)/100,ward:i,recovery:s}}function _s(o){const e=[[0],[1,4,8],[2,5,8,12],[2,6,9,12],[3,5,9,13],[3,6,11,14]][o];return[0,1,2,3].map(t=>e[t]===void 0?null:{id:e[t],tier:Math.min(3,Math.floor((o+1)/2)),rank:Math.max(0,o-1)})}const Js={0:[4,1,1],2:[8,12,2],3:[6,0,2],5:[9,14,2],6:[2,5,2],8:[11,13,3],9:[7,3,3],11:[10,15,3],12:[1,6,3],14:[12,8,4],15:[3,5,4]};function Xs(o){const[e,t,s]=Js[o],a=Math.floor(o/3)+(o%3===2?1:0);return[e,t].map((i,n)=>({id:i,tier:s,rank:a,...s>=3?{mark:(o+n*3)%ps.length}:{}}))}function Yt(o){return o.reduce((e,t)=>e+Array.from({length:t},(s,a)=>qe(a)).reduce((s,a)=>s+a,0),0)}const Qs=[[1.21,.84,.77,0,0],[1.35,.86,.82,0,0],[1.23,.94,.93,15.25,39],[1.86,1.12,.93,0,0],[2.37,1.32,1.04,0,36],[1.72,1.12,1.02,25.5,53],[3.16,1.3,1.03,0,0],[3.39,1.51,1.1,0,50],[2.22,1.15,1.04,34.8,65],[3.53,1.5,1.06,0,0],[3.78,1.56,1.09,0,57],[2.73,1.36,1.08,49,85],[3.74,1.46,1.03,0,0],[4,1.52,1.07,0,53],[2.81,1.4,1.09,45,73],[5.35,1.8,1.13,0,0],[6.68,1.9,1.21,0,71],[3.13,1.55,1.16,57,95]],Ue=Qs.map(([o,e,t,s,a])=>({life:o,harm:e,speed:t,guardian:s,toll:a}));function gs(){return{rate:0,groups:0,letters:0,elapsed:0,last:-1,strain:0}}function Zs(o,e,t){if(o.strain=Math.max(0,o.strain-72/t),o.last>=0&&(o.elapsed+=R(e-o.last,.045,1.8),++o.letters>=12)){const s=R(72*o.letters/o.elapsed,32,820),a=o.groups?o.groups<4?1/(o.groups+1):s>o.rate?.23:.12:1;o.rate+=(s-o.rate)*a,o.letters=o.elapsed=0,o.groups++}o.last=e}function ea(o,e,t){const s=e==="story"?32+2*t:e==="nightmare"?235+10*t:[63,71,84,100,115,130][t],a=e==="story"?.54:e==="nightmare"?.85:.73+t*.018;return Math.round(Math.max(s,o.rate*a))}function ta(o,e,t){const s=e==="story"?45:e==="nightmare"?230:68+t*12,a=Math.max(s,o.rate||s),i=R((a-180)/310,0,1),n=e==="story"?.00397:e==="nightmare"?.00467+i*19e-5:.00426+i*58e-5;return R(a*n,.19,e==="story"?1.55:e==="nightmare"?3.19:2.85)*(1+R((o.strain-2)/4,0,1)*.52)}const sa={ru:[`За мать мне дали семь грошей.
Шесть по росписи и один за то, что работал в праздник.
Писарь долго грел печать у лампы. Он у нас первый год, ещё не знает,
что палачу дают в левую руку. Пришлось подсказать.
Рядом с её именем оставили место для моего. Славно сэкономили бумагу.

Дело к ночи, а я всё держу кулак в кармане.
Попробовал умыться у каменного льва во дворе аббатства.
Полил себе за шиворот, намочил весь бок.
Смешно, наверное, глядеть на рыцаря с одним мокрым ухом.

*Вешать её позвала меня она сама.
Ночью вызвали с караула, привели в камеру. Она стояла у окна на табуретке.
— С земли они тянут, Ян. Я вчера видела.
— А со мной как будет?
— Ты поставишь на бочку. Только возьми из пивной, там высокие.

Когда я выбивал бочку, мать мне что-то сказала.
Как раз ударили к обедне. Я видел, как у неё шевельнулась щека под мешком.
С утра хожу и пробую губами, что за слово там могло быть.
!Эй, брат, отомкни!
Мне к отцу Вейру. Я за последним словом.`,`Голоса выдают на мосту.
Пока доберёшься с одного конца до другого, успеешь раза три передумать.
Внизу под досками ходит вода, густая от золы.
Кто передумал на обратном пути, тому и нагибаться не надо. Разожми пальцы.

Впереди меня сапожник, старый знакомый.
Монах высыпал ему на прилавок горсть меди. Да всё мимо.
— Тебе, Пётр, чью?
— Жены моей. Третий раз за ней прихожу. А ты мне всю её родню даёшь.
От тёщиного голоса я и при жизни за две улицы прятался.

— Я ей сам, — говорит, — грош под язык клал, как только померла.
Пока во рту тепло, медь всё последнее берёт.
Вот тут, где корона, должна быть вмятина от зуба.
Монах бормочет, как полагается, над монетой.
!— Медь, возьми. Камень, отдай.
И ребром о камень.
~— Петя, потуши, я спать хочу.

Сапожник чуть не лезет через прилавок.
— Дай ещё!
~— Петя, потуши, я спать хочу.
Он смеётся, утирается рукавом. Мне тоже смешно.
А монах уже разглядел, кто следующий.
Он ныряет в дверцу за прилавком. Я за ним.
*С той стороны двери со скрежетом лёг засов.`,`Вейр крестил меня в корыте.
Родился я здоровый, в купель не влез.
С тех пор при каждой встрече он разводит руки, показывая, какой я был ширины.
Сегодня я разнёс дверь и застал его за работой.
Из складок рясы выглядывает кончик ножа.

— Убери нож, отец. Я за мать заплачу.
— За что ты ей заплатишь, Ян?
Он ногтем соскребает с лезвия смолу.
На столе у него мешок с казённой биркой.
Узнаю шитьё. Мать всегда шла через край дважды.

В этом мешке принесли в суд обломок колокольного языка.
Ухо лопнуло. Отлили, мол, кое-как.
Когда вода пошла в Соляную слободу, звонарь дёрнул за верёвку,
а под ним уже бултыхалось в темноте полпуда железа.

— Я, сын мой, освящал тот колокол. Десять лет с ним прожил.
Неужто ты думал, я не погляжу, чем он был болен?
!— Да пусти ты!
Тянемся оба за обломком. Кадило летит на пол, по ковру бегут угольки.
*Под чёрной смолой белеет ровный спил.

— Ну, а с этим теперь как? — говорит Вейр.
Беру его за затылок и бью виском о край стола. Прыгнул и звякнул колокольчик.
— Где её грош?
Он булькает мне в ладонь. Я ослабляю хватку.
— У резчика. В Свечном бору. Ты ещё успеешь.`,`Вот и наша старая тропка.
Прежде я ходил по ней с лошадью. По бокам у неё висело два пустых бочонка из-под пива.
Соседи думали, будто мы с матерью гоним лесную водку.
Мы с ней, два дурня, ещё и поддерживали слух.

Возили глину на формы. Мать научила меня пробовать её на зуб.
Хрустит песок — бросай, хоть с виду и хороша.
По осени она обошла пешком весь этот проклятый лес.
Обидно ей было, должно быть, слушать про дурное литьё.

За час до разлива я снял язык с колокола.
Нам с десятником велели не допустить давки у дворцового моста.
Как уж я этого добьюсь, мне предоставили решить самому.
Чтоб не звякнуло, обмотал железо своим плащом.
*Вот этим. Красным.

Когда рассвело, мы прочитали у ворот, что всех успели вывезти.
По воде мимо нас плыл человек, уткнувшись лицом в подушку.
Десятник достал из-за пазухи приказ.
При мне разжевал и проглотил.

Я пошёл к матери с мокрым свёртком.
— Сделай, мам, чтобы было похоже, будто сам обломился.
Ещё на лестнице я придумал, что скажу, если спросит про людей в слободе.
Она отодвинула миску с кашей.
— Неси ножовку.`,`В будке резчика горит огонь.
Дверь настежь, с обеих сторон на гвоздях висят уши.
Подношу фонарь поближе.
Восковые. И всё же, проходя между ними, я задерживаю дыхание.

— Сапоги вытри, — говорит резчик.
У него зажата в тисочках медяшка. Он пробует её о кремень.
~— Милая, будь добра, отойди от окна, мне же дует.
Снимает с краю две тонкие стружки. Ещё раз о кремень.
~— Милая.

— Вдова просила. Ей с этим ещё жить.
Он снимает с лица очки и щурится, разглядывая герб у меня на плече.
— Ты, часом, не Ян? Так твою я ещё не трогал.
— Зачем её к тебе прислали?
— Так здесь же пометка. Родным по сходной цене.
Не помню, как я очутился на полу.

Сквозь щели в полу видно, как под мост уходят две лошади.
У саней, в которые они впряжены, дно решёткой. Вода стекает, покойники лежат.
*Обеих лошадей я знаю.
— Потише, — говорю. — И давай послушаем.

Дальше было всё как на площади. Кашель, свист в щели меж зубов.
Слышно даже, как я подтянул на ней ворот, чтобы пенькой не содрало кожу.
И голос совсем близко, у самого уха.
~— Почём у вас нынче «я тебя прощаю», сынок?`,`Затрещали жерди под мостом.
Резчик одним движением гасит лампу и сгребает гроши со стола в передник.
В проёме двери на высоте моего лица проплывает ветвистый рог.
На каждом отростке по медному колечку.

Князь корней. Я ему шесть лет возил в лес казённых покойников.
Покойников кладут попарно. Дворцовые стрелки добирают живыми, когда недочёт.
*Вспомнил я теперь, где ещё видел по два имени в строке.
!Ложись!

Стрела вошла под мышку. Руку бы я опустил на миг пораньше.
Вижу на снегу перед собой мелкие дырочки.
Долго силюсь понять, что это за зверь такой крошечный тут бежал.
Капает с локтя.
По снегу ползёт ко мне резчик с моим грошом в зубах.

— Дай твой напильник.
Он прилаживает мне на колено тисочки. Рука гуляет, приходится прижать её подбородком.
Мать учила водить вперёд с нажимом, к себе легко.
Раз, другой. Стряхиваю с колен медную пыль.
~— Я тебя прощаю, сынок?

Ещё бы с краешку снять, где голос у неё идёт кверху.
Только пальцы уже не слушаются.
Отдаю резчику за работу всё, что зажал с утра в левой руке.
И вот, пока ещё могу, отвечаю ей.
*Семь грошей, мама. Мне как раз хватило.`],en:[`I got seven pennies for Mother.
Six at the going rate and one for working on a holy day.
The clerk took ages warming his seal at the lamp. New this year. Had no idea
the money goes in a hangman’s left hand. I had to tell him.
They left a space beside her name for mine. Saved a bit of paper there.

Nearly dark and I still have my fist in my pocket.
Tried to wash at the stone lion in the abbey yard.
Poured water down my collar. Soaked one whole side of me.
A knight with one wet ear must look a proper fool.

*It was her idea to have me hang her.
They fetched me off watch in the night. In her cell she was up on a stool at the window.
“They haul you up off the ground, Jan. I saw them yesterday.”
“And how would I do it?”
“You’d stand me on a barrel. Get one from the alehouse. Theirs are tall.”

Mother said something as I kicked the barrel away.
They rang for Mass just then. I saw her cheek move under the sack.
All day I’ve been trying out shapes with my mouth to see what would fit.
!Brother! Open up!
I want Father Veir. I’ve come for her last words.`,`They give out voices on the bridge.
You can change your mind three times getting from one end to the other.
Under the planks the water rolls by, thick with ash.
Change your mind on the way back and you can drop it right through.

The cobbler’s ahead of me. We go back a bit.
A monk spills a fistful of coppers on the counter for him. No luck.
“Whose is it you want, Peter?”
“My wife’s. Third time I’ve been here and you keep giving me her relations.
When her mother was alive I’d go two streets out of my way to miss that voice.”

“I put the penny under her tongue myself,” he says. “Soon as she died.
While the mouth’s warm the copper takes every last word.
There ought to be a little dent here by the crown, where her tooth was.”
The monk mutters the proper words over the penny.
!“Copper, take. Stone, give back.”
And strikes the edge against a stone.
~“Pete, blow the light out. I want to sleep.”

The cobbler all but climbs over the counter.
“Do it again!”
~“Pete, blow the light out. I want to sleep.”
He laughs and wipes his eyes on his sleeve. I’m laughing too.
The monk has seen who’s next.
He ducks through a little door behind the counter. I’m on his heels.
*I hear a bolt grind home on the other side.`,`Veir had to christen me in a tub.
I was a good big boy. I wouldn’t fit the font.
Ever since, when we meet, he holds his hands apart to show me just how wide I was.
Today I break his door down and catch him at his work.
The tip of a knife sticks out of the folds of his habit.

“Put the knife away, Father. I’ve got the money for Mother.”
“What do you owe her for, Jan?”
He picks a bead of pitch off the blade with his nail.
On the table lies a sack with a Crown tag.
I know the stitching. Mother always went twice over a seam.

In that sack they brought a piece of the bell clapper into court.
The eye had snapped. Poor casting, they said.
When the water came into the Salt Ward the bellman pulled the rope
and eighteen pounds of iron was already sinking through the dark below him.

“My son, I blessed that bell. I heard her every day for ten years.
Did you think I wouldn’t want to know what ailed her?”
!“Let go!”
We both grab for the iron. The censer goes over. Coals race across the rug.
*Under the black pitch, the clean white cut of a saw.

“Well, what shall we do with that?” says Veir.
I grip the back of his head and crack his temple against the table. A little handbell jumps and rings.
“Where’s her penny?”
He makes a wet noise into my palm. I ease my grip.
“The cutter. In Wickwood. There’s still time.”`,`There’s our old path.
I used to lead a horse up here with an empty beer keg in each pannier.
The neighbours had it that Mother and I were running a still in the woods.
Being a pair of fools we helped the story along.

It was clay we brought back for the moulds. Mother taught me to test it with my teeth.
Feel sand grate and you throw it out, however good it looks.
One autumn she walked the length and breadth of these damned woods.
It must have hurt to sit and hear them talk about poor casting.

An hour before the flood I took the clapper out of the bell.
My corporal and I had orders to prevent a crush at the Palace Bridge.
They left it to my judgement how I’d go about it.
I wrapped my cloak round the iron to keep it quiet.
*This one. The red one.

At daybreak we read on the gate that everybody had been got out in time.
A man went floating past us with his face in a pillow.
The corporal took the order out of his shirt.
Chewed it up and swallowed it as I watched.

I took the wet bundle round to Mother.
“Make it look like it came off by itself, Mum.”
On the stairs I’d worked out what to say if she asked about the people in the Ward.
She pushed her bowl of porridge away.
“Fetch the hacksaw.”`,`A light in the cutter’s hut.
The door’s wide open. Ears hang from nails on either side.
I bring my lantern up close.
Wax. Even so, I hold my breath going in between them.

“Wipe your boots,” says the cutter.
He’s got a penny in a little vice. He tries it on a flint.
~“My love, would you kindly get away from the window? There’s a draught.”
He pares two thin curls off the edge. Tries the flint again.
~“My love.”

“The widow asked me to. She’s got to live with it.”
He takes off his spectacles and peers at the arms on my shoulder.
“You wouldn’t be Jan? Haven’t touched yours yet.”
“Why did they send her here?”
“Says right here on the ticket. Family rate.”
I seem to be sitting on the floor.

Through the gaps in the boards I see two horses pass under the bridge.
They’re pulling a sledge with a slatted bottom. The water runs out. The dead stay in.
*I know both horses.
“Keep it down,” I say. “Let’s hear it.”

It’s all there, just as it was in the square. A cough. A whistle between her teeth.
You can even hear me pulling up her collar to keep the hemp from taking the skin off.
Then her voice, right up against my ear.
~“What do they charge these days for an ‘I forgive you’, son?”`,`Poles crack under the bridge.
In one sweep the cutter puts out the lamp and rakes the pennies into his apron.
A spreading antler sails across the doorway level with my face.
A copper ring on every tine.

The Root King. For six years I carted the Crown’s dead out to him in the woods.
You lay them in pairs. The palace bowmen make up any shortage from the living.
*Now I remember where else I’ve seen two names to a line.
!Get down!

The arrow went in under my arm. If only I’d lowered it a moment sooner.
Little holes in the snow in front of my nose.
I puzzle for a long time over what sort of tiny creature could have run by here.
It’s dripping off my elbow.
The cutter crawls over the snow towards me with my penny in his teeth.

“Lend me your file.”
He fits the little vice to my knee. My hand wanders. I pin it down with my chin.
Mother taught me to bear down going forward and come back light.
Once. Twice. I brush the copper dust off my knees.
~“I forgive you, son?”

A little more off the edge where her voice goes up.
Only my fingers won’t do as they’re told any more.
I pay the cutter for his trouble with everything I’ve held in my left hand since morning.
And while I still can, I give her my answer.
*Seven pennies, Mum. I had just enough.`]},aa={ru:[`Мужа я сдаю внаём.
Два гроша до обеда, за три оставлю до ночи.
Камень даю свой, плоский, с чёрной жилкой.
Одни тут взяли Луку на разгрузку соли да били монеткой о кирпич.
После жаловались, что муж у меня сиплый.

~— Ещё разок, красавицы, взяли!
Слышите, как присвистывает? Зуба сбоку нет.
Двадцать лет под этот запев тащили вверх по реке баржи с солью.
В красавицах у Луки ходило семнадцать бородатых мужиков.
А меня он звал по фамилии.

Мелочь я держу за щекой. На вёслах обе руки заняты.
Как Лука дышать перестал, я вынула грош из своего рта, положила ему под язык.
Ещё голову ему придержала, чтоб не стукнулся о доски.
Мы тогда на казённом пароме забирали людей из Соляной слободы.

Последний раз Лука крикнул, когда нас стало сносить на сваи.
Лопнул канат. Срезало поручни и мужу грудь вдавило.
На крест отцу Тим взял обломок с кормы.
Если сзади подойти, ещё можно прочесть, почём провоз козы.

А нынче вот стою в склепе по самую шею в воде.
Ищу ногой ступеньку. Ещё две, и я у пристани.
Кузнец оков зовёт меня в Горн глубин.
Хочет нанять Луку на всё время, пока вода не спадёт.
*В уплату мне обещан сын.`,`За паром нас отдали под суд.
Сколько народу на нём вывезли, в суде и не спросили.
Сложили цену леса, смолы, железных скоб, припомнили даже багор.
Тим пошёл отрабатывать долг за нас обоих.
Кому, говорит, в Горне легче будет, мне или тебе?

Мальцу моему без малого тридцать. Начал лысеть, как отец.
Сегодня к ночи уложу его в свою постель, а сама на сундуке прилягу.
Я ему сухую рубаху взяла, в клеёнку закатала.
За воротом иголка. У него пуговицы на животе так и летят.

На верхнем мосту стража перетряхивает узлы.
По всему городу для дворца собирают голоса из Соляной слободы.
Вот я и полезла под кладбище.
Тут в старину за провоз покойников не брали, только шапку надо было снять.

!— Все на том берегу?
— Все!
Лодки с утра перекликаются. По льду далеко слышно.
С той стороны кричит Дора, жена старого Гуса, первой красавицы в Лукиной артели.
Гус тоже внизу, у Кузнеца. Она ему каждый день возит обед.

На мостках я остановилась выжать косу.
Дальше половины досок нет, надо прыгать, а я колени берегу.
Прямо под ногами такой славный камень торчит из воды.
Примерилась я, куда поудобнее поставить ногу.
*А он моргнул.`,`Левиафан, чтоб тебя скукожило!
Он хлещет по доскам лиловой лапой. Я лечу кувырком.
На лапе в два ряда присоски, на каждой по белому ободку.
Точно чашки у моей свекрови.
Глупость какая в голову лезет, когда тонешь.

Меня тащит за ногу под мостки.
Вдоль затопленной стены тянется ржавая цепь.
!— Держи, Рута!
Ухватилась обеими руками. Спасена, можно сказать.
Теперь, пока из меня не вышло две Руты, надо как-то с ним поделить сапог.

Присоска облепила каблук. Набираю воздуху, ныряю.
Подрезаю её тесаком, раздираю крюком голенище.
Вот и отпустил. Заодно бы и второй взял.
Отталкиваюсь босой ногой от стены и тут замечаю, что у меня на крюке.
Мой распоротый кошель.

!— Лука!
Уходит, поблёскивает внизу, ложится короной вверх на лоб утопленнику.
За ним и я. Не знала, что могу на такую глубину.
Я по вечерам за ужином стучу им тихонько в ладошку.
На ладони он молчит. Это я его так глажу.

На дне мне пришлось сунуть тесак Левиафану под глаз.
Он меня сам и вышвырнул на ступеньки Литейной.
Сижу в одном сапоге, тёплая ржавая вода течёт у меня из носу.
*В кулаке у меня вся моя семья.`,`Тим кашляет в рукав.
Пока я к нему пробираюсь вдоль печей, он всё кашляет и кашляет.
Вот ведь что чудно. У меня в руках чистая рубаха, переодевай его хоть сейчас.
А жалко мне до слёз этого грязного рукава.

Вода подступает к самым топкам.
Черпают её со дна ямы ковши, насаженные на бесконечную цепь.
Тим стоит над ямой с кружкой в руке и запевает, как отец.
Внизу семнадцать спин разом гнутся, тянут канат.
Гуса узнаю по вихру на макушке.

— Мам, а второй сапог где?
— Дала тут одному разносить.
Он и засмеяться не успел, так его опять скрутило. Припадает к кружке.
— Ты бы, — говорю, — мать обнял, что ли.
А у него на ноге короткая цепочка, как у базарной обезьянки.

Кузнец оков сам отпирает замок на цепочке.
Пока я грею руки о сыновью шею, показывает, куда мне вложить грош.
Там колесо с тарелку, на оси кулачок, а под ним молоточек.
За каждый оборот молоточек разок стукнет медью по камню.

— На что вам мой покойник? У вас запевала хороший.
Кузнец хмыкнул, ткнул пальцем в Тима.
— Этот после каждых трёх ковшей пьёт. Вся артель стоит и ждёт, пока напьётся.
*За его спиной Тим поворачивает кружку донышком ко мне.`,`А донышка нет.
Сквозь рваную дыру в белой жести вижу, как сын мне подмигивает.
Мы с ним стоим на железном мостике в трёх шагах от колеса.
— Мама, ну сама посуди, — шепчет, — если бы я столько пил, я бы их тут всех утопил.

Так вот и Лука иной раз запнётся на полуслове и давай ковырять в ухе.
Пока он там шарит мизинцем, старый Гус успевает отдышаться.
Дома я ему в это ухо целый год на ночь тёплого масла капала.
*Мог бы и сказать мне, дурак.

Я втиснула грош в прорезь, Кузнец открыл заслонку.
Из жёлоба хлынула вода, раскрутила колесо.
~— Ещё разок, красавицы, взяли!
Руки вскинулись внизу, Гус чуть шапку не выронил.
Три недели как схоронили Луку, а ведь все до одного обернулись, ищут его.

~— Ещё разок, красавицы, взяли!
Постой, миленький. Там у тебя двое ещё с прошлого раза не отдышались.
Я потянулась прикрыть грош ладонью. Кузнец перехватил меня за руку.
— За пропущенный ковш кому спину пороть, вдова? Тебе?

!— Стой!
Тим уже на перилах, суёт пальцы под молоточек.
Щёлкнуло, и он отдёрнул руку. Монетка у него.
Кузнец поднимает свой молот, показывает Тиму место внизу, рядом с Гусом.
— А ну, красавица, в лямку!`,`Молот прошёл по косе.
Я всегда боялась, что её рано или поздно намотает на ворот.
А вот и сам канат. Слева за перилами ходит вверх и вниз мокрая петля.
Зацепить её крюком, подвести под пятку Кузнецу. И крикнуть вниз.

!— Ещё разок, красавицы, взяли!
Семнадцать моих мужиков так рванули, что перила выдрало с корнем.
Кузнец осел на колени. Пахнет палёным. Брови мне опалило.
У него борода из огня. И всего один глаз.
Я подвела под него остриё крюка.

— Пиши, что мы с тобой в расчёте.
— Кого, вдова, записать на место сына?
— Мам, я сам допою. Я ведь не кашляю, мам.
Смотрю на Тима. Одна пуговица на животе у него висит на нитке.
— Луку, — говорю. — Запиши Луку.
*Пришлось самой разжать сыну пальцы.

~— Ещё разок, красавицы, взяли!
Уходя, я вниз не поглядела. Не знаю, обиделся ли на меня Гус.
После, пока мы шли домой вдоль воды, я ещё радовалась.
Тим держал меня за руку, чего с ним лет с двенадцати не случалось.

В полдень, едва я спустилась в лодку, прибежала Дора.
Сунула мне под нос узелок с обедом, сама шарит по карманам.
— Рута, а за сколько ты мне Луку дашь на часок?
— На что он тебе?
— Я бы его в тряпочку завернула, Рута. Пусть мой поест.`],en:[`I hire my husband out.
Two pennies till noon, three till dark.
I supply the stone. Flat, with a vein of black in it.
Some lads took Luka to unload salt and struck his penny on a brick.
Then had the cheek to complain my man was hoarse.

~“One more pull, my beauties, heave!”
Hear that little whistle? Missing a tooth on one side.
For twenty years they hauled the salt barges upriver to that call.
Luka’s beauties were seventeen bearded men in harness.
Me, he called by my surname.

I keep change in my cheek. I need both hands on the oars.
When Luka stopped breathing I took the penny out of my mouth and put it under his tongue.
I even cradled his head so he wouldn’t bump it on the boards.
We were taking people out of the Salt Ward on the royal ferry.

Last time Luka called, the current had us broadside to the pilings.
The cable snapped. Tore the rail off and stove my man’s chest in.
Tim made his father’s cross out of a bit of the stern.
You can still read the fare for a goat on the back of it.

And here I am in a flooded crypt, up to my neck.
Feeling for steps with my toe. Two more to the wharf.
The Chainsmith has summoned me to the Deep Forge.
He wants to hire Luka till the water goes down.
*He’s offered me my son in payment.`,`The ferry landed us in court.
Never asked how many people we got across on her.
They billed us for timber, pitch, iron clamps, even the boat hook.
Tim went to work off our debt.
“Which of us will last longer at the Forge, Ma? You or me?”

The lad’s pushing thirty. Going bald already, like his father.
Tonight he can have my bed. I’ll stretch out on the linen chest.
I’ve got a dry shirt for him rolled up in oilcloth.
A needle in my collar. Buttons fly off that belly of his.

On the high bridge the guards are searching bags.
The palace has men all over town collecting voices from the Salt Ward.
That’s why I came by way of the graves.
Used to be free to bring the dead through here. Just take off your hat.

!“Is everyone across?”
“Everyone.”
The morning roll call of the boats. A voice carries a long way over ice.
That’s Dora over there, wife of old Gus, the pick of Luka’s beauties.
Gus is down at the Forge too. She rows his dinner over every day.

I stop on the planks to wring my braid out.
Half the boards are missing. It’s a fair jump for knees my age.
There’s a lovely smooth stone poking out of the water below.
I feel for a foothold with the toe of my boot.
*It blinks.`,`Damn your eyes, Leviathan!
One slap of a purple arm against the boards and over I go.
Two rows of suckers down that arm, each with a little white rim.
Luka’s mother had a set of cups just like that.
The foolish things you think of when you’re drowning.

He’s dragging me under the bridge by one leg.
A rusty chain runs along the flooded wall.
!“Hold on, Ruta!”
Got it in both hands. Safe as houses.
Now to settle who gets the boot before he makes two Rutas out of one.

A sucker’s clamped round my heel. I take a good breath and dive.
I slice under the rim and rip my boot open with the hook.
There, he can have it. He’s welcome to the pair.
I push off with my bare foot and see what else I’ve caught.
My purse, slit wide open.

!“Luka!”
Down he goes. A glint, then he settles crown up on a drowned man’s brow.
And me after him. I never knew I could go so deep.
At supper I like to tap him softly against my palm.
In my palm he’s quiet. It’s my way of stroking his cheek.

At the bottom I get my blade under one of his eyes.
He does me the favour of flinging me up the Foundry steps.
Here I sit in one boot with warm rusty water running out of my nose.
*My whole family in my fist.`,`Tim’s coughing into his sleeve.
I hear him all the way along the row of furnaces.
Funny thing. I’ve his clean shirt right here. I could change him this minute.
And I’m all but weeping over that dirty sleeve.

The water’s almost up to the fireboxes.
Buckets on an endless chain bail out the pit.
Tim stands over it, cup in hand, calling the pulls like his father.
Below him seventeen backs bend to the rope.
I know Gus by the tuft on top of his head.

“Where’s your other boot, Ma?”
“Lent it to a fellow. He’s breaking it in for me.”
He barely starts to laugh before he’s coughing again, reaching for his cup.
“Well now,” I say, “can’t a mother have a hug?”
And there’s a chain on his ankle like the monkeys wear at the fair.

The Chainsmith himself unlocks the shackle.
While I warm my hands on my son’s neck, he shows me where the penny goes.
A wheel the size of a plate, a cam on the shaft, a little hammer beneath it.
Once a turn the hammer strikes copper on stone.

“What do you need my dead man for? You’ve got a good caller.”
The smith snorts and points a finger at Tim.
“That one stops for a drink every three buckets. Keeps the whole gang waiting.”
*Behind the smith’s back Tim tips his cup to show me the bottom.`,`There is no bottom.
Through a ragged hole in the tin I see my boy wink at me.
We’re on an iron footbridge three paces from the wheel.
“Think, Ma,” he whispers. “If I drank so much I’d have drowned the lot of them.”

Luka used to break off mid-call to dig in his ear.
By the time he got his little finger out, old Gus had his breath back.
A whole year I put warm oil in that ear every night before bed.
*You might have told me, you fool.

I push the penny into the slot. The smith opens the sluice.
Water gushes down the chute. The wheel turns.
~“One more pull, my beauties, heave!”
Hands shoot up. Gus nearly drops his cap.
Three weeks since we buried Luka and every man turns to look for him.

~“One more pull, my beauties, heave!”
Easy, love. Two of your lads are still winded from the last pull.
I go to cover the penny with my palm. The smith catches my wrist.
“Who gets the whip for a missed bucket, widow? You?”

!“Stop!”
Tim’s up on the rail, fingers under the little hammer.
There’s a snap and he jerks his hand back. He’s got the penny.
The smith raises his own hammer and points to a spot beside Gus.
“Into harness, my beauty!”`,`The hammer grazes my braid.
All these years I thought I’d lose it to a winch.
And there’s the rope. A wet loop bobbing beyond the railing.
Catch it with the hook, slip it round the heel of the smith’s boot. Call down.

!“One more pull, my beauties, heave!”
My seventeen men give a pull that rips the railing clean out.
The smith drops to his knees. A smell of singeing. My eyebrows.
He’s got a beard of fire and just the one eye.
I bring the point of my hook up under it.

“Put it in writing. We’re square.”
“Who takes your son’s place, widow?”
“Ma, I can keep calling. There’s nothing wrong with my chest, Ma.”
I look at Tim. One button on his belly hangs by a thread.
“Luka,” I say. “Put Luka down.”
*I have to prise my son’s fingers open myself.

~“One more pull, my beauties, heave!”
I didn’t look down on the way out. I can’t say if Gus held it against me.
I even remember being happy on the way home along the river.
Tim held my hand for the first time since he was twelve.

At noon I step into my boat and Dora comes running.
She thrusts a bundle of food at me, fishes in her pockets.
“Ruta, how much for an hour with Luka?”
“What do you want him for?”
“I’d just wrap him in a bit of cloth, Ruta. Let mine have his dinner.”`]},ia={ru:[`Из хора укатился мой портной.
Грош у него косой. Проехал между ног у мальчиков,
обежал на ребре ножку пюпитра и плюхнулся в плошку с маслом.
!Да выловите же его, ради бога!
Сейчас у него выход.

Сколько лет мы с ним спорили из-за моего воротника.
Говорю ему, на низах мне тесно, кадыком за шитьё цепляюсь.
А он, бывало, просунет мне за ворот сухонький жёлтый палец.
— Видите, сударь, и вдвоём помещаемся.

В Храме инея от свечек теплей разве что на вид.
Приходится дышать на клавиши, иначе к ним пристают подушечки пальцев.
Вот тут, под крышкой, в каждом гнезде по грошу из-под языка покойника.
Нажмёшь, медь стукнет ребром о мрамор, выговорит своё и отскочит назад.

~— Берег!
Это портной. Чтобы он поспел к началу такта,
приходится отпускать его на целую долю раньше прочих.
У бедняги перед словом одышка.
Как-то я спросил его вдову, давно ли это у него. Она со мной больше не здоровается.

Вечером в соборе впервые дают мой «Исход».
Я сам подбирал хор. Триста с лишним голосов из Соляной слободы.
До чего же у них хорошо выходит радость спасения!
Особенно с того места, где на пристань выносят малышей.

~— Все на том берегу?
На реке так перекликаются лодочники.
По обычаю последнее слово за старшим сигнальщиком.
На нашей переправе уже шестнадцать лет эту должность занимает мой сын.
*Вчера мне велели оставить для него пустое гнездо.`,`В полдень мой Лев был ещё жив.
Паж, принёсший мне вызов ко двору, видел из окна,
как арестантов вывели на двор умываться снегом.
Лев стоял на одной ноге, мыл пятку.
Зачем мне это сказали? Иду через мост и всё тянусь его поддержать.

Отсюда видны два наших окна над пекарней.
В начале зимы Лёвушка дежурил у левого на табурете.
За первую снежинку мать обещала ему пряник величиною с лицо.
У неё для этого пряника была особая доска с резным петухом.

Когда ждать надоедало, мы с ним дурачили мать.
Лев тянул на одной ноте слово «снег», а я снизу подлаживался к нему
так тесно, так неловко, что у него выходил вопрос.
— Не знаю, милые, — кричала она из кладовки. — Сейчас погляжу.

А стоило мне съехать на полтона вниз, как обе ноты садились одна в другую.
Тут уж сомнений насчёт снега быть не могло.
Мать выскакивала на улицу снимать бельё.
*Лев до сих пор уверен, что это мы её дурачили.

Спустя годы у того же окна я слушал, как Лев на пристани сзывает лодки.
В ночь разлива я был во дворце. Там поближе.
С дозорной башни спросили в рупор.
~— Все на том берегу?
!— Погодите! У красилен ещё народ!

И тут же под нашими окнами пошли вверх затворы.
Воду отвели от дворца в Соляную.
Наутро я по должности допросил двенадцать человек из ночной стражи.
Ветер был сильный. Ответа никто не слыхал.
Под этими показаниями стоит и моя подпись.`,`— Встаньте, Савен.
У меня по льду с ужасным скрежетом проехали ножны.
Что за глупость в мои годы становиться на колено.
— Да встаньте же. Пожалуйста.
Всякий раз, как она сердится, левое плечо у неё ползёт к уху.

Лет сорок назад я учил её высочество пению.
Чтобы отучить её при вдохе задирать плечо, ставил на него блюдечко с водой.
К осени она подсчитала, сколько на неё за лето пролилось,
и вылила мне за ворот полкувшина.

— Ваш сын с пятью гребцами ходил по городу и рассказывал,
будто мы с вами утопили Соляную слободу.
Вы знаете, что полагается за клевету на корону.
С гребцами нынче утром покончили. Их уже спустили под лёд.

— Ваше величество, дайте мне с ним поговорить.
Уверяю вас, он у меня споёт сегодня в соборе.
Весь город знает этот голос. Стоит ему разок ответить «Все», и дело с концом.
*— А вдруг он ответит что-нибудь другое?

— Голос я приму на меди, Савен. Добудете мне это слово,
и после представления я позволю вам забрать тело.
Когда идёт шуга, покойников часто прибивает к старой мельнице.
Я видел, как мельник снимает их с колеса.
!— Дайте сюда.

На первом уроке я положил ей в ладошку орех.
Согнул над ним пальцы, один за другим. Вот так, сударыня, и держите кисть.
Теперь она кладёт чистый грош мне на левую ладонь и сгибает мои пальцы.
За мизинец ей приходится приняться дважды.`,`— Пересядь, батя. Там сквозит.
В малой ризнице собора треснуло красное стёклышко.
Я послушно пересаживаюсь на другой конец скамьи.
Всё в этой комнатке знакомо мне до последнего гвоздя.
Я сам выбрал её для допросов. За стеной орган, нас не слышно.

Жалованья я получаю два. За пение и за дознание.
Молодым людям, которых присылают ко мне учиться второму ремеслу,
я обыкновенно советую воздерживаться от вопросов.
Потрудитесь принести вашему арестанту какую-нибудь новость.

Не скажет он вам, где укрывается брат.
А вы с порога объявите, что брату отняли ногу.
!— Которую?
Вот и разговорились.
Лев просит повидаться со своими гребцами. Он уже третий день о них хлопочет.

Пока болела жена, мы с ним по вечерам переносили её к окну.
Однажды чуть не подрались из-за того, кому подхватывать под спину.
— Ты под коленки бери, батя, у тебя руки холодные.
И всякий вечер щупал мне руки, вдруг потеплели.

— Лев, я только что от государыни.
У него за спиной человек с удавкой не сводит глаз с моей левой руки.
Я держу её на весу.
— Выхлопотал я твоим, Лёва, помилование. Должно быть, уже дома.
— Все?
*Я опустил кисть.

Под коленки взял я, под спину — палач.
Вдвоём перенесли его на стол для облачений.
Пока грош лежал у него под языком, я застегнул ему рубаху.
Писарь попробовал медь о край чернильницы.
~— Все?
— Господин дознаватель, да ведь он спрашивает.`,`— Дай-ка сюда чернильницу.
Я ударил грошом и тихонько подпел ему снизу.
Писарь обмакнул перо, подержал на весу и попросил повторить.
Полвека пою на людях. Могу уж я отличить удовольствие от недоверия.

Пришлось нанять закрытый возок.
Извозчик будет ждать у бокового крыльца до конца представления.
Туда же вынесут Льва. За провоз покойника он дерёт втройне,
а сидеть с ним рядом без доплаты не позволяет. Поеду на козлах.

Над собором всходит красная луна. В узких окнах от неё светло.
По мосткам над головами публики пробираюсь к органу у края сцены.
За крылом Серафима Безмолвия сидит мальчик в войлочных туфлях.
Ему поручено спускать ангела с небес и поднимать обратно.

Перед началом у меня есть маленькая забава.
Я люблю дать спеть и тем, кто заплатил за место.
Певчие протискиваются в ряды, чтобы особо робким было к кому пристроиться.
Разыгрываем переправу. Галерея у нас за правый берег, партер за левый.

!Ну и басище, сударь в мехах! Ещё чуточку ниже!
У барышни с веером прелестный грудной голос.
Я бессовестно вру им обоим.
На третий раз меняемся. Верх пою я.
Они страшно довольны, что им досталась моя солидная партия.

Мальчик тянет за канат. Ангел распахивает крылья.
Из-за кулис одна за другой выплывают плоские лодки.
~— Берег!
В третьем ряду у самого прохода встаёт женщина в лиловом.
*Надо же, я совсем забыл, как она молода, вдова моего портного.`,`Она мне кланяется. О чём это она?
Показывает один палец, потом на ухо.
Ещё разок, что ли, дать послушать?
Жду, пока вторая лодка ткнётся носом в пристань, и опять выпускаю портного.
Она садится, на миг прикрывает глаза. Спасибо, мол.

Мимо меня в темноте бочком идёт на сцену её величество.
Я подаю ей руку на последней ступеньке, как у нас с ней заведено.
В пеньковых туфлях, в простеньком платье, с мокрым до колен подолом,
она у меня играет женщину, которая спасла слободу.

Ровно в том месте, где по её знаку последнюю лодку вытаскивают на песок,
из-под ног у меня уходит пол.
Это пошли вверх тяжёлые крылья Серафима.
Сквозь перья, сквозь открытую дверь я вижу у крыльца свой возок.
— Все на том берегу?

Я отпускаю сына на крошечную долю раньше времени.
Вдруг да и ему, как портному, надо сперва вздохнуть.
~— Все.
Под конец слова я даю ему опереться о мой бас.
*И сам я, родной его отец, слышу, до чего он рад, что все успели.

!Бис! Бис!
У государыни от счастья ползёт вверх левое плечо.
А в третьем ряду женщина в лиловом, закинув голову, глядит прямо на меня.
Я вижу по губам, что она говорит.
— Лёвушка, да как же ты? Ты ж обещал к красильням вернуться.

Пускай не отдают. Я сам тебя весной с колеса сниму.
Хоть раз они услышат, что ты у меня спросил.
Государыня повторяет свой вопрос. Я зажимаю себе рот ладонью.
~— Все?
*Нижний голос берёт весь собор.`],en:[`My tailor rolled out of the choir.
His penny runs a little crooked. It slipped between the boys’ feet,
made one brisk circuit of the music stand and plopped into a dish of lamp oil.
!Fish him out, for heaven’s sake!
He’s on in a moment.

Year in, year out we had the same quarrel over my collar.
Too tight on the low notes, I’d tell him. My Adam’s apple snags on the gold thread.
In would go one dry little yellow finger.
“There, sir. Room for the two of us.”

In the Shrine of Rime the candles only look warm.
Breathe on the keys or you’ll leave the pads of your fingers behind.
Look under the lid. In each socket, a penny from a dead mouth.
Press a key. Copper strikes marble edge first, says its piece and springs back.

~“Shore!”
That’s the tailor. To have him come in on the downbeat,
I must let him go a whole beat ahead of the others.
Poor fellow. You have to allow for the wheeze.
I once asked his widow how long he’d had it. She cuts me in the street now.

Tonight the cathedral gives the first performance of my opera, The Exodus.
I chose the chorus myself. Upwards of three hundred voices from the Salt Ward.
You should hear the joy they put into their rescue!
Especially where they pass the little ones ashore.

~“Is everyone across?”
That’s the call the boatmen give on our river.
By long custom, the last word goes to the head signalman.
For sixteen years now that office at our ferry has been held by my son.
*Yesterday I was told to leave a socket empty for him.`,`At noon my Lev was still alive.
The page who brought my summons saw them take the prisoners
out into the yard to wash with snow.
Lev was standing on one leg to wash his heel.
Why tell me that? Every few steps across this bridge I reach out to steady him.

Those are our windows over the bakehouse.
Come winter, little Lev kept watch on a stool at the left one.
For the first snowflake his mother had promised him a cake as big as his face.
She had a special gingerbread mould with a cockerel carved in the wood.

When we tired of waiting we used to play a trick on her.
Lev would hold the word “snow” on a single note. I’d slip my own in beneath his,
so close it set your teeth on edge, and the word came out a question.
“I couldn’t say, my loves,” she’d call from the pantry. “Let me see.”

But if I slipped down half a step, the two notes fitted snugly together.
There was no longer any room for doubt about the snow.
Out she’d run to fetch the washing in.
*To this day Lev thinks the joke was on her.

Years later, I could stand at that window and hear him calling the boats in.
The night the river rose I was at the palace. Nearer still.
The watch put the question through a speaking trumpet.
~“Is everyone across?”
!“Wait! There’s a crowd at the dye works!”

Just then the sluice gates rose, directly beneath our windows.
They turned the water away from the palace and into the Salt Ward.
Next morning it fell to me to take the depositions of twelve men of the watch.
A high wind. No answer heard.
My signature is on that statement too.`,`“Get up, Saven.”
The tip of my scabbard makes a hideous scrape across the ice.
What possessed me to go down on one knee at my age?
“Up with you. Please.”
Whenever she’s cross, her left shoulder creeps up towards her ear.

Forty years ago I taught Her Highness to sing.
To keep that shoulder down when she took a breath, I perched a saucer of water on it.
Come autumn she worked out how much had spilled on her all summer
and tipped half a jug down my collar.

“Your son and five oarsmen have been going round town telling people
that you and I drowned the Salt Ward.
You know the penalty for slandering the Crown.
We dealt with the oarsmen this morning. They’re under the ice by now.”

“Let me speak to him, Your Majesty.
I give you my word he’ll sing for us in the cathedral tonight.
The whole city knows that voice. One ‘Everyone’ and the matter’s settled.”
*“Suppose he takes it into his head to say something else?”

“I’ll take the voice in copper, Saven. Get me the word,
and after the performance you may have the body.”
Loose ice carries bodies straight to the old mill.
I’ve watched the miller prise them off his wheel.
!“Give it here.”

At our first lesson I put a walnut in her little hand.
Folded her fingers over it, one by one. That’s how to hold your hand, Highness.
Now she lays a clean penny in my left palm and folds my fingers over it.
She has to do the little finger twice.`,`“Move up, Dad. There’s a draught.”
A pane of red glass has cracked in the little sacristy of the cathedral.
Obediently I move to the other end of the bench.
I know this room down to the last nail.
I chose it myself for the examinations. The organ next door covers every sound.

They pay me two salaries. One to sing, the other to question prisoners.
To the young men sent to me for instruction in my second profession,
my customary advice is to refrain from asking questions.
Take the trouble to bring your man a piece of news.

He won’t tell you where his brother’s hiding.
Just put your head round the door and say they’ve had to take his brother’s leg off.
!“Which one?”
And you’re in conversation.
Lev wants to see his oarsmen. He’s been asking to see them for three days.

While my wife was ill, the two of us used to carry her to the window every evening.
We nearly came to blows once over who should take her by the shoulders.
“You take her knees, Dad. Your hands are cold.”
And each night he’d feel my hands to see if they’d warmed up.

“Lev, I’ve just come from Her Majesty.”
The man with the cord behind him won’t take his eyes off my left hand.
I hold it poised.
“I got the lads their pardons, Lev. I expect they’re home by now.”
“Everyone?”
*I let my wrist fall.

I took him under the knees, the executioner under the shoulders.
Together we lifted him onto the vesting table.
While the penny lay under his tongue I did up his shirt.
The clerk tried the copper against the lip of his inkwell.
~“Everyone?”
“But sir, he’s asking you.”`,`“Give me that inkwell a moment.”
I struck the penny and sang softly underneath it.
The clerk dipped his pen, let it hover and asked me to do it again.
After fifty years of performing, I can tell pleasure from disbelief.

I’ve had to hire a closed carriage.
The man will wait at the side door until the end of the performance.
That’s where they’ll bring Lev out. He charges treble for a corpse,
and extra if I want to sit beside my son. I’ll ride on the box.

A red moon lights the narrow windows of the cathedral.
I cross above the audience on a catwalk to the organ at the edge of the stage.
A boy in felt slippers sits behind one wing of the Seraph of Silence.
It’s his job to lower the angel from heaven and hoist him back up.

Before the curtain goes up, I allow myself a little amusement.
I like to let the people who’ve paid for their seats do some of the singing.
My choristers slip into the rows to help the timid along.
We play at ferries. The gallery is the right bank, the stalls the left.

!What a bass, sir, you in the furs! Now a shade lower!
The young lady with the fan has a lovely chest voice.
I lie shamelessly to both of them.
The third time round we swap parts. I sing the high notes.
How pleased they are with the dignity of my part.

The boy hauls on his rope. The angel spreads his wings.
One by one the flat little boats glide onto the stage.
~“Shore!”
At the end of the third row a woman in mauve stands up.
*Dear me, I’d quite forgotten how young she is, my tailor’s widow.`,`She’s bowing to me. What is it?
She holds up one finger, then points to her ear.
She’d like to hear him once more, perhaps?
I wait for the second boat to nose in at the landing and let my tailor go again.
She sits down, closing her eyes for a moment. Thank you, as plain as speech.

In the dark Her Majesty edges sideways past me onto the stage.
I give her my hand on the last step, as I always do.
In rope-soled slippers and a plain gown wet to the knees,
she plays the woman who saved the Salt Ward.

At the very moment when, on her signal, the last boat is hauled up the beach,
the floor drops away beneath my feet.
It’s the weight of the Seraph’s wings going up.
Through the feathers, through the open door, I can see my carriage at the steps.
“Is everyone across?”

I let my son go a fraction early.
He may need to draw breath first, like the tailor.
~“Everyone.”
At the end of the word I give him my bass to lean on.
*And even I, his own father, can hear how glad he is they all got across.

!“Encore! Encore!”
Her Majesty beams. Up goes the left shoulder.
In the third row the woman in mauve has tipped her head back to look straight at me.
I can read her lips.
“Oh, Lev, how could you? You promised you’d go back to the dye works.”

Let them keep you. Come spring I’ll take you off the wheel myself.
Just this once they’ll hear what you asked me.
Her Majesty asks again. I clamp a hand over my mouth.
~“Everyone?”
*The whole cathedral takes the lower part.`]},oa=[sa,aa,ia],na=(o,e)=>oa[et(e)][o][e%6],ra={ru:[["!Куда ты спрятал грош, Вейр?","!Говори! Где её голос?","~Медь, возьми. Камень, отдай.","!Руки на стол!","!Я тебе верил, отец!","!Пусти! Пусти, кому говорю!","~За упокой. За упокой.","!Зови свою братию!","!Да гаси же, полыхнёт!"],["!Дай мне расслышать!","!Прочь от двери!","~Я тебя прощаю, сынок?","!Фонарь поближе!","!Отгони его! Гони!","!Мам, ещё разок.","~Я тебя прощаю, сынок?","!Не тряси мне руку!","!Ещё малость. Вот тут."],["!Греби, Рута, греби!","!Лука, погоди!","~Ещё разок, красавицы, взяли!","!Ну, последний разок!","!Жилка моя, не порвись!","!Господи, хоть бы зацепить!","!Руку! Дай руку!","!Сама, милый. Я сама.","~Ещё разок, красавицы, взяли!"],["~Взяли!","~Ещё разок, красавицы, взяли!","!Дыши, Гус, дыши!","!Тимка, отвернись!","!Вот так. Хорошо. Ещё!","~Ещё разок, красавицы, взяли!","!Разом! Ну!","!Тяни, старая! Тяни!","!А ты чего встал? Греби!"],["!Ваше величество, прошу!","!Ниже. Ещё на полтона.","~Все на том берегу?","!Попробую. Дайте мне час!","!Велите снять с него железо!","!Я сам, сударыня.","~Медь, возьми. Камень, отдай.","!Поторопитесь. К вечеру шуга пойдёт.","!Давайте же грош!"],["!Тише, я не слышу сына!","~Все на том берегу?","!С начала! Ещё раз!","!Певчие, опустите книги!","!Сядьте. Сядьте же!","!Ещё раз, государыня!","!Отпустите канат!","!Молчи, Савен. Молчи.","~Все на том берегу?"]],en:[["!Where is the penny, Veir?","!Tell me! Where is her voice?","~Copper, take. Stone, give back.","!Hands on the table!","!I trusted you, Father!","!Let go! I said let go!","~Rest her soul. Rest her soul.","!Call your brothers!","!Stamp it out! It’ll catch!"],["!Let me hear her!","!Clear the door!","~I forgive you, son?","!Bring the lantern closer!","!Drive it off! Go on!","!Once more, Mother.","~I forgive you, son?","!Mind my hand!","!A little more. Just there."],["!Swim, Ruta, swim!","!Wait for me, Luka!","~One more pull, my beauties, heave!","!Just this once!","!Hold fast, my heart!","!God, let the hook catch!","!Your hand! Give me your hand!","!I’ve got you, love.","~One more pull, my beauties, heave!"],["~Heave!","~One more pull, my beauties, heave!","!Breathe, Gus, breathe!","!Look away, Tim!","!That’s it. Good. Again!","~One more pull, my beauties, heave!","!All together now!","!Pull, old girl! Pull!","!What are you waiting for? Row!"],["!Your Majesty, I beg you!","!Lower. Down a semitone.","~Is everyone across?","!I can try. Give me an hour!","!Have his irons struck off!","!I’ll do it myself, ma’am.","~Copper, take. Stone, give back.","!Hurry. The ice will run by dusk.","!Give me the penny!"],["!Hush! Let me hear my son!","~Is everyone across?","!From the top! Again!","!Choir, put down your books!","!Sit down. Please sit down!","!Once more, Your Majesty!","!Let go of the rope!","!Hold your tongue, Saven. Hush.","~Is everyone across?"]]};function vs(o=0){return{scene:o,line:0,word:0,char:0,fumbled:!1,previous:[]}}const ha={"!":"cry","~":"voice","*":"thought"};function ys(o,e){const t=ha[o[0]]??"plain",s=t==="plain"?o:o.slice(1),a=[];let i="";for(const n of s.trim().split(/\s+/)){const r=i+n,h=Array.from(r.matchAll(/[a-zа-яё]/gi));if(!h.length){i=r+" ";continue}const c=h.map(u=>u[0].toLowerCase()).join("");a.push({raw:r,keys:c,offsets:h.map(u=>u.index),tone:t}),i=""}if(i&&a.length&&(a[a.length-1].raw+=" "+i.trim()),!a.length)throw Error("Empty story line "+e);return{copy:s,tone:t,tokens:a,number:e}}function la(o,e){let t=0;return na(o,e).trim().split(/\r?\n\s*\r?\n/).map(s=>s.split(/\r?\n/).map(a=>ys(a.trim(),t++)))}const yt=new Map;function rt(o,e){const t=o+e;return yt.has(t)||yt.set(t,la(o,e)),yt.get(t)}class bs{constructor(e,t){this.lang=e,this.stage=t,this.source=rt(e,t),this.pages=this.source.length,this.trials=ra[e][Math.floor(t/3)].map((i,n)=>ys(i,-n-1)),this.lines=this.source.map(i=>i.map(n=>n.tokens.map(r=>r.keys))),this.counts=this.lines.map(i=>i.reduce((n,r)=>n+r.length,0));const s=this.lines.slice(0,t%3===2?-1:void 0).flat(2),a=s.reduce((i,n)=>i+n.length,0);this.weight=a*.72+s.length*1.38,this.attackTempo=Math.min(1.05,Math.max(.94,1+.065*(4.47-a/s.length)))}lang;stage;lines;pages;attackTempo;weight;source;trials;counts;part(e){return this.lines[e]}line(e){return e.trial!==void 0?this.trials[e.trial%this.trials.length]:this.source[e.scene][e.line]}token(e){return this.line(e).tokens[e.word]}word(e){return this.token(e).keys}endOfLine(e){return e.word===this.line(e).tokens.length-1}remaining(e){const t=this.part(e.scene);let s=t[e.line].length-e.word;for(let a=e.line+1;a<t.length;a++)s+=t[a].length;return s}fraction(e){return e.trial!==void 0?0:1-(this.remaining(e)-e.char/this.word(e).length)/this.counts[e.scene]}changeLanguage(e,t){const s=e.translation;e.translation={lang:t.lang,word:e.word,char:e.char},e.previous=[],s?.lang===this.lang?(e.word=s.word,e.char=s.char):(e.char=0,e.word=Math.floor(e.word/t.line(e).tokens.length*this.line(e).tokens.length))}lastLine(e){return e.trial===void 0&&e.scene===this.pages-1&&e.line===this.lines[e.scene].length-1}lastWord(e){return this.lastLine(e)&&this.endOfLine(e)}next(e,t=!1){if(this.lastWord(e))return!1;const s=this.line(e);return e.previous.push(this.token(e).raw),e.previous.length>4&&e.previous.shift(),e.char=0,e.fumbled=!1,delete e.translation,++e.word<s.tokens.length?!0:(e.word=0,e.trial!==void 0?(t?e.trial++:delete e.trial,!0):(++e.line<this.source[e.scene].length||(e.line=0,e.scene++,t&&this.stage%3===2&&e.scene===this.pages-1&&(e.trial=0)),!0))}upcoming(e,t=10,s=!1){const a={...e,previous:[]},i=[];for(let n=0;n<t&&(i.push(this.word(a)),!!this.next(a,s));n++);return i}}const Kt="`qwertyuiop[]asdfghjkl;'zxcvbnm,.",_t="ёйцукенгшщзхъфывапролджэячсмитьбю";function ws(o,e){if(o.length!==1)return"";let t=o.toLowerCase();if(t===" ")return t;if(e==="ru"){const a=Kt.indexOf(t);return a!==-1&&(t=_t[a]),/^[а-яё]$/.test(t)?t:""}const s=_t.indexOf(t);return s!==-1&&(t=Kt[s]),/^[a-z]$/.test(t)?t:""}function ca(o,e){return o===e||o==="е"&&e==="ё"||o==="ё"&&e==="е"}const ks=()=>({lang:"ru",difficulty:"normal",music:.56,effects:.78,muted:!1,reduced:!1,numbers:!0,strict:!1,scale:1});function Ms(o){return o.stats.chars/Math.max(1,o.stats.chars+o.stats.errors)}function da(o){return Math.round(60*o.stats.chars/Math.max(1,o.stats.time))}function Wt(o){if(!o.recent.length)return 0;const e=o.recent.filter(t=>t>=o.stats.time-12);return e.length<=1?0:Math.min(1200,Math.round(60*(e.length-1)/Math.max(1.5,o.stats.time-e[0])))}const ht=o=>52+o*14,le=o=>o.role===3,fa=o=>Math.floor(o/3),Ve=["gold","poison","water","fire","ice","blood"],ua=[["nova","summon","smash","cross"],["roots","charge","summon","roots"],["tide","smash","tide","summon"],["meteor","smash","meteor","charge"],["hail","nova","summon","hail"],["cross","charge","nova","meteor","summon"]];function Jt(o){return{phase:"ready",stage:o*3,level:o*4+1,xp:0,kit:_s(o),offers:[],pace:gs(),stats:{chars:0,errors:0,words:0,perfect:0,streak:0,best:0,kills:0,time:0,runes:0,bosses:0,parries:0,dodges:0},text:vs(),focus:0,breather:0,resolveTime:0,reserve:0,cadence:0,ringing:0,player:{...ee(),hp:100,shield:0,walking:!1,face:1,swing:0,heavy:!1,dash:0,invuln:0,death:0},enemies:[],strikes:[],threats:[],pack:0,spawned:0,target:-1,sequence:0,roomTime:0,roomHits:0,roomErrors:0,nextWave:0,enrage:0,clearTime:0,freeze:0,wordStart:0,lastKey:-10,recent:[],charge:0,between:!1,savedBySun:!1,movingOn:!1,bestCpm:0}}class xs{constructor(e=ks(),t=fs(),s){this.options=e,this.legacy=t,this.r=s??Jt(0),s&&this.rebuild();for(const a of this.r.kit)a&&vt(t,a);s||this.enter(0,!0)}options;legacy;r;map;book;events=[];dirty=1;get a(){return Ks(this.r.kit,this.r.level,this.legacy)}get hero(){return et(this.r.stage)}get stormLength(){return 7}get livingBoss(){return this.chamber===2&&!!this.boss?.health}get coda(){return this.chamber===2&&!this.boss?.health}get plate(){return this.r.phase==="clear"||this.r.phase==="loot"||this.r.phase==="victory"}get canSkip(){return this.r.phase==="clear"&&this.r.clearTime>.72}skip(){return this.canSkip?(this.settle(),!0):!1}get finale(){return this.r.stage%6===5}get checkpoint(){return this.r.camp?.scene??0}get canRefund(){return["ready","loot","fallen","victory"].includes(this.r.phase)&&Yt(this.legacy.upgrades)>0}get goalCpm(){return ea(this.r.pace,this.options.difficulty,this.biome)}get sprint(){const e=this.r.pace.rate;return Math.max(100,Math.min(264,e*1.185),e*1.065)}get tollActive(){return this.livingBoss||this.chamber===1&&this.biome>0}get tollGoal(){return this.options.difficulty==="story"?3:this.options.difficulty==="nightmare"?6:4+this.hero}get answering(){const e=this.r.text;return this.tollActive&&e.scene<this.book.pages-1&&this.book.remaining(e)<=6}get rush(){const e=this.r;return this.chamber!==2&&e.text.line===this.book.part(e.text.scene).length-1}get biome(){return fa(this.r.stage)}get chamber(){return this.r.stage%3}get boss(){return this.r.enemies.find(le)}get escortCap(){return Math.min(8,3+this.biome)}get current(){return this.book.word(this.r.text)}get expected(){return this.r.between&&this.options.strict?" ":this.current[this.r.text.char]}get voices(){return this.legacy.opened}get voice(){const e=this.legacy.hymn;return e>=0&&e<this.voices?e:this.voices-1}tune(e){return!Number.isInteger(e)||e<-1||e>=this.voices?!1:(this.legacy.hymn=e,this.emit("wake",this.r.player,{tag:Ve[this.voice]}),this.dirty++,!0)}get target(){return this.r.enemies.find(e=>e.id===this.r.target&&e.health>0)}get progress(){const{r:e}=this;return e.phase==="clear"||e.phase==="loot"||e.phase==="victory"?1:this.chamber===2?this.boss?1-this.boss.health/this.boss.max:0:R((e.text.scene+this.book.fraction(e.text))/this.book.pages,0,1)}emit(e,t=this.r.player,s={}){this.events.push({kind:e,...X(t),...s})}drain(){return this.events.splice(0)}rebuild(){this.map=zs(this.r.stage),this.bind()}bind(){if(this.book=new bs(this.options.lang,this.r.stage),this.chamber!==2&&this.map.packs.length!==this.book.pages)throw Error("Story and map out of step")}restore(e){Object.assign(this.options,e.options),this.legacy=e.legacy,this.r=e.r,this.events.length=0,this.rebuild(),this.emit("enter"),this.dirty++}language(e){if(this.options.lang===e)return;const t=this.book;if(this.options.lang=e,this.bind(),this.book.changeLanguage(this.r.text,t),this.livingBoss){const s=this.boss,a=this.life(3,!1);s.health=Math.max(1,Math.round(s.health/s.max*a)),s.max=a}(this.r.phase==="clear"||this.r.phase==="loot"||this.r.phase==="victory")&&(this.r.text.word=this.book.part(this.r.text.scene)[this.r.text.line].length-1,this.r.text.char=this.current.length),this.r.wordStart=this.r.stats.time,this.dirty++}restart(e=0){if(!(!Number.isInteger(e)||e<0||e>Math.min(5,this.legacy.opened))){this.r=Jt(e),this.events.length=0;for(const t of this.r.kit)t&&vt(this.legacy,t);this.enter(this.r.stage,!0)}}retry(){const e=this.r,t=e.camp;e.phase==="fallen"&&(t&&(e.level=t.level,e.xp=t.xp,e.stats={...t.stats,streak:0}),e.recent=[],e.pace=gs(),e.player.shield=e.charge=0,e.savedBySun=!1,this.events.length=0,this.enter(e.stage,!0,t))}enter(e,t=!1,s){const a=this.r,i=a.player;if(a.stage=e,a.text=vs(s?.scene),a.sequence=a.focus=a.breather=a.resolveTime=a.cadence=a.ringing=0,a.reserve=0,delete a.cause,delete a.recast,delete i.evade,i.riposte=0,this.rebuild(),Object.assign(i,Os(this.map),{face:1,swing:0,walking:!1,dash:0,invuln:0,death:0,vx:0,vy:0,stride:0,queued:0,away:!1}),this.chamber||(a.savedBySun=!1),t||!this.chamber||e%6===0?i.hp=this.a.health:i.hp=Math.min(this.a.health,Math.max(i.hp+26,Math.ceil(this.a.health*.74))),s?.scene&&this.chamber===1&&Object.assign(i,this.map.nodes[s.scene]),i.shield=Math.min(this.a.shield,Math.max(i.shield,ge(a.kit,7))),a.phase="ready",a.camp=s??{level:a.level,xp:a.xp,stats:{...a.stats},scene:0},a.pace.last=-1,a.pace.strain=0,a.pace.elapsed=a.pace.letters=0,a.turnIn=0,a.echo=0,a.charge=Math.min(this.a.bell-1,a.charge+(this.voice===0?1:0)),a.vow=void 0,this.chamber===1){const r=this.options.difficulty!=="story",h=this.map.variant,c=r&&h===2?"swift":h===1?"precise":"chain",u=Math.floor(this.biome/2),l=c==="precise"?6+u*2:3+u;a.vow={kind:c,goal:l,count:0}}a.between=!1,a.wordStart=a.stats.time,a.lastKey=-10,a.enemies=[],a.threats=[],a.strikes=[],a.offers=[],a.clearTime=a.roomTime=a.roomHits=a.roomErrors=a.freeze=a.pack=a.spawned=0,a.nextWave=6.5,a.enrage=11,a.movingOn=!1,this.wave(this.chamber===2?0:a.text.scene);const n=this.boss;n&&s?.boss&&(n.health=Math.max(1,Math.round(s.boss*n.max)),n.pattern=s.pattern??0,n.fury=s.boss<=.25?2:s.boss<=.6?1:0),a.target=this.nearest(i)?.id??-1,this.emit("enter"),this.dirty++}nearest(e,t){let s,a=1/0;for(const i of this.r.enemies){if(i.health<=0||i.id===t)continue;const n=fe(i,e)-(le(i)?23:0)-(i.wind>0?9:0);n<a&&(a=n,s=i)}return s}wave(e){const{map:t,r:s}=this,a=t.packs[e];s.pack=e;const i=!e&&!this.chamber;if(t.room===2){this.spawn(3,ee(86,-43));return}const n=(e*3+s.stage*5)*Math.PI/7;for(let r=0;r<a;r++){const h=n+Math.PI*2*r/a;let c;if(i&&r<3)c=[ee(93,-45),ee(-149,-82),ee(167,73)][r];else if(t.room===1){const m=t.nodes[e];c=ee(m.x+82*Math.cos(h)+32,m.y+110*Math.sin(h))}else c=ee(208*Math.cos(h),139*Math.sin(h));const u=[0,0,1,2,0,1,0,2,0];let l=u[(r+e*2+this.biome)%u.length];r===a-1&&(s.stage>0||e>0)&&(l=2),i&&r<3&&(l=[0,0,1][r]);const d=this.options.difficulty==="nightmare",f=r===0&&(e+this.biome>2||d&&!!s.stage)||r===3&&(this.biome>=4&&e>=2||d&&e>=1);this.spawn(l,c,f)}}difficulty(e){if(e!==this.options.difficulty){this.options.difficulty=e;for(const t of this.r.enemies){if(!t.health)continue;const s=this.life(t.role,t.elite);t.health=R(Math.round(s*t.health/t.max),1,s),t.max=s}this.dirty++}}life(e,t){const s=this.options.difficulty,a=e===3?this.book.weight*Ue[this.r.stage].guardian:[72,58,110][e]*Ue[this.r.stage].life,i=e===3?1.16+this.hero*.025:1.16;return Math.max(1,Math.round(a*(t?1.55:1)*(s==="story"?.77:s==="nightmare"?i:1)))}spawn(e,t,s=!1,a=!1){const{r:i,biome:n}=this,r=e===3,h=r?Qe[n]:cs[n][e];r||(t=Ws(this.map,t,i.player,i.enemies,i.sequence));const c=this.life(e,s),u=[29,19,21,28][e]*(.95+.045*(i.sequence%4))*(1+n*.035),l=[5,6,9,16][e]*Ue[i.stage].harm*(s?1.32:1),d={...Ge(this.map,t),id:++i.sequence,type:h,role:e,health:c,max:c,speed:u,power:l,cooldown:r?.92:1.18+i.sequence%5*.32,face:t.x<i.player.x?1:-1,walking:!1,attack:0,stun:0,frost:0,fire:0,nextBurn:0,dead:0,age:i.phase==="ready"?1:0,fury:0,pattern:0,wind:0,elite:s};return i.enemies.push(d),a||i.spawned++,i.phase==="fight"&&this.emit("spawn",d,{id:d.id,tag:Ve[n]}),d}type(e){const{r:t,options:s}=this;if(t.phase!=="ready"&&t.phase!=="fight")return!1;const a=ws(e,s.lang);if(!a)return!1;const i=t.player,n=t.stats,r=t.text;if(a===" "&&t.between)return t.between=!1,t.lastKey=n.time,n.chars++,t.roomHits++,t.recent.push(n.time),this.emit("key"),this.dirty++,!0;if(a===" "&&!s.strict)return!1;if(!ca(a,this.expected))return this.emit("miss"),t.phase==="fight"&&(n.errors++,t.roomErrors++,n.streak=0,r.fumbled||(t.charge=Math.max(0,t.charge-1)),t.vow?.kind==="chain"&&t.vow.count<t.vow.goal&&(t.vow.count=0),r.fumbled=!0,t.lastKey=n.time,this.dirty++),!1;for(t.phase==="ready"&&(delete t.recast,t.phase="fight",this.emit("start",i,{boss:this.chamber===2})),r.char===0&&(t.wordStart=n.time),t.between=!1,r.char++,n.chars++,t.roomHits++,t.lastKey=n.time,t.recent.push(n.time);t.recent.length>200||t.recent[0]<n.time-12;)t.recent.shift();n.time>12&&t.recent.length>20&&(t.bestCpm=Math.max(t.bestCpm,Wt(t)),this.legacy.topSpeed=Math.max(this.legacy.topSpeed,t.bestCpm)),this.emit("key"),this.counter();const h=this.current,c=r.char===h.length,u=c&&this.book.lastWord(r),l=!r.fumbled;Zs(t.pace,n.time,this.goalCpm);const d=c&&l&&h.length>2&&n.time-t.wordStart<=(h.length-1)*60/this.sprint;let f=!1;const m=this.book.line(r),g=c&&this.book.endOfLine(r)?m.tone:"plain";if(c){if(n.words++,this.legacy.words++,l){n.perfect++,n.streak++,n.best=Math.max(n.streak,n.best),this.legacy.best=Math.max(this.legacy.best,n.best),++t.charge>=this.a.bell&&(t.charge=0,f=!0),n.streak%3===0&&this.heal(ge(t.kit,9));const p=R(1+.38*(h.length-4.35),.2,3);i.shield=Math.min(this.a.shield,i.shield+(d?.33:0)+p*.56+.23*this.a.ward)}this.coda||this.emit("word",i,{fast:d,long:h.length>=this.stormLength,perfect:l,value:n.streak}),l&&t.vow&&this.progressVow(t.vow,d);const b=r.scene,S=r.trial;this.answering&&l&&t.pace.strain<=2.65&&(t.cadence=Math.min(this.tollGoal,t.cadence+1)),this.book.endOfLine(r)&&m.number>=0&&(this.legacy.folio[t.stage]=Math.max(this.legacy.folio[t.stage],m.number+1)),g!=="plain"&&this.emit(g,i,{tag:g==="voice"?"ice":g==="cry"?"fire":"gold"}),u||(this.book.next(r,this.livingBoss),t.between=!0),r.scene!==b||u?(S===void 0&&this.bounty(b),this.chamber!==2&&!u&&(t.turnIn=.166),!u&&this.tollActive&&(t.resolveTime=.158,t.ringing=t.cadence),t.cadence=0,!u&&r.scene===Math.floor(this.book.pages/2)&&this.camp()):S!==void 0&&r.trial!==S&&this.livingBoss&&(t.resolveTime=.19)}const y=this.target??this.nearest(i);return y&&(t.target=y.id,i.evade||i.riposte?i.queued=c||i.queued===2?2:1:i.swing<=.001?this.swing(y,c):(c||!i.queued)&&(i.queued=c?2:1)),!this.coda&&(y||f)&&t.strikes.push({delay:c?.156:.084,heavy:c,perfect:l,fast:d,length:h.length,target:y?.id??-1,ring:f,origin:X(i),accent:g,harmony:c&&l&&this.hero!==0&&n.streak%(this.hero===1?2:3)===0}),u&&(t.phase="clear",t.clearTime=0,t.between=!1,t.threats=[],t.movingOn=!1,Re(i),i.queued=0,delete i.evade,i.riposte=0,i.heavy=!0,i.swing=this.coda?0:.34),this.dirty++,!0}camp(){const{r:e,boss:t}=this;this.coda||(e.camp={level:e.level,xp:e.xp,stats:{...e.stats},scene:e.text.scene,boss:t?t.health/t.max:void 0,pattern:t?.pattern},this.emit("checkpoint"))}bounty(e){const{r:t,legacy:s}=this;e>=s.bounty[t.stage]&&(s.bounty[t.stage]=e+1,this.collect(e+1===this.book.pages?7+this.biome:3))}swing(e,t){const s=this.r.player;s.heavy=t,s.swing=t?.34:.24,s.queued=0,this.turn(e),this.emit("swing",e,{from:X(s),heavy:t,id:e.id})}turn(e){const t=this.r.player;Math.abs(e.x-t.x)>9&&(t.face=e.x<t.x?-1:1),Math.abs(e.y-t.y)>19&&(t.away=e.y<t.y)}progressVow(e,t){if(!(e.count>=e.goal||e.kind==="swift"&&!t))if(e.count++,e.count===e.goal){const s=this.legacy.vowsWon[this.biome]?0:6+this.biome*2;this.legacy.vowsWon[this.biome]=!0,this.legacy.vows++,this.collect(s),this.heal(10),this.emit("vow",this.r.player,{value:s,tag:"gold"})}else(e.count===1||e.count+1===e.goal||e.count===Math.ceil(e.goal/2))&&this.emit("progress",this.r.player,{value:e.count})}counter(){const{r:e}=this,t=new Set;for(const s of e.threats){if(!s.need||t.has(s.source)||s.delay<=0)continue;t.add(s.source);const a=s.counter+1;for(const n of e.threats)n.source===s.source&&(n.counter=a);if(a<s.need)continue;const i=e.enemies.find(n=>n.id===s.source);!i||i.health<=0||(e.threats=e.threats.filter(n=>n.source!==s.source),i.stun=le(i)?.57:1,i.wind=0,e.player.shield=Math.min(this.a.shield,e.player.shield+2+this.a.ward*.5),e.stats.parries++,this.emit("parry",i,{id:i.id,boss:s.boss}))}}strike(e){const{r:t,a:s}=this,{player:a,kit:i}=t,n=t.enemies.find(r=>r.id===e.target&&r.health>0)??this.nearest(a);if(n){const r=e.heavy,h=r?["steel","ice","fire","storm"][i[0].id]:"steel";t.focus+=s.crit+Math.min(.13,t.stats.streak*.009);const c=t.focus>=1;c&&t.focus--;const u=r?11+e.length*2.3+ge(i,13):3.95,l=e.fast?1.22+ge(i,10)/100:1,d=e.length>=this.stormLength,f=r&&d?1+je(i,4)/100:1,m=!this.hero&&r&&e.perfect&&n.health<n.max*.5?1.3:1,g=Math.min(5,(t.text.trial??0)*.62),y=e.accent==="cry"?2.35+g:e.accent==="voice"?1.85+g:1,b=u*s.attack*(c?2:1)*f*l*(r&&e.perfect?1.15:1)*y*m,S=X(n);if(this.emit("strike",n,{id:n.id,heavy:r,tag:h,from:X(a),fast:e.fast,long:d}),this.damage(n,b,h,c,r),e.accent==="thought"&&(a.shield=Math.min(s.shield,a.shield+10)),e.accent==="voice"&&this.emit("burst",n,{tag:"ice"}),e.accent==="cry"&&this.emit("burst",n,{tag:"fire"}),e.harmony&&this.hero===1){const p=n.health?n:this.nearest(S);p&&(this.emit("strike",p,{id:p.id,tag:"water",from:X(a),heavy:!0}),this.damage(p,b*.8,"water",!1,!0))}else if(e.harmony&&this.hero===2)for(const p of t.enemies)p.health&&(this.emit("lightning",p,{from:X(a),id:p.id,tag:"storm"}),this.damage(p,b*.68,"storm",!1,!0));if(r){const p=d?137:92,v=b*(d?.94:.62);for(const H of t.enemies)H.health>0&&H.id!==n.id&&(de(H,S)<=p||de(H,a)<=p*.78)&&this.damage(H,v,h,!1,!0),!(H.health<=0||de(H,S)>p+16)&&(h==="ice"&&(H.frost=Math.max(H.frost,2.8)),h==="fire"&&(H.fire=Math.max(H.fire,2.45),H.nextBurn=.12));if(d&&n.health>0&&(this.emit("lightning",n,{from:ee(n.x+15,n.y-224),tag:"storm",id:n.id}),this.damage(n,b*.28,"storm")),h==="storm"||d){let H=n;const M=[H.id];for(let x=0;x<(h==="storm"?3:1);x++){const T=t.enemies.filter(A=>A.health>0&&!M.includes(A.id)).sort((A,$)=>de(A,H)-de($,H))[0];if(!T||de(H,T)>270)break;M.push(T.id),this.emit("lightning",T,{from:X(H),tag:"storm",id:T.id}),this.damage(T,b*.57,"storm"),H=T}}}(r||c)&&(t.freeze=Math.max(t.freeze,r&&c?.052:.029))}e.ring&&this.ringBell(!1)}ringBell(e){const{r:t,a:s}=this,a=t.player,i=e?5:this.voice,n=(23+t.level)*(1+ge(t.kit,12)/100),r=t.enemies.filter(h=>h.health>0&&de(h,a)<=400);for(const h of r)this.damage(h,n*(e?.72:1),"gold",!1,!0),h.stun=Math.max(h.stun,le(h)?.35:.75),h.health&&(i===1&&!le(h)&&(h.stun=2.45,this.emit("burst",h,{tag:"poison",id:h.id})),i===3&&(h.fire=4.12,h.nextBurn=.12),i===4&&(h.frost=3.8,h.wind=0));if(i===4&&t.threats.length){const h=new Set(r.map(c=>c.id));t.threats=t.threats.filter(c=>!h.has(c.source))}e||(i===5&&(t.echo=.68),a.shield=Math.min(s.shield,a.shield+4+s.ward*.6+(i===0?8:0)),this.heal(ge(t.kit,15)+je(t.kit,5)+(i===2?3+Math.min(2,r.length):0))),this.emit("bell",a,{tag:Ve[i]??"gold",value:i,heavy:e}),t.freeze=e?.04:.065}damage(e,t,s,a=!1,i=!1){const{r:n}=this;if(e.health<=0||t<=0)return;const r=e.health/e.max<.5?1+ge(n.kit,11)/100:1,h=e.fire>0&&i&&this.voice===3?1.22:1,c=Math.max(1,Math.round(t*r*h));e.health=Math.max(0,e.health-c);const u=le(e);if(this.emit(a?"crit":"hit",e,{value:c,heavy:i,id:e.id,tag:s,boss:u}),!u&&(a||i)&&e.role!==2&&!e.elite&&(e.stun=Math.max(e.stun,i?.39:.16)),e.health===0){for(n.threats=n.threats.filter(l=>l.source!==e.id),e.wind=0,e.dead=1e-5,this.emit("kill",e,{id:e.id,tag:s,boss:u,heavy:e.elite,value:e.role}),n.stats.kills++,this.legacy.killed++,ge(n.kit,6)&&n.stats.kills%3===0&&this.heal(1),n.xp+=u?38:e.elite?6:e.role===2?3:2;n.xp>=ht(n.level);)n.xp-=ht(n.level),n.level++,this.heal(12),this.emit("level",n.player,{value:n.level});if(u){n.stats.bosses++,this.emit("coda",e,{boss:!0,tag:Ve[this.biome]}),delete n.player.evade,n.player.riposte=0,n.resolveTime=n.echo=0,n.player.queued=0,Re(n.player);for(const l of n.enemies)l.health<=0||(l.health=0,l.dead=1e-5,this.emit("kill",l,{id:l.id,tag:"gold",value:l.role}));n.threats=[]}this.dirty++}else if(u){const l=e.health/e.max<=.25?2:e.health/e.max<=.6?1:0;if(e.fury<l){e.fury=l,e.cooldown=Math.min(e.cooldown,.28),this.emit("anger",e,{boss:u,tag:Ve[this.biome]});const d=this.escortCap-n.enemies.filter(m=>m.health>0).length,f=Math.min(d,this.biome>=3||l>1?2:1);for(let m=0;m<f;m++)this.reinforce(m);f>0&&(n.enrage=Math.max(n.enrage,this.biome===0?8:4))}}}reinforce(e){const t=this.r.sequence,s=ee((e%2?-164:167)+t%5*7,(t%2?1:-1)*(26+t*13%70));this.spawn(e%2?1:0,s,!1,!0)}collect(e){this.legacy.ash+=e,this.r.stats.runes+=e}heal(e){const t=this.r.player,s=Math.min(Math.ceil(e),this.a.health-t.hp);t.hp<=0||s<=0||(t.hp+=s,s>=3&&this.emit("heal",t,{value:s}))}hurt(e,t,s,a=!1){const{r:i,a:n}=this,r=i.player;if(r.hp<=0||r.invuln>0&&!a||i.phase!=="fight")return;const h=R((i.pace.rate-155)/310,0,1),c=this.options.difficulty==="story"?.61:this.options.difficulty==="nightmare"?1.115+.16*R((i.pace.rate-400)/215,0,1):1+.255*h,u=this.options.difficulty==="normal"?1:this.options.difficulty==="nightmare"?1.11+.045*this.hero:.48,l=(a?u:c)*(this.chamber===2&&!this.biome?.88:1),d=R((i.pace.strain-2.5)*.24,0,1.3),f=Math.max(1,Math.round(e*(1-n.armour)*l*(1+d))),m=Math.min(f,Math.floor(r.shield));r.shield-=m;const g=f-m;if(r.invuln=.34,r.hp=Math.max(0,r.hp-g),this.emit(g?"hurt":"guard",r,{value:g||m,tag:s,from:X(t)}),r.hp<=0){if(ge(i.kit,15)&&!i.savedBySun){i.savedBySun=!0,r.hp=Math.ceil(n.health*.42),r.invuln=2.8,this.emit("revive",r);return}r.death=1e-5,i.phase="fallen",this.legacy.deaths++,delete r.evade,i.cause=i.pace.strain>2.65?"pace":i.text.trial!==void 0?"trial":a?"toll":"hit",i.reserve=i.roomHits>=25&&this.legacy.losses[i.stage]++<2?8+this.biome*2:0,this.collect(i.reserve),this.emit("fall"),this.dirty++;return}n.armour&&this.damage(t,f/2,"blood"),this.dirty++}cast(e,t=1){const{r:s}=this,a=s.player,i=le(e),n=ua[this.biome];let r=i?n[e.pattern%n.length]:e.role===1?"bolt":e.role===2?"smash":"slash";e.role===0&&(e.type==="wolf"||e.type==="hound"||e.type==="lynx")&&e.pattern%2===0&&(r="charge");const h=!(e.pattern%2);e.type==="knight"&&(r="cross"),(e.type==="crab"&&h||e.type==="drowned"&&e.elite)&&(r="tide"),e.type==="thorn"&&h&&(r="roots"),e.type==="imp"&&h&&(r="nova"),e.type==="brute"&&h&&(r="charge"),e.type==="ember"&&h&&(r="meteor"),(e.type==="sentinel"&&h||e.type==="oracle"&&!h)&&(r="hail"),e.type==="wisp"&&!h&&(r="roots"),e.type==="acolyte"&&!h&&(r="cross");let c;(e.type==="siren"||e.type==="acolyte")&&h&&(c=s.enemies.filter(b=>b.id!==e.id&&!le(b)&&b.health>0&&b.health<b.max*.84).sort((b,S)=>b.health/b.max-S.health/S.max)[0],c&&(r="mend"));const u=r==="mend"?"poison":!i&&r==="slash"?"blood":Ve[this.biome],l=i?1.98-e.fury*.12:r==="mend"?1.45:e.role===0?.63:e.role===1?1.22:1.15,d=this.options.difficulty,f=4+(this.biome>=3?1:0)+e.fury+(d==="normal"&&s.pace.rate>275&&e.pattern%3===2?1:0),m=i?r==="summon"?d==="story"?Math.ceil(f*.6):f+(d==="nightmare"?1:0):0:r==="mend"?3:e.elite||e.role===2?4:0,g=(b,S,p=0,w=1)=>{const v=l+p;s.threats.push({...X(b),from:X(e),id:++s.sequence,source:e.id,spell:r,tag:u,radius:S,delay:v,total:v,damage:e.power*w,counter:0,need:m,boss:i})},y=X(a);switch(r){case"mend":g(c,37),s.threats[s.threats.length-1].ally=c.id;break;case"nova":g(e,i?157:60);break;case"charge":g(y,i?72:47);break;case"bolt":g(y,46);break;case"smash":g(y,i?104:61);break;case"slash":g(y,46);break;case"summon":g(e,0);break;case"tide":{const b=i?2:1,S=e.pattern&2?-1:1;for(let p=-b;p<=b;p++)g(ee(y.x+60*p*S,y.y+p*S*14),i?68:46,(p+b)*.135,.84);break}case"hail":case"meteor":case"roots":case"cross":{const b=r==="cross"?4:i?(r==="roots"?3:5)+e.fury:e.role===1?1:2,S=r==="hail"?45:r==="meteor"?50:56,p=r==="cross"?Math.PI/4:(e.pattern+this.biome)*5%13*Math.PI/13;g(y,S);for(let w=0;w<b;w++){const v=p+w*Math.PI*2/b,H=r==="cross"?76:70+(w*19+e.pattern*13)%43;g(ee(y.x+Math.cos(v)*H,y.y+Math.sin(v)*H),S,w*.09+.12,.62)}break}}e.pattern++,e.wind=l,e.cooldown=i?1.52-e.fury*.22:(e.role===0?2.42:3.04)+(e.id+e.pattern)%4*.21,e.walking=!1,this.emit("cast",e,{id:e.id,spell:r,tag:u,boss:i}),ut(s.threats[s.threats.length-1])&&this.evade(0,t)}resolve(e){const{r:t}=this,s=t.enemies.find(i=>i.id===e.source);if(!s||s.health<=0)return;const a=t.player;if(e.spell==="mend"){const i=t.enemies.find(n=>n.id===e.ally&&n.health>0);if(!i)return;i.health=Math.min(i.max,i.health+Math.round(i.max*.33)),Object.assign(e,X(i))}else if(e.spell==="summon"){const i=Math.min(this.escortCap-t.enemies.filter(n=>n.health>0).length,2+s.fury);for(let n=0;n<i;n++)this.reinforce(n);i>0&&(t.enrage=Math.max(t.enrage,this.biome===0?8:4))}else{const i=de(e,a)<=e.radius+3;a.evade&&ut(e)&&(a.evade.resolved=!0,i&&(a.evade.clipped=!0)),i&&this.hurt(e.damage,s,e.tag)}s.attack=.295,this.emit("attack",e,{from:e.from,value:e.radius,spell:e.spell,boss:e.boss,id:s.id,tag:e.tag})}stepFoe(e,t,s){const a=this.r.player;if(e.age+=s,e.health<=0){e.dead+=s;return}if(e.age<.42||(e.stun=Math.max(0,e.stun-s),e.frost=Math.max(0,e.frost-s),e.fire>0&&(e.fire-=s,e.nextBurn-=s,e.nextBurn<=0&&(this.damage(e,this.a.attack*3,"fire"),this.emit("burn",e,{id:e.id,tag:"fire"}),e.nextBurn=.53),!e.health)))return;if(e.attack=Math.max(0,e.attack-s),e.wind=Math.max(0,e.wind-t),e.attack||e.stun||e.wind){e.wind>0&&e.wind<.48&&!e.stun&&this.r.threats.some(c=>c.source===e.id&&c.spell==="charge")?Gt(e,a,s,this.map,this.r.enemies,this.r.threats.find(c=>c.source===e.id&&c.spell==="charge")):Re(e);return}e.frost>0&&(t*=.55),e.cooldown=Math.max(0,e.cooldown-t);const i=fe(e,a);Math.abs(a.x-e.x)>8&&(e.face=a.x>e.x?1:-1);const n=e.type==="wolf"||e.type==="hound"||e.type==="lynx",r=e.type==="thorn"||e.type==="brute"||e.type==="sentinel"||e.type==="crab",h=le(e)?205:e.role===1?180:(n||r)&&!(e.pattern%2)?117:xe(e)+10;if(!e.cooldown&&i<=h){Re(e),this.cast(e,t/s);return}Gt(e,a,t,this.map,this.r.enemies)}evade(e,t){const{r:s,map:a}=this,i=s.player;if(!s.threats.length&&!i.evade)return!1;const n=s.threats.filter(ut),r=s.pace.strain>2.65&&s.stats.time-s.pace.last>Math.max(.75,88/this.goalCpm);if(!n.length||s.movingOn)return i.evade&&(i.evade.moved&&i.evade.resolved&&!i.evade.clipped&&!n.length&&(s.stats.dodges++,this.emit("dodge",i,{tag:"ice"})),delete i.evade,i.riposte=.35),!1;const h=n[n.length-1];if(!i.evade&&!n.some(u=>u.boss||de(u,i)<u.radius+12))return!1;if(r)return Re(i),i.swing=0,!0;const c=i.evade;return(!c||c.id!==h.id||(c.check-=e)<=0&&!i.walking&&n.some(u=>de(i,u)<u.radius+8))&&(i.evade=js(i,a,s.enemies,n,Math.max(.15,t)),!c&&fe(i,i.evade)>9&&this.emit("dash",i.evade,{from:X(i),tag:"ice"})),i.evade?(i.queued=i.swing&&i.heavy?2:i.queued,i.riposte=i.swing=0,fe(i,i.evade)>11?this.turn(i.evade):this.target&&this.turn(this.target),e&&(Ps(i,i.evade,e,a,s.enemies),fe(i,i.evade.start)>9&&(i.evade.moved=!0)),!0):!1}stepHero(e,t){const{r:s,map:a}=this,i=s.player;if(i.invuln=Math.max(0,i.invuln-e),i.swing=Math.max(0,i.swing-e),this.evade(e,t))return;let n=this.target;const r=this.nearest(i);(!n||!i.swing&&r&&fe(r,i)+34<fe(n,i))&&(n=r),s.target=n?.id??-1;const h=s.movingOn?a.nodes[s.pack+1]:void 0;if(i.riposte&&n&&fe(i,n)>xe(n)+16){i.riposte=Math.max(0,i.riposte-e),this.turn(n),Nt(i,n,h,e,a,s.enemies);return}i.riposte=0,i.swing||(i.queued&&n?this.swing(n,i.queued===2):(i.queued=0,(h||n)&&this.turn(h??n))),Nt(i,n,h,e,a,s.enemies)}update(e){if(e<=0||!Number.isFinite(e))return;let t=Math.min(e,.25);for(;t>1e-5;){const s=Math.min(t,.016666666666666666);this.tick(s),t-=s}}tick(e){const{r:t,map:s}=this;if(t.phase==="fallen"){t.player.death=Math.min(3,t.player.death+e);return}if(t.phase==="clear"){t.clearTime+=e,this.landStrikes(e),t.clearTime>=.17&&t.clearTime-e<.17&&(this.seal(),this.emit("clear",t.player,{boss:s.room===2}));for(const f of t.enemies)f.dead&&(f.dead+=e);t.player.swing=Math.max(0,t.player.swing-e);const l=this.book.line(t.text).tokens.length,d=R(2.46+l*.117+(this.finale?.7:0),2.88,5.25);t.clearTime>=(this.options.reduced?2.25:d)&&this.settle();return}if(t.phase!=="fight")return;if(t.stats.time+=e,t.roomTime+=e,this.coda){for(const l of t.enemies)l.dead&&(l.dead+=e);t.enemies=t.enemies.filter(l=>le(l)||l.dead<1.08),t.player.swing=Math.max(0,t.player.swing-e),t.pace.strain=0;return}t.freeze=Math.max(0,t.freeze-e);const a=this.options.difficulty;t.pace.strain=Math.min(8,t.pace.strain+e);const i=this.rush,n=s.room===2?1:i?1.14:t.text.line===0?.9:1,r=t.breather>0?.45:1;t.breather=Math.max(0,t.breather-e);const h=this.book.attackTempo*ta(t.pace,a,this.biome)*Ue[t.stage].speed*n,c=e*Math.min(h,3.3)*this.a.time*r;if(this.stepHero(e,c/e),t.echo&&(t.echo=Math.max(0,t.echo-e))===0&&this.ringBell(!0),this.landStrikes(e),t.resolveTime&&(t.resolveTime=Math.max(0,t.resolveTime-e))===0&&this.tollActive){const l=this.boss??this.target??t.enemies.at(-1),d=t.text.trial,f=Math.max(0,this.tollGoal-t.ringing),m=this.chamber===2?.93+.115*Math.min(3,f):Math.min(1,f*.59),g=d===void 0?Math.round(Ue[t.stage].toll*m):8+Math.min(50,d*6);if(g&&l?(this.emit("toll",t.player,{from:X(l),value:g,tag:"blood",perfect:!f&&d===void 0}),this.hurt(g,l,"blood",!0)):g||(this.emit("parry",t.player,{tag:"ice"}),t.stats.parries++),!t.player.hp)return;t.breather=d===void 0?1.4:0}t.turnIn&&(t.turnIn=Math.max(0,t.turnIn-e))===0&&(this.seal(),t.breather=1.5,s.room===1?t.movingOn=!0:(this.wave(t.text.scene),t.nextWave=5.5));for(const l of t.enemies)this.stepFoe(l,c,e);t.enemies=t.enemies.filter(l=>le(l)||!l.dead||l.dead<1.08);for(const l of t.threats){if(l.ally){const d=t.enemies.find(f=>f.id===l.ally&&f.health>0);d&&Object.assign(l,X(d))}l.delay-=c,l.delay<=0&&this.resolve(l)}if(t.threats=t.threats.filter(l=>l.delay>0),t.player.hp<=0)return;const u=t.enemies.filter(l=>l.health>0);s.room!==2&&!t.turnIn&&this.maintainWave(c,e,u.length),s.room===2&&this.boss?.health&&(t.enrage-=c,t.enrage<=0&&(u.length<Math.min(6,this.escortCap)&&this.reinforce(t.sequence%2),t.enrage=Math.max(4.5,(this.biome?9.5:11.8)-this.boss.fury-this.biome*.55)))}landStrikes(e){const t=this.r;if(!(!t.strikes.length||t.phase==="fight"&&(t.player.evade||t.player.riposte))){for(const s of t.strikes)if(s.delay-=e,s.delay<=0&&this.strike(s),this.coda){t.strikes=[];return}t.strikes=t.strikes.filter(s=>s.delay>0)}}seal(){const{r:e}=this;if(this.chamber!==2){for(const t of e.enemies)t.health&&this.damage(t,t.health,"gold",!1,!0);e.threats=[],e.target=-1,this.emit("burst",e.player,{tag:"gold"}),e.phase==="fight"&&(this.heal(3+this.a.recovery*2),this.emit("guard",e.player,{tag:"gold"})),this.dirty++}}maintainWave(e,t,s){const{map:a,r:i}=this;if(i.movingOn){i.pack+1<a.nodes.length&&fe(a.nodes[i.pack+1],i.player)<137?(this.wave(i.pack+1),i.nextWave=4.8,i.movingOn=!1):i.stats.time-i.lastKey<1.6&&(i.player.shield=Math.min(this.a.shield,i.player.shield+t*2));return}i.nextWave-=e;const n=this.rush,r=a.packs[i.pack]+(n?2:1);if(s>=r||s&&i.nextWave>0||this.book.fraction(i.text)>.93&&s)return;const h=Math.min(r-s,s?2:Math.max(2,Math.ceil(r*.62)));for(let c=0;c<h;c++){const u=Math.PI*2*((c+.12*(i.sequence%5))/h),l=a.nodes[i.pack]??a.nodes[0],d=ee(l.x+Math.cos(u)*(a.room?122:204),l.y+Math.sin(u)*139),f=[0,1,0,2,0,1,0,2,1][(i.spawned+this.biome)%9];this.spawn(f,d,c===0&&(i.pack>0||i.stage>1)&&(i.spawned+2*i.pack)%6===1)}i.nextWave=(6.3-.25*this.biome)*(n?.78:1)}settle(){const{r:e,legacy:t}=this;if(this.chamber===2&&(t.opened=Math.max(t.opened,this.biome+1)),t.cleared=Math.max(t.cleared,e.stage+1),e.stage===17)e.phase="victory",t.wins++,this.emit("win");else if(this.chamber===1)this.enter(e.stage+1);else{e.phase="loot",e.offers=Xs(e.stage);for(const s of e.offers)vt(t,s);this.emit("loot")}this.dirty++}lootValue(e){const{r:t}=this,s=t.offers[e];return t.offers.reduce((i,n)=>i+(n===s?0:Dt(n)),0)+(s?Dt(t.kit[Ze(s)]):0)}choose(e){const{r:t}=this;if(t.phase!=="loot"||!Number.isInteger(e)||e<0||e>2)return;const s=t.offers[e],a=this.lootValue(e);if(this.collect(a),s){const i=this.a.health;t.kit[Ze(s)]=s,t.player.hp=R(t.player.hp+Math.max(0,this.a.health-i),1,this.a.health),t.player.shield=Math.min(t.player.shield,this.a.shield),this.emit("equip",t.player,{value:a})}else this.heal(24),this.emit("salvage",t.player,{value:a});this.enter(t.stage+1)}upgrade(e){const{legacy:t}=this;if(!Number.isInteger(e)||e<0||e>=4)return!1;const s=t.upgrades[e];return s==null||qe(s)>t.ash?!1:(t.ash-=qe(s),t.upgrades[e]++,this.r.recast?this.applyRecast():e===0?this.heal(22):e===2&&(this.r.player.shield=Math.min(this.a.shield,this.r.player.shield+6)),this.emit("upgrade"),this.dirty++,!0)}refund(){if(!this.canRefund)return!1;const{legacy:e,r:t,a:s}=this;return t.recast??={wounds:s.health-t.player.hp,spent:s.shield-t.player.shield},e.ash+=Yt(e.upgrades),e.upgrades=[0,0,0,0],this.applyRecast(),this.emit("salvage"),this.dirty++,!0}applyRecast(){const{r:e,a:t}=this;e.recast&&(e.player.hp>0&&(e.player.hp=Math.max(1,t.health-e.recast.wounds)),e.player.shield=Math.max(0,t.shield-e.recast.spent))}}const lt="vesperfall.campaign.1",q=o=>Number.isSafeInteger(o)&&Number(o)>=0,pa=new Set(["ready","fight","clear","loot","fallen","victory"]),ma=new Set([...Qe,...cs.flat()]),ga=new Set(["slash","smash","bolt","charge","nova","hail","cross","tide","roots","summon","meteor","mend"]),va=new Set(["steel","fire","ice","storm","blood","gold","poison","water"]),U=(o,e)=>q(o)&&Number(o)<=e,ae=(...o)=>o.every(e=>Number.isFinite(e)&&Math.abs(Number(e))<1e12),Ee=(...o)=>o.every(e=>typeof e=="boolean"),Xt=o=>o&&[o.chars,o.errors,o.words,o.perfect,o.streak,o.best,o.kills,o.runes,o.bosses,o.parries,o.dodges].every(q)&&ae(o.time)&&o.time>=0&&o.perfect<=o.words&&o.streak<=o.best,Se=o=>o&&ae(o.x,o.y),Lt=o=>o&&U(o.id,15)&&U(o.tier,4)&&U(o.rank,6)&&(o.mark===void 0||o.tier>=3&&U(o.mark,5));function ya(o){if(o.cause!==void 0&&(o.phase!=="fallen"||!["pace","toll","trial","hit"].includes(o.cause))||o.recast!==void 0&&(o.phase==="fight"||o.phase==="clear"||!q(o.recast.wounds)||!ae(o.recast.spent)||o.recast.spent<0))return!1;const{player:e,stats:t,text:s}=o;for(const i of[e,...o.enemies])if(!ae(i.vx??0,i.vy??0,i.stride??0)||Math.abs(i.vx??0)>500||Math.abs(i.vy??0)>500||(i.stride??0)<0||(i.stride??0)>1)return!1;if(!U(e.queued??0,2)||!Ee(e.away??!1)||!ae(o.turnIn??0,e.riposte??0)||!Ee(o.between,o.savedBySun,o.movingOn,e.walking,e.heavy,s.fumbled)||e.evade&&(!Se(e.evade)||!Se(e.evade.start)||!q(e.evade.id)||!ae(e.evade.check)||!Ee(e.evade.moved,e.evade.resolved,e.evade.clipped))||!U(o.cadence,6)||!U(o.ringing,6)||!ae(o.focus,o.breather,o.resolveTime,o.reserve)||o.focus<0||o.focus>=1||!q(o.level)||!o.level||!U(o.pack,5)||!q(o.sequence)||!q(o.xp)||!ae(o.target,o.roomTime,o.nextWave,o.enrage,o.freeze,o.wordStart,o.lastKey,o.clearTime,o.bestCpm,o.echo??0)||![o.roomHits,o.roomErrors,o.spawned].every(q)||!U(o.charge,5)||o.level>1e5||o.xp>1e7||o.vow&&(!["chain","precise","swift"].includes(o.vow.kind)||!U(o.vow.goal,16)||!U(o.vow.count,o.vow.goal))||!Se(e)||e.from&&!Se(e.from)||!ae(e.hp,e.shield,e.swing,e.invuln,e.dash,e.death)||e.hp<0||e.hp===0!=(o.phase==="fallen")||Math.abs(e.face)!==1||!Xt(t)||o.camp&&(!U(o.camp.scene,s.scene)||!ae(o.camp.boss??0)||(o.camp.boss??0)>1||(o.camp.boss??0)<0||!q(o.camp.pattern??0)||!Xt(o.camp.stats)||!U(o.camp.level,o.level)||!o.camp.level||!U(o.camp.xp,1e7)||o.camp.stats.time>t.time))return!1;const a=o.pace;return!a||!ae(a.rate,a.elapsed,a.last,a.strain)||a.rate<0||a.rate>825||a.strain<0||a.strain>8||a.elapsed<0||a.elapsed>24||!U(a.letters,11)||!q(a.groups)||o.kit.length!==4||!o.kit[0]||!o.kit.every((i,n)=>i===null||Lt(i)&&i.id>>2===n)||o.offers.length!==(o.phase==="loot"?2:0)||!o.offers.every(Lt)||!U(s.scene,5)||!q(s.trial??0)||!q(s.line)||!q(s.word)||s.previous.length>4||!s.previous.every(i=>typeof i=="string"&&i.length<=72&&!/[<>&\u0000-\u001f]/.test(i))||o.enemies.length>128||o.threats.length>512||o.strikes.length>1024||o.recent.length>201||!o.recent.every(i=>ae(i))||!o.enemies.every(i=>Se(i)&&q(i.id)&&ma.has(i.type)&&U(i.role,3)&&ae(i.health,i.max,i.speed,i.power,i.cooldown,i.face,i.attack,i.stun,i.frost,i.fire,i.nextBurn,i.dead,i.age,i.wind)&&i.health>=0&&i.health<=i.max&&i.max>0&&U(i.fury,2)&&q(i.pattern)&&Ee(i.walking,i.elite)&&Math.abs(i.face)===1)||!o.threats.every(i=>Se(i)&&Se(i.from)&&ga.has(i.spell)&&va.has(i.tag)&&ae(i.radius,i.delay,i.total,i.damage)&&i.total>0&&q(i.id)&&Ee(i.boss)&&U(i.need,16)&&q(i.counter)&&q(i.source))?!1:o.strikes.every(i=>Se(i.origin)&&ae(i.delay,i.target)&&U(i.length,48)&&Ee(i.heavy,i.perfect,i.fast,i.ring,i.harmony??!1)&&[void 0,"cry","thought","plain","voice"].includes(i.accent))}function ba(o){if(!o)return;const e=JSON.parse(o);if(e.version!==3)return;const{legacy:t,options:s,run:a}=e;if(!t||!s||!a||!q(a.stage)||a.stage>17||!pa.has(a.phase)||![a.enemies,a.threats,a.strikes,a.recent,a.text?.previous,a.kit,a.offers].every(Array.isArray)||!ya(a))return;const i=ks();i.lang=s.lang==="en"?"en":"ru",i.difficulty=["normal","story","nightmare"].includes(s.difficulty)?s.difficulty:"normal",i.effects=R(Number(s.effects)||0,0,1),i.music=R(Number(s.music)||0,0,1),i.scale=R(Number(s.scale)||1,.8,1.35);for(const c of["muted","reduced","numbers","strict"])typeof s[c]=="boolean"&&(i[c]=s[c]);const n={...fs(),...t};if(!Array.isArray(n.upgrades)||n.upgrades.length!==4||!n.upgrades.every(c=>q(c)&&c<=5)||![n.ash,n.killed,n.words,n.best,n.wins,n.deaths,n.topSpeed,n.vows].every(q)||!Array.isArray(t.catalogue)||t.catalogue.length!==16||!t.catalogue.every((c,u)=>c===null||Lt(c)&&c.id===u)||!U(t.opened,6)||!U(t.cleared,18)||t.cleared<a.stage||t.opened!==Math.floor(t.cleared/3)||!U(t.hymn+1,t.opened)||![t.bounty,t.folio,t.losses].every(c=>Array.isArray(c)&&c.length===18&&c.every(q))||!Array.isArray(t.vowsWon)||t.vowsWon.length!==6||!Ee(...t.vowsWon)||!t.folio.every((c,u)=>c<=rt(i.lang,u).flat().length&&t.bounty[u]<=rt(i.lang,u).length))return;const r=new xs(i,n,a);if(a.pack>=r.map.packs.length||!r.map.packs.length||a.player.hp>r.a.health||a.movingOn&&!(r.chamber===1&&r.map.nodes[a.pack+1])||a.phase==="victory"&&a.stage!==17||a.phase==="loot"&&(r.chamber===1||a.stage===17))return;const h=a.text;if(!(h.scene>=r.book.pages||!r.book.part(h.scene)[h.line]||h.trial!==void 0&&(r.chamber!==2||h.scene!==r.book.pages-1||h.line!==0))&&!(r.chamber===2&&!r.boss&&["ready","fight"].includes(a.phase))&&!(r.livingBoss&&h.scene===r.book.pages-1&&h.trial===void 0)&&!(r.chamber!==2&&a.enemies.some(c=>c.role===3))){if(h.translation){const{lang:c,word:u,char:l}=h.translation;if(!["ru","en"].includes(c)||c===i.lang||!q(u)||!q(l))return;const d=new bs(c,a.stage).line(h).tokens[u];if(!d||l>d.keys.length||l===d.keys.length&&!r.plate)return}if(!(typeof r.current!="string"||!q(h.char)||h.char>r.current.length||h.char===r.current.length&&!["clear","victory","loot"].includes(a.phase)))return r}}const Ss=524288;function Ts(o){if(!(!o||o.length>Ss))try{return ba(o)}catch{return}}function Is(o){const e={version:3,options:o.options,legacy:o.legacy,run:o.r};return JSON.stringify(e)}function wa(o){for(const e of[lt,lt+".last"])try{const t=Ts((o??localStorage).getItem(e)??"");if(t)return t}catch{}return new xs}function ka(o,e=!1,t){try{const s=t??localStorage,a=Is(o);return s.setItem(lt,a),e&&s.setItem(lt+".last",a),!0}catch{return!1}}function Qt(o,e=!1){const t="./audio/"+o+".mp3",s=new Audio;s.preload="auto",s.loop=e;const a=ye(t);return a.startsWith("blob:")&&location.protocol==="file:"&&s.addEventListener("error",()=>{if(s.src!==a)return;const i=!s.paused;s.src="./public/"+t.slice(2),i&&s.play().catch(()=>{})},{once:!0}),s.src=a,s}class Ma{score;field;clips=[];gain=1;paused=!1;loop(e,t,s){e?.name!==t&&(e?.player.pause(),e={name:t,player:Qt(t,!0)});const a=e.player;return a.volume=Math.max(0,Math.min(1,s)),this.paused||!s?a.pause():a.paused&&a.play().catch(()=>{}),e}sync(e,t,s,a,i,n){if(this.gain=i,this.paused=n,this.score=this.loop(this.score,e,s),this.field=this.loop(this.field,t,a),n||!i){for(const r of this.clips)r.pause();this.clips=[]}}play(e,t,s){if(this.paused||!this.gain||t<=0)return;this.clips=this.clips.filter(n=>!n.ended&&!n.error),this.clips.length>=8&&this.clips.shift().pause();const a=e==="step"?s===1?"stepLeaf":s===4?"stepSnow":"step":e==="boss"?"boss-"+s:e,i=Qt("sfx-"+a);this.clips.push(i),i.volume=Math.max(0,Math.min(1,t*this.gain)),i.play().catch(()=>{})}}const bt=["abbey","forest","crypt","forge","frost","moon"],Zt=["rain","grove","water","lava","wind","nave"],es=[.47,.16,.43,.22,.21,.22],xa=[0,8,24,48,32,64],wt={key:[.13,24,0],miss:[.31,90,2],step:[.102,120,0],slash:[.27,65,1],hit:[.42,48,1],crit:[.57,110,3],heavy:[.74,144,3],dash:[.33,125,1],block:[.31,145,2],hurt:[.51,125,3],kill:[.26,107,1],fire:[.38,165,2],ice:[.31,170,2],lightning:[.32,132,2],magic:[.37,163,2],heal:[.24,480,2],combo:[.175,440,2],loot:[.19,186,2],equip:[.32,84,2],salvage:[.29,100,2],level:[.25,490,3],boss:[.4,1200,4],clear:[.25,750,4],death:[.61,1400,4],victory:[.54,1400,4],fury:[.35,1080,3],bell:[.32,490,3],warn:[.19,550,2],spawn:[.14,1770,0],ward:[.23,330,2],roots:[.35,380,2],tide:[.37,360,2],bones:[.27,105,1],draw:[.23,630,2],penny:[.64,290,3],curtain:[.42,900,4],debt:[.36,710,4],select:[.16,50,1],open:[.22,75,1],close:[.22,75,1]};function Ye(o,e=1,t=0){return Math.max(t,Math.min(Number.isFinite(o)?o:0,e))}async function kt(o,e){const t=await fetch(ye("./audio/"+o),{signal:e});if(!t.ok)throw new Error("Missing audio file "+o);return t}function we(o,e,t){const s=o.context.currentTime,a=o.gain;if(typeof a.cancelAndHoldAtTime=="function")a.cancelAndHoldAtTime(s);else{const i=a.value;a.cancelScheduledValues(s),a.setValueAtTime(i,s)}a.linearRampToValueAtTime(e,s+t)}class Sa{html;ctx;master;score;duck;fx;field;biome=0;boss=!1;coda=0;muted=!1;paused=!1;musicLevel=.56;fxLevel=.78;musicBed={};fieldBed={};last=new Map;variation=new Map;voices=new Set;waiting=[];bank;effects;loading;decoding=!1;pauseTimer;lastWave=new Map;retryBankAt=0;preload(){this.loading||this.effects||typeof window>"u"||!window.AudioContext||performance.now()<this.retryBankAt||(this.loading=Promise.all([kt("cues.json").then(e=>e.json()),kt("cues.flac").then(e=>e.arrayBuffer())]).catch(()=>(this.loading=void 0,this.retryBankAt=performance.now()+1e4,null)))}unlock(){if(!(typeof window>"u")){if(this.html){this.syncMedia();return}if(this.ctx)this.ctx.state!=="running"&&!this.silent&&this.ctx.resume().catch(()=>{});else{try{this.ctx=new AudioContext({latencyHint:"interactive"})}catch{typeof Audio<"u"&&(this.html=new Ma,document.addEventListener("visibilitychange",this.gate),this.syncMedia());return}const e=this.ctx,t=(a,i=1)=>{const n=e.createGain();return n.gain.value=i,n.connect(a),n},s=e.createDynamicsCompressor();s.threshold.value=-5,s.knee.value=4,s.ratio.value=10,s.attack.value=.002,s.release.value=.15,s.connect(e.destination),this.master=t(s,0),this.score=t(this.master,this.scoreGain),this.duck=t(this.score),this.fx=t(this.master,this.fxLevel),this.field=t(this.fx,this.ambientGain),document.addEventListener("visibilitychange",this.gate),this.gate()}this.silent||this.load()}}get scoreGain(){return this.musicLevel*[.76,.26,.018][this.coda]}get ambientGain(){return[1,.75,.22][this.coda]}scene(e,t=!1,s=0){const a=Math.floor(Ye(e,bt.length-1));this.biome===a&&this.boss===t&&this.coda===s||(this.biome=a,this.boss=t,this.coda=s,this.ctx&&(we(this.score,this.scoreGain,s===2?.62:1.04),we(this.field,this.ambientGain,.93)),this.html?this.syncMedia():this.load())}volume(e,t){this.musicLevel=Ye(e),this.fxLevel=Ye(t),this.html&&this.syncMedia(),this.ctx&&(we(this.score,this.scoreGain,.06),we(this.fx,this.fxLevel,.06))}mute(e){e!==this.muted&&(this.muted=e,this.gate())}pause(e){e!==this.paused&&(this.paused=e,this.gate())}get silent(){return this.muted||this.paused||document.hidden}syncMedia(){const e=this.biome;this.html?.sync(this.boss?"boss":bt[e],Zt[e],this.scoreGain,es[e]*this.fxLevel*this.ambientGain,this.fxLevel,this.silent)}gate=()=>{this.html&&this.syncMedia();const e=this.ctx;if(e){if(window.clearTimeout(this.pauseTimer),!this.silent){e.state!=="running"&&e.resume().catch(()=>{}),this.load(),we(this.master,1.18,.1);return}this.waiting.length=0,this.last.clear(),we(this.master,0,.065);for(const t of this.voices)t.source.stop(e.currentTime+.075);this.pauseTimer=window.setTimeout(()=>{this.silent&&e.state==="running"&&e.suspend().catch(()=>{})},100)}};load(){if(!this.ctx||this.silent)return;!this.effects&&!this.decoding&&performance.now()>=this.retryBankAt&&this.loadEffects(this.ctx);const e=this.biome;this.playTrack(this.musicBed,this.boss?"boss":bt[e],this.duck,1,this.boss?xa[e]:0),this.playTrack(this.fieldBed,Zt[e],this.field,es[e])}async loadEffects(e){this.decoding=!0;try{this.preload();const t=await this.loading;if(!t)return;this.bank=t[0],this.effects=await e.decodeAudioData(t[1]);const s=performance.now();for(const{cue:a,pan:i,gain:n,time:r}of this.waiting)s-r<(wt[a][2]>2?750:135)&&this.play(a,i,n)}catch{this.retryBankAt=performance.now()+3e4}finally{this.waiting.length=0,this.decoding=!1,this.loading=void 0}}playTrack(e,t,s,a,i=0){if(e.target===t&&(!e.retryAt||performance.now()<e.retryAt)||(e.retryAt=void 0,e.pending?.abort(),e.target=t,e.current?.name===t))return;const n=this.ctx,r=new AbortController;e.pending=r;const{signal:h}=r;kt(t+".mp3",h).then(c=>c.arrayBuffer()).then(async c=>{if(h.aborted)return;const u=await n.decodeAudioData(c);if(h.aborted)return;const l=n.createBufferSource(),d=n.createGain();l.buffer=u,l.loop=!0,l.connect(d).connect(s),l.onended=()=>{l.disconnect(),d.disconnect()};const f=e.current?.94:.38;d.gain.setValueAtTime(0,n.currentTime),d.gain.linearRampToValueAtTime(a,n.currentTime+f),l.start(0,i),e.current&&(we(e.current.gain,0,f),e.current.source.stop(n.currentTime+f+.025)),e.current={source:l,gain:d,name:t},e.pending=void 0}).catch(()=>{h.aborted||(e.retryAt=performance.now()+1e4)})}event(e,t=0){const s=(a,i=1)=>this.play(a,t,i);switch(e.kind){case"enter":this.lastWave.clear(),this.variation.clear();return;case"toll":return s("debt");case"voice":return s("penny");case"cry":return s("heavy",.47);case"thought":return s("penny",.33);case"checkpoint":return s("equip",.47);case"coda":return s("debt",1.22);case"start":return s(e.boss?"boss":"draw");case"key":case"miss":return s(e.kind,this.coda===2?.24:this.coda?.55:1);case"equip":case"salvage":case"loot":return s(e.kind,this.coda?.54:1);case"bell":{const a=e.tag==="poison"?"roots":e.tag==="water"?"tide":e.tag==="fire"||e.tag==="ice"?e.tag:e.tag==="blood"?"magic":null;return a&&!e.heavy&&s(a,.45),s("bell",e.heavy?.59:1)}case"level":case"hurt":return s(e.kind);case"word":e.perfect&&(e.fast&&e.long||e.value&&e.value%5===0)&&s("combo",.85);return;case"spawn":return s("spawn");case"dash":return s("dash",e.heavy?.85:.49);case"swing":return s("slash",e.heavy?1:.53);case"strike":if(e.heavy){const a=e.tag==="storm"?"lightning":e.tag==="ice"||e.tag==="fire"?e.tag:"heavy";s(a,(e.fast?.96:.81)+(e.long?.16:0))}return;case"crit":return s("crit",e.heavy?.77:.86);case"hit":(e.tag==="steel"||e.heavy&&e.tag!=="gold")&&s("hit",e.heavy?.47:.74);return;case"kill":return!e.boss&&e.tag==="gold"?void 0:s(!this.biome&&e.value===0?"bones":"kill",e.boss?1.32:e.heavy?1:.78);case"guard":return s("ward",.79);case"parry":return s("block",e.boss?1.24:.96);case"anger":return s("fury");case"cast":(e.boss||e.spell==="smash")&&s("warn",e.boss?.91:.48);return;case"attack":{const a=performance.now();if(e.id!==void 0){if(a-(this.lastWave.get(e.id)??-1/0)<810)return;this.lastWave.set(e.id,a)}const i=e.boss?.93:.45;switch(e.spell){case"slash":return s("slash",.42);case"charge":return s("dash",i);case"smash":return s("heavy",i);case"roots":return s("roots",i);case"tide":return s("tide",i);case"summon":return s("magic",i);case"mend":return s("heal",i);case"hail":return s("ice",i);case"meteor":return s("fire",i);case"cross":return s("lightning",i);default:{const n=e.tag==="water"?"tide":e.tag==="poison"?"roots":e.tag==="fire"||e.tag==="ice"?e.tag:"magic";return s(n,i)}}}case"lightning":return s("lightning",.72);case"heal":return s("heal",.77);case"clear":return e.boss?s("penny",.79):s("clear",.66);case"vow":return s("loot",.85);case"upgrade":case"revive":return s("level");case"fall":return s("death");case"win":return s("debt",.73);case"wake":case"burst":return s("magic",.83);case"burn":return}}play(e,t=0,s=1){if(this.html){if(this.silent)return;const y=performance.now()/1e3,[b,S]=wt[e];if(y-(this.last.get(e)??-1/0)<S/1e3)return;this.last.set(e,y),this.html.play(e,s*b,this.biome);return}const a=this.ctx;if(!a||this.silent||!this.fxLevel||s<=0)return;if(!this.effects||!this.bank){this.waiting.length<8&&this.waiting.push({cue:e,pan:t,gain:s,time:performance.now()});return}const i=a.currentTime,[n,r,h]=wt[e];if(i-(this.last.get(e)??-1/0)<r/1e3)return;const c=e==="step"&&this.biome===1?"stepLeaf":e==="step"&&this.biome===4?"stepSnow":e,u=this.bank.takes[c];if(!u?.length)return;if(this.voices.size>=15){let y;for(const b of this.voices)(!y||b.priority<y.priority)&&(y=b);if(!y||y.priority>=h)return;we(y.gain,0,.016),y.source.stop(i+.02),this.voices.delete(y)}this.last.set(e,i);const l=this.variation.get(c)??-1,d=(c==="boss"?this.biome:l+1)%u.length;this.variation.set(c,d);const[f,m]=u[d],g={source:a.createBufferSource(),gain:a.createGain(),pan:a.createStereoPanner(),priority:h};if(g.source.buffer=this.effects,g.gain.gain.value=n*Ye(s,2),g.pan.pan.value=Ye(t,1,-1)*.78,g.source.connect(g.gain).connect(g.pan).connect(this.fx),this.voices.add(g),g.source.onended=()=>{this.voices.delete(g),g.source.disconnect(),g.pan.disconnect(),g.gain.disconnect()},h===4){const y=e==="death"||e==="victory";we(this.duck,y?.14:.55,.085),this.duck.gain.setTargetAtTime(1,i+(y?3.1:1.18),.52)}g.source.start(i,f/this.bank.rate,m/this.bank.rate)}}const J=new Sa,Ta="./actors/actors.png",Ce=128,ts=16,Ia=[["skeleton","cultist","guard","abbot"],["wolf","wisp","thorn","stag"],["drowned","siren","crab","leviathan"],["imp","ember","brute","smith"],["lynx","oracle","sentinel","queen"],["hound","acolyte","knight","seraph"]],$a=[[44,46,55,88],[36,34,58,88],[45,50,39,81],[36,37,59,87],[35,51,57,91],[39,49,56,88]],Te=(o,e)=>Array.from({length:e},(t,s)=>o+s);function Ha(){const o={};o.hero={height:53,idle:[0,1,2,3,2,1],run:Te(8,8),attack:Te(16,8),heavy:Te(24,8),hit:[4,4,0],death:[4,5,6,7]};for(const[e,t]of Ia.entries())for(const[s,a]of t.entries()){const i=32+e*36+s*8,n=s===3,r=248+e*20+s*4,h=Te(i+4,4);a==="smith"&&h.push(h.shift()),o[a]={height:$a[e][s],idle:a==="wisp"||a==="ember"||a==="seraph"?Te(i,4):[i],run:Te(i,4),attack:h,heavy:n?Te(i+8,4):h,hit:[r,r,i],death:Te(r,n?8:4)}}return o}const $s=Ha();function Ct(o,e,t,s=!1){const a=$s[o][e],i=Math.floor(Math.max(0,Math.min(1,t||0))*a.length),n=a[Math.min(a.length-1,i)];return o==="hero"&&s?n+368:n}function Aa(o,e,t,s=!1){return o?(o-1)*64+(s?32:0)+Ct("hero",e,t):Ct("hero",e,t,s)}const te=2*Math.PI,k=Math.round;function De(o,e,t=!1){const s=document.createElement("canvas");s.width=Math.ceil(o),s.height=Math.ceil(e);const a=s.getContext("2d",{alpha:!t});return a.imageSmoothingEnabled=!1,a}async function La(){const o={actors:Ta,cast:"./actors/cast.png"};for(let t=0;t<Qe.length;t++){o["voice"+t]="./ui/voice-"+t+".png";for(let s=3*t;s<3*t+3;s++)o["plate"+s]=hs(s)}rs.forEach((t,s)=>o["portrait"+s]="./ui/"+t+".webp");for(const t of[...ls,...Qe,...Rt,"chasms","tiles"])o[t]="./world/"+t+".webp";for(const t of["props","shrines","bridgekit","fx","evocations","scatter","inlays"])o[t]="./world/"+t+".png";const e={};await Promise.all(Object.entries(o).map(async([t,s])=>{const a=new Image;a.src=ye(s),await a.decode(),e[t]=a}));for(const t of["actors","cast"]){const s=e[t],a=De(s.width,s.height);a.drawImage(s,0,0),a.globalCompositeOperation="source-in",a.fillStyle="#fff6db",a.fillRect(0,0,s.width,s.height),e[t+"Mask"]=a.canvas}return e}const Pe={steel:"#ff9c54",gold:"#ffbd57",fire:"#fd511c",ice:"#5de0ff",storm:"#819aff",blood:"#ff3046",poison:"#69ffa1",water:"#23bdfb"},Mt=new Map;function Ca(o){if(Mt.has(o))return Mt.get(o);const e=De(160,160),t=e.createRadialGradient(80,80,0,80,80,80);return t.addColorStop(0,o),t.addColorStop(.15,o+"bc"),t.addColorStop(.36,o+"65"),t.addColorStop(.65,o+"20"),t.addColorStop(1,o+"00"),e.fillStyle=t,e.fillRect(0,0,160,160),Mt.set(o,e.canvas),e.canvas}function W(o,e,t,s,a,i,n,r="lighter"){if(n<=.005||s<=0||a<=0)return;const h=o.globalAlpha,c=o.globalCompositeOperation;o.globalCompositeOperation=r,o.globalAlpha=h*Math.min(n,1),o.drawImage(Ca(i),k(e-s),k(t-a),Math.ceil(s*2),Math.ceil(a*2)),o.globalAlpha=h,o.globalCompositeOperation=c}function Y(o,e,t,s,a,i,n=1){o.strokeStyle=i,o.lineWidth=n,o.beginPath(),o.moveTo(k(e)+.5,k(t)+.5),o.lineTo(k(s)+.5,k(a)+.5),o.stroke()}function K(o,e,t,s,a,i,n=1,r=0,h=te){s<0||a<0||(o.strokeStyle=i,o.lineWidth=n,o.beginPath(),o.ellipse(k(e)+.5,k(t)+.5,s,a,0,r,r+h),o.stroke())}function ct(o,e,t,s,a,i){o.fillStyle=i,o.beginPath(),o.ellipse(k(e),k(t),s,a,0,0,te),o.fill()}function xt(o,e,t,s,a,i,n=1,r=!1){o.save(),o.translate(k(s),k(a)),o.scale(i*n,r?-.43*n:n),o.drawImage(e,t%ts*Ce,Math.floor(t/ts)*Ce,Ce,Ce,-Ce/2,-112,Ce,Ce),o.restore()}function G(o,e,t,s,a,i,n,r,h=0,c=1){o.save(),o.globalCompositeOperation="lighter",o.globalAlpha*=R(r,0,1),o.translate(k(s),k(a)),o.rotate(h),o.scale(1,c),o.drawImage(t>=16?e.evocations:e.fx,t%4*128,(t%16>>2)*128,128,128,-k(i/2),-k(n/2),k(i),k(n)),o.restore()}function Hs(o,e,t,s,a,i,n=!1){o.save(),o.translate(k(s),k(a)),n&&o.scale(-1,1),o.drawImage(t>=32?e.bridgekit:t>=16?e.shrines:e.props,t%4*128,(t%16>>2)*128,128,128,-k(i/2),-k(i),k(i),k(i)),o.restore()}function oe(o,e,t,s,a){const i=k(s);e=k(e),t=k(t),o.fillStyle=a,o.fillRect(e-i,t,i*2+1,1),o.fillRect(e,t-i,1,2*i+1),i>=3&&o.fillRect(e-1,t-1,3,3)}function ne(o,e,t,s,a,i){e=k(e),t=k(t),o.fillStyle=a;for(let n=-s;n<=s;n++){const r=s-Math.abs(n);o.fillRect(e-r,t+n,2*r+1,1)}i&&s>1&&ne(o,e,t,s-1,i)}var Va=Cs();const ke=Vs(Va),Ea=`precision highp float;
uniform sampler2D uMainSampler;
uniform vec2 uResolution;
varying vec2 outTexCoord;

// Snap all light, weather and effects to the same virtual pixel. Avoid
// interpolating adjacent texels when the browser scales to a non-integer DPR.
vec3 scene(vec2 cell) {
    return texture2D(uMainSampler, (cell + .5) / uResolution).rgb;
}
float bayer(vec2 cell) {
    vec2 p = mod(cell, 2.);
    return (p.y < 1. ? (p.x < 1. ? 0. : 2.) : (p.x < 1. ? 3. : 1.));
}
void main() {
    vec2 cell = floor(outTexCoord * uResolution);
    vec3 rgb = scene(cell);
    vec2 uv = (cell+.5) / uResolution;
    vec2 st = uv - .5;

    // Low diffusion, restricted to brilliant pixels. Keep silhouettes sharp.
    vec3 spill = max(vec3(.0),scene(cell+vec2(-2,0))-.72)
               + max(vec3(.0),scene(cell+vec2(2,0))-.72)
               + max(vec3(.0),scene(cell+vec2(0,-2))-.72)
               + max(vec3(.0),scene(cell+vec2(0,2))-.72);
    rgb += .062 * spill;
    float vignette = smoothstep(.05,.49, dot(st,st));
    rgb *= 1. - .43 * vignette;
    float luma = dot(rgb, vec3(.24,.65,.11));
    rgb = mix(vec3(luma),rgb,1.075);
    rgb = (rgb - .16)*1.045 + vec3(.16,.16,.17);
    rgb += vec3(.007,.005,.015)*(1.-luma);

    // Ordered 4x4 dither avoids bands in dark light pools.
    float noise = (bayer(cell)*4. + bayer(floor(cell*.5)) - 7.5) / 16.;
    vec3 steps = vec3(46.,50.,48.);
    rgb = floor(clamp(rgb,0.,1.)*steps + .5 + noise*.62)/steps;
    gl_FragColor = vec4(rgb,1.);
}
`,Ra=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];function Pt(o){const e=new Uint8ClampedArray(4096);for(let t=0;t<16;t++){const s=(Ra[t]-7.5)*.62/16;for(let a=0;a<256;a++)e[(t<<8)+a]=Math.floor(a*o/255+.5+s)*255/o}return e}const za=Pt(46),Oa=Pt(50),Wa=Pt(48);function Pa(o){const{width:e,height:t,data:s}=o;let a=0;for(let i=0;i<t;i++){const n=(i&3)<<10;for(let r=0;r<e;r++){const h=n+((r&3)<<8);s[a]=za[h+s[a]],s[a+1]=Oa[h+s[a+1]],s[a+2]=Wa[h+s[a+2]],a+=4}}return o}class Ba extends ke.Renderer.WebGL.Pipelines.PostFXPipeline{constructor(e){super({game:e,renderTarget:!0,fragShader:Ea})}onPreRender(){this.set2f("uResolution",this.renderer.width,this.renderer.height)}}function St(o){const e=Math.max(.31,o.clientWidth/Math.max(1,o.clientHeight)),t=Math.max(368,Math.min(752,Math.round(406*e/2)*2)),s=Math.max(238,Math.round(t/e/2)*2);return{width:t,height:s}}function Fa(o,e,t,s){class a extends ke.Scene{surface;worldLayer;raster;renderOnce=!0;notify=!0;create(){const{width:n,height:r}=St(o);this.surface=this.textures.createCanvas("stage",n,r),this.surface.setFilter(ke.Textures.FilterMode.NEAREST),this.worldLayer=this.add.image(0,0,"stage").setOrigin(0),this.renderer instanceof ke.Renderer.WebGL.WebGLRenderer?(this.renderer.pipelines.addPostPipeline("Vesper",Ba),this.worldLayer.setPostPipeline("Vesper"),o.dataset.renderer="webgl"):(this.raster=document.createElement("canvas").getContext("2d",{alpha:!1,willReadFrequently:!0}),this.raster.canvas.width=n,this.raster.canvas.height=r,o.dataset.renderer="canvas");const h=()=>{const{width:u,height:l}=St(o);this.scale.width===u&&this.scale.height===l&&this.surface.width===u&&this.surface.height===l||(this.scale.resize(u,l),this.surface.setSize(u,l),this.raster&&(this.raster.canvas.width=u,this.raster.canvas.height=l),this.surface.setFilter(ke.Textures.FilterMode.NEAREST),this.worldLayer.setSizeToFrame(),this.renderOnce=!0)},c=new ResizeObserver(h);c.observe(o),this.events.once("destroy",()=>c.disconnect()),h()}update(n,r){const h=Math.max(.001,Math.min(.15,r*.001)),c=t(h);if(!(!c&&!this.renderOnce)){if(e.draw(this.raster??this.surface.context,c?h:0),this.raster){const{width:u,height:l}=this.raster.canvas,d=this.raster.getImageData(0,0,u,l);this.surface.context.putImageData(Pa(d),0,0)}else this.surface.refresh();this.renderOnce=!1,this.notify&&(this.notify=!1,requestAnimationFrame(s))}}}return new ke.Game({type:ke.AUTO,parent:o,...St(o),banner:!1,backgroundColor:"#090817",input:{keyboard:!1,mouse:!1,touch:!1,gamepad:!1},audio:{noAudio:!0},disableContextMenu:!0,scale:{mode:ke.Scale.NONE,autoCenter:ke.Scale.NO_CENTER,autoRound:!0},fps:{target:60,smoothStep:!1},render:{pixelArt:!0,antialias:!1,antialiasGL:!1,roundPixels:!0,powerPreference:"high-performance"},scene:a})}const Tt={ice:12,fire:13,storm:14,blood:15,water:12,poison:15},ja={dash:.19,hit:.12,crit:.24,strike:.23,lightning:.32,word:.42,parry:.34,hurt:.46,attack:.41,vow:1.04,guard:.37,burst:.86,kill:.9,spawn:.46,bell:.72,burn:.25,anger:.72,revive:.85,level:.72,heal:.67,voice:.83,thought:.69,cry:.43,toll:.79,dodge:.37,checkpoint:.87},P={bell:16,root:17,crest:18,meteor:19,spear:20,blades:21,spirit:22,leaf:23,ray:24,spray:25,pillar:26,spikes:27,dawn:28,briar:29,ice:30,blood:31},Na=[P.dawn,P.briar,P.ice,P.blood,P.ice,P.blood],Ga=[P.bell,P.leaf,P.crest,P.pillar,P.spikes,P.blades],qa={roots:P.root,hail:P.spikes,meteor:P.pillar,tide:P.spray,cross:P.blades,summon:P.spirit,mend:P.leaf,nova:P.ray},pe=o=>1-(1-o)**3;class Da{constructor(e){this.images=e}images;flashes=[];dust=[];marks=[];trauma=0;wound=0;screenLight=0;sinceEnter=0;blink=new Map;serial=0;next=Ae(1);reset(){this.flashes.length=this.dust.length=this.marks.length=0,this.blink.clear(),this.serial=0,this.next=Ae(1),this.trauma=this.wound=this.screenLight=this.sinceEnter=0}sparks(e,t,s,a,i,n){for(let r=0;r<s;r++){if(this.dust.length>420)return;const h=n==null?this.next()*te:n+(this.next()-.5)*1.99,c=(this.next()*.75+.25)*i,u=.12+.28*this.next(),l=this.next()<.22;this.dust.push({x:e,y:t,vx:Math.cos(h)*c,vy:Math.sin(h)*c-16,age:0,life:u,color:r%4===0?"#fff5b8":a,length:this.next()*.062+.009,size:l?2:1,gravity:145})}}event(e,t){const{x:s,kind:a}=e,i=e.y*O,n=ja[a],r=Pe[e.tag||"gold"];n&&(a!=="word"||e.fast||e.long)&&this.flashes.push({...e,age:0,life:n,seed:++this.serial});const h=t.options.reduced,c=u=>{h||(this.trauma=Math.max(this.trauma,u))};switch(a){case"enter":this.reset();break;case"voice":case"thought":this.sparks(s,i-48,11,r,62,-Math.PI/2);break;case"cry":this.sparks(s,i-25,17,r,153,-Math.PI/2);break;case"dodge":this.sparks(s,i-5,8,r,84);break;case"strike":{const u=Math.atan2((e.y-e.from.y)*O,s-e.from.x);this.sparks(s,i-20,e.heavy?19:7,r,e.heavy?249:178,u),e.heavy&&this.sparks(s,i-19,9,r,133),e.heavy&&c(e.long?1.75:1.08);break}case"crit":case"hit":e.id&&this.blink.set(e.id,a==="crit"?.1:.072),a==="crit"&&(c(1.34),this.sparks(s,i-20,14,"#ffd85b",194));break;case"parry":this.sparks(s,i-19,17,"#79d5fa",166),c(1.3);break;case"guard":this.sparks(s,i-22,10,"#7ecaff",111);break;case"hurt":this.blink.set(0,.1),this.wound=Math.max(this.wound,.61),this.sparks(s,i-23,13,"#ed3d3f",115),c(1.85);break;case"kill":this.marks.push({x:s,y:i,seed:this.serial,radius:e.boss?30:14,life:8}),this.sparks(s,i-11,e.boss?46:10,"#e7954c",e.boss?240:103),e.boss&&c(3.8);break;case"attack":e.boss&&c(1.26);break;case"bell":case"revive":this.sparks(s,i-18,e.heavy?24:54,r,264),this.screenLight=h?.02:.14,c(2.58);break;case"vow":this.sparks(s,i-38,43,"#ffcb64",111);break;case"level":this.sparks(s,i-35,40,"#ffda78",131);break;case"anger":this.sparks(s,i-22,34,r,137),c(2.35);break;case"dash":this.sparks(e.from.x,e.from.y*O-4,9,"#ff622a",64);break}}tick(e){this.sinceEnter+=e,this.trauma=Math.max(0,this.trauma-e*13.8),this.wound=Math.max(0,this.wound-e*1.95),this.screenLight=Math.max(0,this.screenLight-e*.72);for(const[t,s]of this.blink)s<=e?this.blink.delete(t):this.blink.set(t,s-e);for(const t of this.flashes)t.age+=e;this.flashes=this.flashes.filter(t=>t.age<t.life);for(const t of this.dust){t.age+=e,t.x+=e*t.vx,t.y+=e*t.vy;const s=Math.exp(-e*2.7);t.vx*=s,t.vy=t.vy*s+t.gravity*e}this.dust=this.dust.filter(t=>t.age<t.life);for(const t of this.marks)t.life-=e;this.marks=this.marks.filter(t=>t.life>0).slice(-32)}danger(e,t,s){const a=R(1-t.delay/t.total,0,1),i=t.x,n=t.y*O,r=t.radius||60,h=t.spell==="mend"?"#95ff9c":t.boss&&t.tag!=="gold"?Pe[t.tag]:"#ff452b",c=.5+.5*Math.sin(s*(11+a*12));if(e.save(),t.boss||t.spell==="mend"){const u=t.tag==="ice"||t.tag==="water"?P.ice:t.tag==="poison"?P.briar:t.tag==="gold"?P.dawn:P.blood,l=r*2.1;G(e,this.images,u,i,n,l,l*.88,.16+a*.33)}if(t.spell==="bolt"||t.spell==="charge"||t.spell==="mend"){const u=t.from.x,l=t.from.y*O-22;if(t.spell==="bolt"||t.spell==="mend"){const d=ie(u,i,a),f=ie(l,n-8,a)-Math.sin(a*Math.PI)*21;W(e,d,f,16,16,h,.98),Y(e,d,f,ie(u,i,a-.079),ie(l,n-8,a-.079)-Math.sin((a-.079)*Math.PI)*21,h,2),oe(e,d,f,3,"#fff9c9"),t.spell==="mend"&&G(e,this.images,P.leaf,d,f,24,24,.87,a*te)}else e.globalAlpha=.3+a*.45,Y(e,u,l+21,i,n,h,1)}if(e.globalAlpha=.055+.07*a+.08*a*c,ct(e,i,n,r,O*r,h),e.globalAlpha=.55+.42*a,K(e,i,n,r,r*O,h,1),K(e,i,n,r*a,O*r*a,t.spell==="mend"?h:"#ff9b72",.85),t.need){K(e,i,n,r*.92,r*.92*O,"#ffe7b1",1,-te*.25,a*te);for(let u=0;u<8;u++){const l=u*te/8+a;ne(e,i+Math.cos(l)*r,n+Math.sin(l)*r*O,1,"#ffd998")}}e.restore()}floor(e,t,s){for(const a of this.marks){const i=Ae(a.seed);e.globalAlpha=R(a.life*.35,0,.81),ct(e,a.x,a.y,a.radius,a.radius*.39,"#160d1ca6"),e.fillStyle="#280f23af";for(let n=0;n<15;n++)e.fillRect(k(a.x+(i()-.5)*a.radius*3),k(a.y+(i()-.5)*a.radius*1.6),k(1+i()*4),k(1+i()*1.7));e.globalAlpha=1}for(const a of t.r.threats)this.danger(e,a,s);for(const a of this.flashes){const i=a.age/a.life,n=1-i,r=a.x,h=a.y*O;if(a.kind==="spawn"||a.kind==="anger"){const c=Pe[a.tag||"blood"];W(e,r,h,49,26,c,.45*n),K(e,r,h,21+13*n,11+7*n,c+"aa",1),K(e,r,h,14+9*n,7+5*n,c+"aa",1)}else if(a.kind==="bell"||a.kind==="level"||a.kind==="revive"){const c=pe(i)*(a.kind==="level"?84:308);e.globalAlpha=n;const u=Pe[a.tag||"gold"],l=Na[a.value??-1]??P.dawn;a.kind==="bell"&&G(e,this.images,l,r,h,125+60*i,116+60*i,.63*n),K(e,r,h,c,c*O,u,2),K(e,r,h,c*.93,c*.93*O,"#ffd989",1);for(let d=0;d<24;d++){const f=d*te/24+i*.36;oe(e,r+Math.cos(f)*c,h+Math.sin(f)*c*O,d%3===0?3:1,"#ffed9d")}W(e,r,h,154,79,u,.58*n),e.globalAlpha=1}else if(a.kind==="dash"&&a.from){const c=a.from.x,u=a.from.y*O;e.save(),e.globalAlpha=n,e.globalCompositeOperation="lighter";for(let l=0;l<5;l++){const d=(l-2)*3;Y(e,ie(c,r,i*.7),ie(u,h,i*.7)-10+d,r,h-10+d,l===2?"#ffbf6c":"#a12c15",l===2?2:1)}e.restore()}}}releaseVoice(e,t){const{r:s,biome:a,boss:i,options:n}=t,r=i?.dead??0;if(!i||r<.13||r>1.56)return;const h=s.player,c=Pe[Ve[a]],u=R((r-.13)/.45,0,1),l=R((r-.62)/.54,0,1),d=R((r-1.16)/.4,0,1),f=h.y*O,m=n.reduced?48:67,g=n.reduced?0:Math.sin(l*Math.PI)*29,y=l*l*(3-2*l),b=ie(i.x,h.x,y),S=ie(i.y*O-22-m*pe(u),f-26,y)-g,p=Math.sin(Math.PI*u*.5)*(1-l**4);if(e.save(),p>.01){const w=k(36*p);e.globalAlpha=Math.min(1,p*3),W(e,b,S,53,55,c,.85),W(e,b,S,29,24,"#ffe9a7",.56);for(let v=0;v<8;v++){const H=v*te/8+(n.reduced?0:r*2),M=(v%2?34:24)*p;oe(e,b+Math.cos(H)*M,S+Math.sin(H)*M*.76,v%2?1:2,v%2?c:"#fff4cf")}w>0&&e.drawImage(this.images["voice"+a],k(b-w/2),k(S-w/2),w,w)}if(d>0){const w=21+pe(d)*(n.reduced?14:67);e.globalAlpha=1-d,W(e,h.x,f-20,48,72,c,.73),K(e,h.x,f,w,w*O,c,1.8),K(e,h.x,f,w*.83,w*.83*O,"#ffdea4",1),oe(e,h.x,f-26,9*(1-d),"#fff4c2")}e.restore()}bolt(e,t,s,a,i,n){const r=t.x,h=t.y*O-18,c=Ae(n);let u=r,l=h;const d=Math.max(4,k(Math.hypot(s-r,a-h)/11));e.save(),e.globalCompositeOperation="lighter";for(let f=1;f<=d;f++){const m=ie(r,s,f/d)+(f===d?0:(c()-.5)*13),g=ie(h,a,f/d)+(f===d?0:(c()-.5)*18);e.globalAlpha=i*.47,Y(e,u,l,m,g,"#446fff",4),e.globalAlpha=i,Y(e,u,l,m,g,"#b3eaff",1.45),u=m,l=g}e.restore()}above(e,t){for(const s of t.r.threats){const a=R(1-s.delay/s.total,0,1),i=s.x,n=s.y*O;if(s.spell==="meteor"||s.spell==="hail"){const r=R((a-.64)/.36,0,1);if(r===0)continue;const h=(t.options.reduced?48:155)*(1-r**1.5),c=s.spell==="meteor",u=c?53:37;G(e,this.images,c?P.meteor:P.spear,i+(c?h*.79+13:0),n-16-h,u,u+14,Math.min(1,r*3))}else if(s.spell==="tide"||s.spell==="roots"){const r=R((a-.49)*2,0,1);r>0&&G(e,this.images,s.spell==="tide"?P.crest:P.root,i,n-r*15,54,r*39+12,r*.72)}else if(s.spell==="summon"||s.spell==="nova"&&s.boss){const r=30+a*32,h=s.spell==="summon"?P.spirit:s.tag==="gold"?P.bell:s.tag==="ice"?P.spikes:P.blades;G(e,this.images,h,i,n-54-a*32,r,r,Math.min(.88,a*3))}}for(const s of this.flashes){const{x:a,kind:i}=s,n=s.y*O,r=s.age/s.life,h=1-r,c=Pe[s.tag||"gold"],u=s.boss?38:20;if(i==="voice"||i==="thought"||i==="checkpoint"){const l=n-44-pe(r)*19;W(e,a,l,34,32,c,h*.8),i==="voice"?G(e,this.images,P.spirit,a,l,33,48,h*.87):ne(e,a,l,k(5*h),c,"#fff2cd")}else if(i==="toll"||i==="cry"){const l=i==="toll",d=l?88*(1-pe(r)):69*pe(r);W(e,a,n-19,64,69,c,h*.46),K(e,a,n-4,d,d*O,"#ff815e94",1.45),l&&G(e,this.images,P.blood,a,n,99,97,h*.74)}else if(i==="dodge")W(e,a,n-14,38,28,c,.45*h),oe(e,a+14,n-31-9*r,4*h,"#b3e8fa");else if(i==="vow")G(e,this.images,P.dawn,a,n-7,112+68*r,108+28*r,h*.72),G(e,this.images,P.ray,a,n-46,67,81+22*r,h*.86);else if(i==="burst")if(s.tag==="fire"){const l=pe(r)*153;K(e,a,n,l,l*O,"#ff7b3288",1.5),G(e,this.images,P.blood,a,n,92+72*r,99+63*r,h*.86)}else if(s.tag==="gold"){const l=55+pe(r)*126;G(e,this.images,P.dawn,a,n,120+80*r,107+54*r,h*.92),K(e,a,n,l,l*O,"#ffb965",1.25);for(let d=0;d<8;d++){const f=d*te/8;oe(e,a+Math.cos(f)*l,n+Math.sin(f)*l*O,h*4,"#ffe9a6")}}else G(e,this.images,P.root,a,n-15,44,55,h*.82);else if(i==="strike"){const l=s.from.x,d=s.from.y*O,f=Math.atan2(n-d,a-l),m=s.heavy?s.long?142:112:69,g=Math.hypot(n-d,a-l),y=l+Math.cos(f)*Math.max(3,Math.min(33,g*.4)),b=d-20+Math.sin(f)*Math.max(3,Math.min(24,g*.36)),S=Math.min(3,Math.floor(r*4+.55)),p=s.seed%2===0?-1:1;g>63&&(e.save(),e.globalCompositeOperation="lighter",e.globalAlpha=h*.86,Y(e,l,d-19,a,n-u,c,s.heavy?3:1.55),Y(e,l,d-19,a,n-u,"#fffada",.76),e.restore()),G(e,this.images,S,y,b,m*.86,m,h*1.35,f+p*(r-.3)*.65,p),W(e,a,n-u,m*.69,m*.49,c,(s.heavy?.7:.37)*h),s.tag&&Tt[s.tag]!==void 0&&G(e,this.images,Tt[s.tag],a,n-u,52+r*53,51+r*58,h*.92,r*p*.2)}else if(i==="hit"||i==="crit"||i==="parry"||i==="hurt"||i==="guard"){const l=i!=="hit"||s.heavy,d=l?69:34,f=Math.min(3,Math.floor(r*4+.33));G(e,this.images,f+4,a,n-u,d*(1+r*.55),d*(.6+r*.37),l?h:h*.66,s.seed*3.89),(i==="parry"||i==="guard")&&(W(e,a,n-22,53,43,"#569dff",h*.8),G(e,this.images,12,a,n-22,d*r+30,d*r+18,h*.68))}else if(i==="lightning")this.bolt(e,s.from,a,n-u,h,s.seed+Math.floor(r*4)),G(e,this.images,14,a,n-u,55*r+25,68*r+22,h*.73,r*.33),W(e,a,n-u,56,35,"#5279ff",.63*h);else if(i==="attack"||i==="burn"){const l=i==="burn"?26:Math.min(116,(s.value||31)*1.12),d=(s.value||24)*pe(r);if(s.spell!=="slash"){const f=s.spell&&qa[s.spell];if(f!==void 0){const m=s.spell==="nova"&&s.tag==="ice"?P.spikes:s.spell==="nova"&&s.tag==="blood"?P.blades:f,y=(s.spell==="summon"?62:s.spell==="nova"?126:Math.min(88,l*1.1))*(.78+pe(r)*.65);G(e,this.images,m,a,n-y*.29,y,y*(.77+r*.27),h*1.15)}else{const m=Tt[s.tag||"fire"]??13;G(e,this.images,m,a,n-6,l*(.58+r),l*(.43+r*.67),h*.86)}}else G(e,this.images,Math.min(3,Math.floor(r*4+.7)),a,n-15,54,51,h*.7,s.seed);W(e,a,n-6,l,l*.44,c,.39*h),(s.boss||s.spell==="smash")&&(e.globalAlpha=h,K(e,a,n,d,d*O,c,2),e.globalAlpha=1)}else if(i==="kill"){const l=Ae(s.seed),d=t.r.player;for(let f=0;f<(s.boss?14:4);f++){const m=R(r*1.35-l()*.34,0,1),g=m*m*m,y=Math.sin(m*Math.PI),b=ie(a,d.x,g)+(l()-.5)*53*y,S=ie(n-5,d.y*O-17,g)-(16+l()*28)*y;e.globalAlpha=Math.min(1,y*2);const p=f%2?"#ffcd72":"#ffb234";W(e,b,S,7,7,p,.28),ne(e,b,S,f===0?2:1,p,"#fff6b0")}e.globalAlpha=1}else if(i==="anger"||i==="level"||i==="bell"||i==="revive"){const l=i==="anger"||i==="bell"?c:"#ffb045";if(i==="bell"&&!s.heavy){const f=Ga[s.value??-1]??P.bell,m=41+r*28;G(e,this.images,f,a,n-55-r*36,m,m,Math.min(.82,h*1.3))}W(e,a,n-39,61,83,l,h*.42);const d=23+r*35;for(let f=0;f<9;f++){const m=f*te/9+r,g=a+d*Math.cos(m),y=n+d*.52*Math.sin(m)-r*(72+f%3*16);e.globalAlpha=h,Y(e,g,y,g,y+19*h,l,.8),oe(e,g,y,2,"#ffdea2")}e.globalAlpha=1}}e.save(),e.globalCompositeOperation="lighter";for(const s of this.dust){const a=1-s.age/s.life;e.globalAlpha=R(a*1.7,0,1),a>.34?Y(e,s.x,s.y,s.x-s.vx*s.length*a,s.y-s.vy*s.length*a,s.color,s.size):(e.fillStyle=s.color,e.fillRect(k(s.x),k(s.y),s.size,1))}e.restore()}}const Z="#090812",Bt="#c78447",It=["#ffc16b","#7ee1ce","#deb2f9"],Ua=["I","II","III"],Ya=[[[.36,.205,.28],[.86,.2,.39]],[[.8,.29,.88],[.67,.43,.48]],[[.17,.236,1],[.609,.225,.33],[.69,.55,.44]],[[.322,.38,.72],[.96,.386,.77]],[[.04,.22,.93],[.41,.664,.66]],[[.882,.345,.95],[.518,.369,.66]],[[.806,.136,.91],[.24,.68,.67]],[[.355,.377,.57]],[[.477,.229,.64],[.842,.299,1],[.846,.577,.45]],[[.094,.25,.68],[.846,.24,.75]],[[.79,.18,1],[.43,.67,.67]],[[.47,.34,.2],[.86,.236,.28]],[[.498,.3,.71],[.689,.54,.51],[.027,.192,.86]],[[.77,.56,.27],[.092,.153,.28]],[[.51,.542,.64],[.067,.109,.46]],[[.978,.22,.91],[.766,.142,.54]],[[.885,.24,.86],[.621,.079,.54]],[[.283,.127,.93],[.44,.45,.65],[.178,.4,.55],[.76,.262,.67]]];function ve(o){const e=R(o,0,1);return e*e*(3-2*e)}function at(o,e,t,s,a,i,n){o.textAlign="center",o.textBaseline="middle",o.font=a+"px Pixellari, monospace";const r=o.measureText(e).width;r>i&&(o.font=Math.floor(a*i/r)+"px Pixellari, monospace"),o.fillStyle="#07050a",o.fillText(e,k(t)+1,k(s)+2),o.fillStyle=n,o.fillText(e,k(t),k(s))}const it=new Map;function ss(o,e,t,s){const a=t+"|"+s+"|"+e,i=it.get(a);if(i)return i;o.font=t+"px Pixellari, monospace";const n=e.split(" "),r=n.length,h=Array(r+1).fill(1/0),c=Array(r);h[r]=0;for(let l=r-1;l>=0;l--){let d="";for(let f=l;f<r;f++){d+=(d?" ":"")+n[f];const m=o.measureText(d).width;if(m>s&&f>l)break;const g=f+1<r&&/^(?:—|а|и|в|у|к|с|о|из|на|под|за|по|не|a|an|in|of|the|to|my)$/i.test(n[f]),y=h[f+1]+1+(1-m/s)**2+(g?.1:0);y<h[l]&&(h[l]=y,c[l]=f+1)}}const u=[];for(let l=0;l<r;l=c[l])u.push(n.slice(l,c[l]).join(" "));return it.size>=128&&it.clear(),it.set(a,u),u}function $t(o,e,t,s,a,i){if(!(s<6)){for(const n of[-1,1]){const r=k(e+n*s);Y(o,e+5*n,t,r,t,"#90613f");for(let c=0;c<3;c++)ne(o,r-n*(7*c),t,2-c,"#e09951");oe(o,r-n*6,t,2,a);const h=s*(i*1.14%1);h>5&&W(o,e+n*h,t,12,4,a,.41)}ne(o,e,t,4,Bt,Z),ne(o,e,t,1,a)}}function Ka(o,e,t,s){const{width:a,height:i}=o.canvas,n=k((1-ve(t))*(a/2+i*.21+19));o.drawImage(e,0,0,a,i),o.fillStyle="rgba(8,5,14,"+.76*t+")",o.fillRect(0,0,a,i);for(const r of[-1,1])for(let h=0;h<i;h+=2){const c=Math.abs(h-i/2),u=Math.floor(.33*c)+Math.max(0,14-Math.abs(48-c))*.72,l=k(a/2+r*(n-u)),d=r===1?a:0;(r===1?l>a:l<0)||(o.fillStyle=Z,o.fillRect(l,h,d-l,2),o.fillStyle="#3f2630",o.fillRect(l+r*4,h,r*2,2),o.fillStyle=Bt,o.fillRect(l,h,r,2),h%14===0&&(W(o,l,h,6,12,s,.58),ne(o,l,h,1,s)))}}function Ht(o,e,t,s,a){const{width:i,height:n}=o.canvas,r=o.globalAlpha;for(let h=0;h<a;h++){const c=e*(t?.058:.071)*(.7+h*31%97/120),u=(h*.24804+c)%1,l=n*(t?u:1-u),d=(25+h*93.34+10*Math.sin(5.2*u+h*2.7)+i)%i,f=Math.sin(h*3+e*2.44)*.37+.62;o.globalAlpha=r*f*Math.sin(u*Math.PI),h%5===0&&W(o,d,l,5,5,s,.69),h%13===0&&f>.92?oe(o,d,l,1,s):(o.fillStyle=s,o.fillRect(k(d),k(l),h%7===0?2:1,1))}o.globalAlpha=r}class _a{constructor(e){this.images=e}images;active=!1;elapsed=0;duration=0;book=!1;still;reveal=0;reduce=window.matchMedia("(prefers-reduced-motion: reduce)");onChange;skip(){this.active&&(this.active=!1,this.still=void 0,this.onChange?.(!1))}enter(e,t,s){if(this.skip(),this.reveal=0,!s||t.options.reduced||this.reduce.matches||t.r.phase!=="ready")return;const a=3*s.biome+s.room;a!==t.r.stage&&(this.still=De(e.canvas.width,e.canvas.height,!0),this.still.drawImage(e.canvas,0,0),this.active=!0,this.elapsed=0,this.book=et(a)!==t.hero,this.duration=this.book?3.24:t.chamber===2?2.36:2.08,this.onChange?.(!0))}draw(e,t,s,a){const i=t.options.reduced||this.reduce.matches;if(t.plate){this.reveal=t.coda||i||t.r.phase!=="clear"?1:ve((t.r.clearTime-.32)/.64),this.reveal&&this.plate(e,t,i?0:a);return}if(t.coda){const f=t.r.text.scene===t.book.pages-1&&t.r.text.trial===void 0,m=t.boss?.dead??2;f&&(this.reveal=i?1:Math.min(1,this.reveal+s*ve((m-.38)*2)*1.3)),this.reveal<1&&m>1.18&&this.echo(e,t,i?0:a,ve((m-1.18)/.77)),this.reveal>0&&this.plate(e,t,i?0:a);return}if(!this.active||!this.still)return;if(this.elapsed+=s,i||this.elapsed>=this.duration||t.r.phase!=="ready"){this.skip();return}const{width:n,height:r}=e.canvas,h=It[t.hero],c=this.elapsed,u=this.duration-c,l=ve((c-.19)/.29)*ve((u-.17)/.32);e.save(),c<.4&&Ka(e,this.still.canvas,c/.4,h);const d=R((c-.24)/.16,0,1)*ve(u/.65);if(e.fillStyle=Z,e.globalAlpha=d*(this.book?.94:.84),e.fillRect(0,0,n,r),l>0){const f=r>n,m=k(n*(this.book&&!f?.68:.5)),g=k(r*(this.book&&f?.69:.493)),y=n*(this.book&&!f?.54:.86),b=t.options.lang,S=Me[b][t.hero],p=this.book?S.title:Et(b,t.r.stage),w=this.book?(b==="ru"?"Книга ":"Book ")+Ua[t.hero]+"   ·   "+S.name:S.name+"   ·   "+S.title;if(this.book){const M=this.images["portrait"+t.hero],x=k(f?Math.min(r*.68,n*1.82):r*1.34),T=k(x/2),A=k(n*(f?.5:.248)-T/2),$=k(-x*.073);e.globalAlpha=l,e.drawImage(M,A,$,T,x);const L=e.createLinearGradient(A,0,A+T,0);L.addColorStop(0,Z),L.addColorStop(.21,Z+"00"),L.addColorStop(.73,Z+"00"),L.addColorStop(1,Z),e.fillStyle=L,e.fillRect(A,$,T,x);const C=e.createLinearGradient(0,0,0,$+x);C.addColorStop(0,Z+"b9"),C.addColorStop(.13,Z+"00"),C.addColorStop(.56,Z+"00"),C.addColorStop(1,Z),e.fillStyle=C,e.fillRect(A,$,T,x)}e.globalAlpha=l,W(e,m,g,192,103,t.hero===1?"#168797":t.hero===2?"#81418c":"#853213",.41),Ht(e,a,!1,h,72);const v=Math.min(32,k(Math.min(n/14,r/11))),H=k(9*(1-l));$t(e,m,g+v*1.19,Math.min(86,y*.36)*ve((c-.24)/.59),h,c),at(e,w,m,g-v*1.04-H,Math.max(13,k(v*.47)),y,h),at(e,p,m,g+v*.19+H,v,y,"#ffecbf")}e.restore()}echo(e,t,s,a){const{width:i,height:n}=e.canvas,{r,book:h}=t,c=r.text,u=c.line?h.source[c.scene][c.line-1]:h.source[c.scene-1]?.at(-1),l=c.trial===void 0?u?.copy:void 0,d=i/2,f=k(n*.385),m=k(R(n*.22,48,107)),g=["#ffaf45","#bada69","#76eee4","#ff7438","#89caff","#fc665a"][t.biome],y=s?Math.exp(-9*Math.max(0,r.stats.time-r.lastKey)):0;e.save(),e.globalAlpha=a*.86,e.fillStyle=Z,e.fillRect(0,0,i,n),s&&Ht(e,s,!1,g,75),W(e,d,f,177,177,g,.24+y*.18);const b=k(m*.67);if(e.globalAlpha=a*.65,K(e,d,f,b,b,"#865839"),y>.02){e.globalAlpha=a*y*.61;const S=b+(1-y)*.24*b;K(e,d,f,S,S,g)}e.globalAlpha=a;for(let S=0;S<24;S++){const p=S/24*te+s*.151,w=d+Math.cos(p)*b,v=f+Math.sin(p)*b;S%6===0?ne(e,w,v,3,g,Z):S%3===0?oe(e,w,v,2,g):ne(e,w,v,1,Bt)}if(e.drawImage(this.images["voice"+t.biome],k(d-m/2),k(f-m/2),m,m),l){const S=i>500?18:15,p=ss(e,l,S,i*.84),w=Math.max(f+b+20,k(n*.644-(p.length-1)*S*.57));for(const[v,H]of p.entries())at(e,H,d,w+v*S*1.17,S,i*.87,"#e1ccac")}e.restore()}plate(e,t,s){const{width:a,height:i}=e.canvas,n=t.r.stage,r=this.images["plate"+n],h=k(Math.min(a*1.025,i*1.98)),c=k(h*9/16),u=k((a-h)/2),l=k((i-c)*.43),d=ve(this.reveal);e.save(),e.globalAlpha=d,e.fillStyle=Z,e.fillRect(0,0,a,i),e.drawImage(r,u,l,h,c);const f=[0,5,7,11,12,13,14].includes(n);if(s){for(const[m,g,y]of Ya[n]){const b=(.16+.04*Math.sin(s*5+m)+.036*Math.sin(s*11+g))*y;W(e,u+m*h,l+g*c,h*.103,h*.094,"#ff8023",b)}Ht(e,s,f,f?"#c5e7ff":"#ffb65e",f?68:40)}if(l>0)for(const m of[l,l+c])Y(e,u,m,u+h,m,"#ad784d6f"),$t(e,a/2,m,Math.min(69,a*.14),It[t.hero],s*.22);if(t.r.phase==="clear"){const m=ve((t.r.clearTime-(t.coda?0:.61))*3);e.globalAlpha=d*m;const g=e.createLinearGradient(0,i*.46,0,i*.86);g.addColorStop(0,Z+"00"),g.addColorStop(.8,Z+"e3"),g.addColorStop(1,Z),e.fillStyle=g,e.fillRect(0,k(i*.46),a,i);const y=t.book.line(t.r.text).copy,b=a>500?21:17,S=ss(e,y,b,a*.84),p=k(i*.754-(S.length-1)*b*.59);for(const[w,v]of S.entries())at(e,v,a/2,p+w*b*1.19,b,a*.87,"#fff0c8");$t(e,a/2,p-b*1.14,44*m,It[t.hero],s*.32)}e.restore()}}const Ie=["#a2917b","#8b9162","#73ada2","#bf7742","#b0d7e9","#d27354"],Ja=[[0,1,2,7,0,13,3,15],[16,17,18,19,12,8,7,18],[20,21,22,23,21,13,7,1],[24,26,25,27,24,0,26,1],[28,29,1,28,3,29,13,28],[30,31,2,1,31,0,30,7]],as=[46,69,76,88,37,35,34,21,47,19,21,23,127,59,64,48,114,74,38,77,64,67,53,92,89,51,60,45,75,85,91,61,80,80,80,80,80,80,80,80,97,96,98,107],Xa=[[32,34,33,38],[36,36,32,37],[37,32,33,37],[39,33,39,38],[35,35,37,32],[34,33,38,34]],Qa=[44,45,44,46,47,44];function Za(o,e){const{nodes:t,biome:s,seed:a}=o,i=t[t.length-1],n=-672,r=i.x+672,h=M=>zt(t,M)*O,c=t.map(M=>M.y*O).concat(h(n),h(r)),u=Math.floor(Math.min(...c))-300,l=Math.ceil(Math.max(...c))+480,d=De(r-n,l-u);d.translate(-n,-u);const f=[],m=Ae(Ne(a)),g=[],y=new Set,b=(M,x)=>(M+512)*2048+x,S=s%3*192,p=Math.floor(s/3)*192;for(let M=n;M<r;M+=16){const{top:x,bottom:T}=He(t,M);for(let A=Math.ceil((x-2)/8);A<=Math.floor((T+2)/8);A++){if((A+M/16)%2)continue;const $=A*8,L=M/16,C=b(L,A);g.push({x:M,y:$,i:L,j:A,k:C}),y.add(C)}}g.sort((M,x)=>M.y-x.y);const w=(M,x,T,A,$)=>{d.save(),d.translate(M,x),d.transform(T,-.5,0,1,0,0);const L=E=>{const j=M+T*E,B=Math.abs(j-Math.round(j/160)*160),N=Math.min(1,(80-B)/68);return 30+Math.round(59*(1-Math.sqrt(1-N*N)))},C=Math.ceil(Math.max(L(0),L(16))/A);d.beginPath(),d.moveTo(0,0),d.lineTo(16.5,0);for(let E=16;E>=0;E-=2)d.lineTo(E,L(E));d.closePath(),d.clip();for(let E=0;E<C;E++){const j=Ne(a+E+$*3)%36;d.drawImage(e.tiles,S+j%6*32,p+Math.floor(j/6)*32,32,32,0,E*A,16.3,A+.2)}const I=d.createLinearGradient(0,0,0,A*C);I.addColorStop(0,T>0?"#09051a33":"#04051465"),I.addColorStop(.35,T>0?"#05051a88":"#040418b0"),I.addColorStop(1,"#060413fd"),d.fillStyle=I,d.fillRect(0,0,16.2,A*C);for(let E=0;E<16;E+=2){const j=L(E);d.fillStyle="#030313b0",d.fillRect(E,j-4,2,6),d.fillStyle=Ie[s]+"46",d.fillRect(E,j-6,2,2)}d.fillStyle="#171122",d.fillRect(0,0,16,3),d.fillStyle="#040312",d.fillRect(0,9,16,2),d.fillStyle=Ie[s]+"46",d.fillRect(0,7,16,1),d.fillStyle=Ie[s],d.globalAlpha=.46,d.fillRect(0,1,16,1),d.restore()};for(let M=-480;M<i.x+510;M+=160){const x=He(t,M).bottom,T=Qa[s],A=De(112,288);for(let C=2;C>=0;C--)Hs(A,e,T,56,113+C*86,108);A.globalCompositeOperation="source-atop";const $=A.createLinearGradient(0,0,0,220);$.addColorStop(0,"#08061472"),$.addColorStop(.4,"#080817c5"),$.addColorStop(1,"#090819fc"),A.fillStyle=$,A.fillRect(0,0,112,288),A.globalCompositeOperation="destination-in";const L=A.createLinearGradient(0,0,0,275);L.addColorStop(0,"#000"),L.addColorStop(.3,"#000"),L.addColorStop(.8,"#0003"),L.addColorStop(1,"#0000"),A.fillStyle=L,A.fillRect(0,0,112,288),d.drawImage(A.canvas,M-56,x-7)}for(const{x:M,y:x,i:T,j:A,k:$}of g)for(const L of[-1,1])y.has(b(T+L,A+1))||w(M,x+8,L,T%6===0?12:10,$);for(const{x:M,y:x,i:T,j:A,k:$}of g){let L=Ne($^a)%36;s===5&&(L===0||L===5||L===30||L===35)&&(L=14),s===0&&(L===3||L===6||L===13||L===22||L===29)&&(L=20),d.save(),d.translate(M,x-8),d.transform(.5,.25,-.5,.25,0,0),d.drawImage(e.tiles,S+L%6*32,p+Math.floor(L/6)*32,32,32,-1,-1,34,34),m()<.28&&(d.fillStyle="#07091623",d.fillRect(0,0,32,32));const C=He(t,M);Math.min(x-C.top,C.bottom-x)<21&&(d.fillStyle="#0a0a2355",d.fillRect(0,0,32,32)),d.restore();for(const I of[-1,1])for(const E of[-1,1])y.has(b(T+I,A+E))||(Y(d,M,x+E*8,M+I*16,x,"#100d17",3),Y(d,M,x+E*7-1,M+I*16,x-1,Ie[s]+"af"),E===-1&&(Y(d,M,x-10,M+I*16,x-2,"#141025",4),Y(d,M,x-12,M+I*16,x-4,Ie[s]+"78")))}const v=Ae(a^80032171);for(let M=1;M<t.length;M++){const x=t[M-1],T=t[M],A=(T.y-x.y)*O/(T.x-x.x),$=46;for(const L of[-1,1])for(let C=x.x+64;C<T.x-64;C+=8){const I=h(C)+L*$;Y(d,C,I,C+8,I+A*8,"#08061480",3),v()>.12&&Y(d,C,I,C+8,I+A*8,Ie[s]+"87"),C%48===0&&(Y(d,C-2,I+2,C+2,I-2,Ie[s]+"a8"),Y(d,C-2,I-2,C+2,I+2,Ie[s]+"a8"))}}for(const[M,x]of t.entries()){if(M!==0&&M!==t.length-1&&x.style===0)continue;const T=M===0||M===t.length-1?161:109,A=k(T*O);d.save(),d.globalAlpha=s===4?.54:.64,d.drawImage(e.inlays,s%3*192,Math.floor(s/3)*192,192,192,k(x.x-T/2),k(x.y*O-A/2),T,A),d.restore()}const H=[[0,1,2,2,3,9],[4,4,5,5,6,7],[1,8,8,9,10],[1,1,2,11,11],[2,8,12,12,13,13],[1,3,9,14,14,15]][s];for(let M=-480;M<i.x+480;M+=23+k(v()*48)){const x=He(t,M),A=(v()<.54?-1:1)===1?x.bottom-20-v()*33:x.top+18+v()*37,$=H[Math.floor(v()*H.length)],L=k(22+v()*37);d.save(),d.translate(M,k(A)),d.scale(v()>.5?1:-1,.86),d.globalAlpha=.51+v()*.32,d.drawImage(e.scatter,$%4*128,Math.floor($/4)*128,128,128,-k(L/2),-k(L/2),L,L),d.restore()}for(const M of[-1,1]){const x=Ja[s],T=Xa[s],A=C=>M<0?He(t,C).top:He(t,C).bottom;let $=-1,L=-1;for(let C=-480;C<i.x+500;C+=80){const I=A(C),E=A(C+40)-I;if(Math.abs(E+A(C-40)-I)<3&&m()<(M<0?.58:.34)){const B=T.filter(ue=>ue!==L),N=B[k(m()*(B.length-1))],be=86,re=I+16+M*4;f.push({id:N,x:C,y:re,size:be,flip:E>0}),L=N}else{const B=x.filter(re=>re!==$);let N=B[Math.floor(m()*B.length)];M===1&&m()<.58?N=[7,10,9,11][Math.floor(m()*4)]:M===-1&&m()<.31&&(N=[40,41,42,40,43,42][s]),$=N;const be=k(as[N]*(.88+m()*.27)*(M===1?.79:1));f.push({id:N,x:C,y:I-M*7+6,size:be,flip:m()<.5}),N!==7&&m()<.52&&f.push({id:m()<.44?9:7,x:C+19,y:A(C+19)-M*11+4,size:k(11+m()*12),flip:!1})}}}for(const M of t){const x=M.x+16,T=He(t,x).top+19,A=[0,19,21,24,29,31][s],$=f.findIndex(L=>Math.abs(L.x-x)<39&&Math.abs(L.y-T)<44);if($>=0&&f.splice($,1),f.push({id:A,x,y:T,size:as[A],flip:!1}),W(d,x,T,130,86,s===4||s===2?"#1968ac":"#ee4928",.24),M.style!==0){const L=M.style===1?-73:73,C=M.x+L;f.push({id:[5,9,10,27,9,11][s],x:C,y:h(C)+37,size:24,flip:!1})}}return{image:d.canvas,x:n,y:u,props:f}}const ei=[[[54,209,22],[709,34,21],[255,108,7],[428,78,6],[672,82,8],[533,44,59,"#1348df"]],[[221,100,10],[252,112,7],[548,60,8],[696,98,8],[682,311,7],[741,345,9],[66,196,26,"#16b995"]],[[327,45,19,"#148bff"],[737,94,21,"#16caff"],[642,106,7],[676,80,5],[168,126,22,"#17b4dd"]],[[144,112,64],[239,63,8],[486,86,8],[697,308,41],[62,171,8],[532,83,33,"#f8450e"]],[[486,71,6],[614,48,7],[706,74,6],[681,109,6],[656,160,6],[532,117,33,"#5581ff"]],[[145,80,54,"#fc2540"],[302,70,7],[420,18,8],[586,136,9],[728,196,7],[108,148,8],[680,348,7]],[[35,134,42],[566,72,8],[622,92,7],[721,232,32],[650,300,28]],[[128,68,29,"#efab36"],[206,110,7],[331,103,7],[435,104,7],[662,126,7],[696,85,23,"#29bb81"]],[[52,204,14,"#05f0ed"],[590,310,13,"#0eb6be"],[196,96,11,"#2fb4ed"],[638,48,33,"#20cef3"]],[[181,132,34],[306,53,14],[708,182,17],[694,296,16],[47,213,14]],[[88,42,10,"#67acfa"],[572,110,11,"#57b5fc"],[696,288,14,"#4381eb"],[78,286,14,"#4381eb"]],[[181,103,17,"#973f32"],[344,30,7],[398,42,8],[577,108,22,"#af4b38"],[384,16,68,"#ed182c"]]],ti=[[[151,115,38],[76,150,9],[275,90,8],[507,76,8],[729,150,8],[68,296,7],[691,64,61,"#4655ff"]],[[118,111,12],[266,58,8],[401,55,8],[583,118,7],[603,110,8],[701,125,7],[660,246,8],[57,310,9]],[[131,42,12],[44,131,18,"#0fe9f8"],[671,319,19,"#00cbff"],[404,64,38,"#0ac3ea"]],[[322,55,23],[385,42,19],[551,48,21,"#ff4407"],[696,157,31,"#ff4707"],[131,209,22,"#ff4312"],[657,360,16,"#ea3201"]],[[98,160,8],[238,111,8],[423,76,8],[661,77,8],[756,91,9],[680,295,8],[89,297,9],[171,344,9],[599,345,9]],[[160,83,60,"#f71346"],[301,109,7],[366,99,7],[471,99,7],[728,159,9],[124,334,9],[622,343,7]]],si=[[[11,168,287,28],[11,598,170,26],[7,581,158,20],[9,535,325,20]],[[8,187,172,46],[18,572,263,31],[17,598,139,52],[9,137,281,24]],[[7,304,139,17],[22,615,184,39],[10,161,256,33],[20,496,321,42]],[[27,162,200,40],[26,588,173,47],[27,536,316,37],[9,256,288,26]],[[28,148,274,49],[28,630,229,40],[29,373,123,50],[28,224,324,35]],[[31,659,255,52],[7,560,170,20],[31,172,209,43],[11,246,307,28]]],ai=[[[0,154,239,49],[7,583,161,20],[9,278,145,24],[10,551,289,23],[11,235,271,21],[15,502,334,47]],[[17,111,225,65],[18,548,139,27],[18,172,267,20],[7,463,121,18],[9,473,301,25]],[[21,153,216,57],[23,566,156,63],[10,232,264,31],[20,541,290,45],[7,321,124,17]],[[25,110,201,57],[26,586,165,43],[27,551,306,39],[0,206,277,45],[9,350,105,22]],[[28,148,259,56],[29,556,157,63],[28,631,232,44],[28,474,319,41],[9,264,152,22]],[[31,179,174,66],[30,546,173,64],[11,239,287,26],[31,600,286,63],[7,459,122,20]]],ii=["#687bfd","#49d19c","#3699b8","#d05a32","#889bff","#bb385b"],oi={0:.83,7:.69,13:.41,16:.36,18:.73,19:.36,21:.81,24:.41,25:.65,26:.76,29:.59,31:.78,40:.43},ni={13:"#247ffd",18:"#20f3c9",21:"#258dff",29:"#559afa",31:"#ff4722"};class ri{constructor(e){this.images=e}images;bridge;lights=[];props=[];roomKey="";extended;reset(e){this.props=[],this.lights=[],this.bridge=void 0,this.extended=void 0;const t=Ae(e.seed+1998);if(e.room===1)this.bridge=Za(e,this.images),this.props=this.bridge.props,this.roomKey="";else{this.roomKey=(e.room===2?Qe:e.alternate?Rt:ls)[e.biome];const s=a=>(a-Xe)*(e.mirror?-1:1);if(this.lights=(e.alternate?ti[e.biome]:ei[e.biome+(e.room===2?6:0)]).map(([a,i,n,r])=>[s(a),i-Fe,n,r]),e.room===0)for(const[a,i,n,r]of(e.alternate?si:ai)[e.biome])t()<.41&&r<40||this.props.push({id:a,x:s(i)+k((t()-.5)*17),y:n-Fe+k((t()-.5)*8),size:r,flip:t()<.5})}}floor(e,t,s,a,i,n,r){if(this.bridge){const c=this.bridge,u=480,l=Math.max(940,i*1.35,n*1.42),d=t.nodes[t.nodes.length-1].x,f=R(.035+.92*s/d,0,1);e.drawImage(this.images.chasms,t.biome%3*u,Math.floor(t.biome/3)*u,u,u,k(s-i/2-(l-i)*f),k(a-l/2+Math.sin(a*.002)*73),l,l),e.fillStyle="#0a0a1c55",e.fillRect(s-i,a-n,i*2,n*2),e.drawImage(c.image,c.x,c.y)}else{if(e.save(),t.mirror&&e.scale(-1,1),n>432){const u=Math.max(n+250,800);if(e.drawImage(this.images.chasms,t.biome%3*480,Math.floor(t.biome/3)*480,480,480,k(-u*.5),k(-u*.5),u,u),e.fillStyle="#0809166e",e.fillRect(-u/2,-u/2,u,u),!this.extended){const l=De(768,432);l.drawImage(this.images[this.roomKey],0,0),l.globalCompositeOperation="destination-in";const d=l.createLinearGradient(0,0,0,432);for(const[f,m]of[[0,0],[22,.24],[63,.95],[87,1],[336,1],[369,.85],[410,.19],[432,0]])d.addColorStop(f/432,"rgba(0,0,0,"+m+")");l.fillStyle=d,l.fillRect(0,0,768,432),this.extended=l.canvas}e.drawImage(this.extended,-Xe,-Fe)}else e.drawImage(this.images[this.roomKey],-Xe,-Fe);e.restore()}const h=t.biome===4?"#08082348":t.biome===0?"#09041a22":"#10091f18";e.fillStyle=h,e.fillRect(s-i,a-n,i*2,n*2);for(const[c,u,l,d]of this.lights){const f=r*6+c*.11+u*2,m=.85+Math.sin(f)*.11+Math.sin(2.87*f)*.038,g=d||"#ff580c",y=30+l*2.35;W(e,c,u+l*.22,y,y*.92,g,m*.49),W(e,c,u,y*.44,y*.47,d||"#ff9945",m*.34),!d&&l>12?(G(e,this.images,8+Math.floor(r*8+l)%4,c,u,l*1.55,l*1.62,.8),this.cinders(e,c,u,l,r)):l<=12&&!d&&W(e,c,u,12,16,"#ffb74c",m*.47)}for(let c=0;c<5;c++){const u=s+i*(Math.sin(r*.14+c*2.1)*.52),l=a+n*(Math.cos(c*8.6+r*.21)*.49);W(e,u,l,155+c*13,28+c*7,ii[t.biome],.055)}if(!t.biome&&!t.room){const c=t.mirror?-1:1;W(e,c*86,-63,143,89,"#304ba3",.095),W(e,c*-16,65,148,72,"#934bba",.06)}}cinders(e,t,s,a,i){e.save(),e.globalCompositeOperation="lighter";for(let n=0;n<12;n++){const r=(i*(.9+.3*Math.sin(n))+n*.192+Math.abs(t)*.031)%1,h=t+Math.sin(n*544+r*3)*(a*.25+8*r)+r*11,c=s-2*a*r;e.globalAlpha=(1-r)*.88,e.fillStyle=n%3===0?"#ff8723":"#f5520c",e.fillRect(k(h),k(c),1,n%2+1)}e.restore()}prop(e,t,s,a){const{id:i,x:n,y:r,size:h,flip:c}=t;e.save();const u=oi[i],l=ni[i]||"#ff601c";if(u){const d=.93+.07*Math.sin(s*7+n);W(e,n,r,h*2.1,h*1.03,l,d*.46),W(e,n,r,h*1.2,h*.54,l,d*.21)}if(a&&(e.globalAlpha=.32),(i<32||i>=40)&&ct(e,n,r-h*.04,h*.33,h*.086,"#07061170"),Hs(e,this.images,i,n,r,h,c),i===37||i===38||i===39){const d=i===37?"#2a72ff":"#fa5d1b";for(const f of[-1,1]){const m=n+f*h*.327,g=r-h*(i===39?.36:.62)+f*h*.114*(c?1:-1);W(e,m,g,37,31,d,.45+.09*Math.sin(s*5+n)),W(e,m,r-h*.16,61,27,d,.25),i===38&&this.cinders(e,m,g,12,s)}}if(u){const d=r-h*u;W(e,n,d,h*1.2,h,l,.38+.065*Math.sin(s*8+n)),i===0&&(G(e,this.images,8+Math.floor(s*9)%4,n,d,h*.64,h*.64,.91),this.cinders(e,n,d,h*.63,s))}e.restore()}}function hi(o,e,t,s,a,i,n,r){const{biome:h}=e,c=h===0&&(e.alternate||e.room===2),u=(r?20:c?80:[178,93,92,178,162,100][h])*Math.min(1.3,s/660),l=r?t*.25:t,d=(f,m)=>(f%m+m)%m;o.save();for(let f=0;f<u;f++){const m=1+.6*Math.sin(f*9.234),g=f*47.345+l;let y=f*173.62-i*(.44+m*.29),b=f*f*7.7-n*m*.35;if(h===0&&!c){if(y=d(y-l*56*m,s+13)-5,b=d(b+l*251*m,a+16)-7,o.globalAlpha=.1*m+.03,Y(o,y,b,y-1.6*m,b+7*m,"#a4bcff",.7),f%9===1&&b>a*.29&&b<a*.73){const S=d(l*3+f*.3,1);K(o,y,Math.floor(b/49)*49,6*S,3*S,"#bfd9ff",.65)}}else if(h===4||h===5)y=d(y+17*l*m+Math.cos(g)*11,s+14)-7,b=d(b+19*l*m+Math.cos(g*1.13)*6,a+12)-6,o.globalAlpha=m*.38,o.fillStyle=h===4?"#dceaff":"#f32b48",o.fillRect(k(y),k(b),k(m+Math.abs(Math.cos(g))),k(m+.26));else{y=d(y+10*l*m+Math.cos(g*1.8)*7,s),b=d(b-(h===3?39:8)*l*m+Math.sin(g*1.2)*8,a);const S=.45+.39*Math.sin(g*3),p=c?"#fbb169":h===1?f%2?"#b8e566":"#4fffee":h===3?"#ff6021":"#4fd4df";o.globalAlpha=S,o.fillStyle=p,o.fillRect(k(y),k(b),1,k(h===3?m+1:m+.3)),f%3===0&&S>.38&&W(o,y,b,6,6,p,.37),f%17===2&&S>.77&&oe(o,y,b,1,p)}}o.restore()}class li{constructor(e,t,s){this.images=e,this.sim=t,this.footstep=s,this.scene=new ri(e),this.fx=new Da(e),this.theatre=new _a(e)}images;sim;footstep;scene;fx;theatre;current;cameraX=0;cameraY=0;time=0;lookAway=!1;lastFoot=0;labels=[];event(e){if(this.fx.event(e,this.sim),e.kind==="enter"&&(this.labels.length=0),!this.sim.options.numbers||!e.value)return;const t=e.kind==="crit";if(e.kind==="hit"||t||e.kind==="hurt"||e.kind==="heal"||e.kind==="guard"){const s=e.kind==="heal",a=e.kind==="hurt",i=e.kind==="guard",n=t||e.kind==="hit"&&!!e.heavy&&e.value>32,r=e.id??0,h=s?"#a1f0a3":a?"#ff7b71":i?"#a2deff":n?"#ffce65":"#ece1c7",c=this.labels.find(d=>d.id===r&&d.age<.14&&d.color===h);if(c&&!r)return;if(c&&!n){c.content=String(parseInt(c.content)+e.value),c.age=.075;return}const u=(r?1:-1)*(10+(r*47+this.fx.serial*7)%13)+(c?-22:0),l=(s?"+":a?"−":"")+String(e.value);this.labels.push({id:r,x:e.x+u,y:e.y*O-(e.boss?83:42),age:0,life:n?.72:.57,color:h,big:n,content:l}),this.labels.length>24&&this.labels.shift()}}drawActor(e,t,s,a){const{r:i}=this.sim,n=i.player,r=a?.type??"hero",h=a?.face??n.face,c=$s[r].height,u=!!a&&le(a),l=a?a.dead:n.death,d=a?u?.95:.61:.74;if(a&&l>=d)return;let f=u?1.19:a?.elite?1.12:1;const g=(r==="wisp"||r==="ember"||r==="seraph"||r==="oracle"||r==="siren")&&!l?4+k(1.7*Math.sin(this.time*3+(a?.id||0))):0,y=a?.id??0,b=this.fx.blink.get(y)||0,S=a?.walking??n.walking,p=this.time;let w="idle",v=(p*(a?.83:1.04)+y*.173)%1;l?(w="death",v=R(l/d,0,1)):!a&&S&&Math.hypot(n.vx??0,n.vy??0)>52?(w="run",v=n.stride??0):!a&&n.swing>0?(w=n.heavy?"heavy":"attack",v=1-n.swing/(n.heavy?.34:.24)):a&&(a.wind>0||a.attack>0)?(w=u&&a.pattern%2?"heavy":"attack",v=a.wind>0?.045+.52*(1-R(a.wind/(u?1.85:1.1),0,1)):1-a.attack/.295*.44):!a&&b>0||a&&a.stun>.2&&!u?(w="hit",v=b?1-b/.1:.65):S&&(w="run",v=((a?.stride??n.stride??0)+y*.21)%1);const H=a?0:this.sim.hero,M=a?Ct(r,w,v):Aa(H,w,v,this.lookAway),x=this.images[H?"cast":"actors"],T=u?35:!a||a.role===2?19:14;e.save(),l&&a&&(e.globalAlpha=R((1-v)*2.1,0,1)),a&&a.age<.45&&(e.globalAlpha*=R(a.age/.39,0,1));const A=e.globalAlpha;if([0,2,4,5].includes(this.sim.biome)&&this.sim.chamber!==1&&!l&&(e.globalAlpha=A*(this.sim.biome===4?.18:.093),xt(e,x,M,t,s+g*.5,h,f,!0),e.globalAlpha=A),W(e,t,s,T*2,T*.8,"#02010d",.87,"source-over"),ct(e,t,s,T,T*.34,"#040511a2"),!a&&!l){if(W(e,t,s-9,58,43,"#ff9348",.165),W(e,t-9*h,s-20,31,31,["#af1123","#1cbbc3","#8e5cbf"][H],.17),n.shield>2){const $=R(n.shield/this.sim.a.shield,0,1);K(e,t,s,18,8,"#8dcfff95",.8,-Math.PI/2,te*$),W(e,t,s,31,16,"#3b99fe",$*.28)}}else if(a&&!l){if(i.target===a.id&&(W(e,t,s-18,38*f,36*f,this.sim.biome===5?"#6da4d7":"#f77a3b",.21),i.phase==="fight")){const $=u?40:19;K(e,t,s,$,$*.43,"#ffb9669c",.85,-.07*te,.19*te),K(e,t,s,$,$*.43,"#ffb9669c",.85,.43*te,.19*te)}a.elite&&W(e,t,s,30,18,"#d58b39",.35),a.frost>0&&W(e,t,s,32,14,"#5edaff",.5),a.wind>0&&W(e,t,s-12,32*f,36*f,"#e12718",.24),a.type==="wisp"&&W(e,t,s-13,30,30,"#19fbb2",.5),a.type==="ember"&&W(e,t,s-15,37,32,"#fc5b24",.41)}if(xt(e,x,M,t,s-g,h,f),b>0&&(e.globalAlpha=A*R(b*10,0,.91),xt(e,this.images[H?"castMask":"actorsMask"],M,t,s-g,h,f),e.globalAlpha=A),!l&&!a){if(w==="idle"&&!this.lookAway){const $=Math.max(0,Math.sin(p*2.8-1.6))**13;W(e,t+22*h,s-7,14,9,"#ffd9a1",.19+$*.44),$>.3&&oe(e,t+22*h,s-7,$*3,"#fff6bc")}if(i.phase==="ready"||i.enemies.length>=4||n.invuln>0){const $=s-64+k(Math.sin(p*3)*1.5);W(e,t,$,10,9,"#fb920c",.35),ne(e,t,$,4,"#291909","#f2ba5d"),ne(e,t,$,1,"#fff2b0"),e.fillStyle="#ffdc87",e.fillRect(t-1,$+5,3,1),e.fillRect(t,$+6,1,1)}}else if(!l&&a){const $=k(s-f*c-g-8);if(a.elite&&oe(e,t,$-5,4,"#ffcb71"),!u&&(a.health<a.max||a.elite)){const C=a.role===2||a.elite?30:23,I=k(t-C/2);e.fillStyle="#160c19",e.fillRect(I-1,$-1,C+2,4),e.fillStyle=a.elite?"#ecab45":"#c23042",e.fillRect(I,$,Math.ceil(C*a.health/a.max),2),e.fillStyle="#ff977d",e.fillRect(I,$,Math.ceil(C*a.health/a.max),1)}a.fire>0&&(W(e,t,s-13,24,18,"#e55c1b",.37),G(e,this.images,8+Math.floor(p*9)%4,t-5,s-12,26,34,.86)),a.frost>0&&G(e,this.images,12,t,s-4,38,19,.65);const L=i.threats.find(C=>C.source===a.id&&C.need);if(L){const C=L.need,I=$-6,E=t-(C-1)*3;for(let j=0;j<C;j++)ne(e,E+j*6,I,2,"#281629",j<L.counter?"#86defb":"#f67b55")}}e.restore()}draw(e,t){const{sim:s,fx:a,scene:i}=this,{r:n,map:r,options:h}=s,c=n.player,u=this.current!==r;u&&(this.theatre.enter(e,s,this.current),this.current||(a.sinceEnter=1),this.current=r,i.reset(r),this.lookAway=!1),a.tick(t),this.time+=t;const l=this.time,d=e.canvas.width,f=e.canvas.height,m=r.room===1;c.death||(this.lookAway=!!c.away),c.walking&&l-this.lastFoot>.263&&n.phase==="fight"&&(this.footstep(),this.lastFoot=l);const g=d<480,y=m?R(d*.092,25,55):0,b=(I,E)=>Math.sign(I)*Math.max(0,Math.abs(I)-E),S=m?c.x+y:g?c.x*.85:h.reduced?0:b(c.x,38)*.36,p=m?c.y*O:h.reduced?0:b(c.y*O,22)*.47,w=u?1:1-Math.exp(-t*(m?5.8:g?4.8:3.9));this.cameraX=ie(this.cameraX,S,w),this.cameraY=ie(this.cameraY,p,w);const v=h.reduced?0:a.trauma,H=v*Math.sin(l*46),M=v*Math.cos(l*58)*.6;let x=k(this.cameraX+H),T=k(this.cameraY+M);const A=Math.round(f*(f<300?.505:.525));m||(x=R(x,-Xe+d/2,Xe-d/2),T=f>432?Math.round((T*.46+2)*R((f-432)/88,0,1)):R(T,A-Fe,432-Fe-f+A)),e.imageSmoothingEnabled=!1,e.globalAlpha=1,e.globalCompositeOperation="source-over",e.fillStyle="#090917",e.fillRect(0,0,d,f),e.save(),e.translate(k(d/2-x),k(A-T)),i.floor(e,r,x,T,d,f,l),a.floor(e,s,l);const $=[{depth:c.y*O,x:c.x}];for(const I of n.enemies)$.push({depth:I.y*O,x:I.x,foe:I});for(const I of i.props)Math.abs(I.x-x)<d*.5+I.size&&$.push({depth:I.y,x:I.x,prop:I});$.sort((I,E)=>I.depth-E.depth);for(const I of $){const{x:E,depth:j,foe:B,prop:N}=I;if(N){const be=$.some(re=>!re.prop&&!re.foe?.dead&&j>re.depth&&j<re.depth+N.size+8&&Math.abs(N.x-re.x)<N.size*.42+15);i.prop(e,N,l,be)}else this.drawActor(e,k(E),k(j),B)}if(a.above(e,s),s.coda&&a.releaseVoice(e,s),n.phase==="clear"&&s.chamber===0){const I=R((n.clearTime-.21)*3,0,1),E=c.x+c.face*34,j=c.y*O+14;e.globalAlpha=I,W(e,E,j-16,38,53,"#ffaf2b",.64*I),i.prop(e,{id:4,x:E,y:j,size:35,flip:!1},l,!1),e.globalAlpha=1}this.labels=this.labels.filter(I=>(I.age+=t)<I.life);for(const I of this.labels){const E=I.age/I.life;e.globalAlpha=Math.min(1,(1-E)*3);const j=k(I.x+4*E),B=k(I.y-23*(1-(1-E)**3));e.font=(I.big?"16px":"12px")+" Pixellari, monospace",e.textBaseline="bottom",e.textAlign="center",e.fillStyle="#140d1a",e.fillText(I.content,j+1,B+1),e.fillStyle=I.color,e.fillText(I.content,j,B)}e.restore(),hi(e,r,l,d,f,x,T,h.reduced);const L=R((.31-c.hp/s.a.health)*2,0,.46);if(!s.coda&&(a.wound>0||L)){const I=R(a.wound*(h.reduced?.32:1)+L*(.72+Math.sin(l*4)*.26),0,1);e.globalAlpha=I;const E=e.createRadialGradient(d/2,f/2,36,d/2,f/2,Math.max(d*.6,f*.6));E.addColorStop(0,"#bf0d1100"),E.addColorStop(.55,"#c0202144"),E.addColorStop(1,"#cc0a14"),e.fillStyle=E,e.fillRect(0,0,d,f),e.globalAlpha=1}a.screenLight>0&&(e.globalAlpha=a.screenLight,e.fillStyle="#ffd786",e.fillRect(0,0,d,f),e.globalAlpha=1);const C=R(1-a.sinceEnter*3.1,0,1);C>0&&!h.reduced&&n.stage>0&&!this.theatre.active&&(e.globalAlpha=C,e.fillStyle="#080817",e.fillRect(0,0,d,f),e.globalAlpha=1),this.theatre.draw(e,s,t,l)}}const ci={chest:"M3 2h10v1h2v2h1v9H0V5h1V3h2zM3 4v3h3V6h4v1h3V4zM2 9v3h12V9h-4v2H6V9zM7 7v2h2V7z",bell:"M7 0h2v2h2v1h2v3h1v5h2v2H0v-2h2V6h1V3h2V2h2zM6 4v1H5v2H4v3h2V7h1V5h3V4zM6 14h4v1H9v1H7v-1H6z",pause:"M3 2h4v12H3z M10 2h4v12h-4z",play:"M4 2h2v1h2v1h1v1h2v1h1v1h2v2h-2v1h-1v1H9v1H8v1H6v1H4z",sound:"M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1z M10 6h1V5h1v1h1v4h-1v1h-1v-1h-1V9h1V7h-1z M12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z",mute:"M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1z M10 5h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z",bag:"M5 1h6v1h1v2h2v2h1v8h-1v1H2v-1H1V6h1V4h2V2h1z M6 2v2h4V2z M3 6v2h3v1h4V8h3V6z M3 10v3h10v-3h-3v1H6v-1z",close:"M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2z",skull:"M5 1h6v1h2v2h1v6h-1v1h-2v3h-1v-2H9v2H7v-2H6v2H5v-3H3v-1H2V4h1V2h2zM4 6v3h3V6zM9 6v3h3V6zM7 10v1h2v-1z",key:"M1 3h14v1h1v9H0V4h1zM1 5v7h14V5z M2 6h2v1H2zM5 6h2v1H5zM8 6h2v1H8zM11 6h2v1h-2z M3 8h2v1H3zM6 8h2v1H6zM9 8h2v1H9zM12 8h2v1h-2zM4 10h8v1H4z",arrow:"M2 7h8V5H8V3h3v2h2v1h1v1h1v2h-1v1h-1v1h-2v2H8v-2h2V9H2z",ash:"M8 0h1v2h1v2h1v3h1V5h1v2h1v5h-1v2h-2v1H5v-1H3v-2H2V8h1V6h1v2h1V6h1V4h1V3h1zM8 7v2H7v1H6v3h1v1h2v-1h1v-3H9V7z",heart:"M2 3h4v1h1v1h2V4h1V3h4v1h1v1h1v4h-1v1h-2v2h-2v1H9v2H7v-2H5v-1H3v-2H1V9H0V5h1V4h1z",sword:"M12 1h3v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1h1v1h1v2H9v-1H8v-1H6v1H5v1H4v1H1v-3h1v-1h1v-1h1V8H3V7H2V5h2v1h1v1h1V6h1V5h1V4h1V3h1V2h2z",shield:"M7 1h2v1h3v1h2v7h-1v2h-2v1h-1v1H9v1H7v-1H6v-1H5v-1H3v-2H2V3h2V2h3zM8 3v10h1v-1h1v-1h1v-1h1V4h-2V3z",spark:"M7 0h2v4h1v1h1v1h2v1h3v2h-3v1h-2v1h-1v1H9v4H7v-4H6v-1H5v-1H3V9H0V7h3V6h2V5h1V4h1z M7 6v1H6v2h1v1h2V9h1V7H9V6z",tick:"M1 7h2v1h2v2h1V9h1V8h1V7h1V6h1V5h1V4h1V3h3v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3v-1H2V9H1z",book:"M1 2h5v1h1v1h2V3h1V2h5v1h1v10h-6v1H6v-1H0V3h1zM2 4v7h4v1h1V5H6V4zM14 4h-4v1H9v7h1v-1h4z",trophy:"M3 1h10v2h3v5h-1v1h-2v1h-3v2H9v1h3v2H4v-2h3v-1H6v-2H3V9H1V8H0V3h3zM1 5v2h1v1h2V5zM12 5v3h2V7h1V5z"},_=o=>'<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges"><path d="'+ci[o]+'"/></svg>',ze=(o="")=>'<i class="gem '+o+'"></i>';function di(){return`<svg class="crest" viewBox="0 0 52 54" aria-hidden="true" shape-rendering="crispEdges">
  <path fill="#130f19" d="M22 0h8v2h4v1h4v2h4v3h4v3h2v5h3v18h-2v5h-3v4h-5v3h-5v2h-4v2h-3v3h-6v-3h-3v-2h-4v-2h-5v-3H6v-4H3v-5H1V16h3v-5h2V8h4V5h4V3h4V2h4z"/>
  <path fill="#876044" d="M21 2h10v2h6v2h4v3h3v3h2v5h3v16h-2v4h-3v4h-4v3h-5v2h-5v3h-2v2h-4v-2h-2v-3h-5v-2h-5v-3H8v-4H5v-4H3V17h3v-5h2V9h3V6h4V4h6z"/>
  <path fill="#d2a463" d="M21 3h10v2h6v2h4v2h-4V8h-6V6H21v2h-6v1h-4V7h4V5h6zM4 17h3v12H5v-6H4zM45 17h3v6h-1v6h-2zM19 44h14v2H19z"/>
  <path fill="#13131e" d="M20 5h12v2h5v2h3v3h3v4h2v17h-2v4h-3v3h-4v2H16v-2h-4v-3H9v-4H7V16h2v-4h3V9h3V7h5z"/>
  <path fill="#60303a" d="M20 7h12v2h4v2h3v4h3v5h1v11h-2v4h-3v3h-3v2H17v-2h-3v-3h-3v-4H9V20h1v-5h3v-4h3V9h4z"/>
  <path fill="#33202e" d="M20 9h12v2h4v2h2v4h2v13H12V17h2v-4h2v-2h4z"/>
  <path fill="#dcab68" d="M25 0h2v2h2v2h-6V2h2zM1 23h2v-2h2v7H3v-2H1zM51 23h-2v-2h-2v7h2v-2h2z"/>
  </svg>`}const dt=(o="")=>`<svg class="fin ${o}" viewBox="0 0 62 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 5h47v1H0zM29 4h12v1H29zM34 6h7v1h-7zM38 3h5v1h-5zM42 2h4v1h-4zM46 1h3v1h-3zM39 7h4v1h-4zM43 8h3v1h-3zM46 9h3v1h-3zM46 5h3v1h-3zM49 4h2v3h-2zM51 3h3v5h-3zM52 2h1v7h-1zM55 5h6v1h-6zM58 4h1v3h-1z"/></svg>`,fi={pause:"Пауза",resume:"Продолжить",bag:"Снаряжение",smith:"Кузня",settings:"Настройки",how:"Как играть",lang:"Язык",home:"В начало",close:"Закрыть",back:"Назад",soundOn:"Включить звук",soundOff:"Выключить звук",next:"Дальше",continue:"Продолжить путь",level:"Уровень",xp:"Опыт",hp:"Здоровье",ward:"Барьер",chance:"Заряд крита",power:"Сила оружия",ashes:"Пепел",worn:"Надето",none:"Пусто",item:"Находка",take:"Надеть",chapter:"Глава",passage:"Переход",bell:"Звон",chamber:"Зал",precision:"Точность",chain:"Серия",clean:"Без ошибок",type:"Начните печатать",nextType:"Печатайте дальше",touch:"Коснитесь для печати",wrong:"Повторите букву",space:"пробел",bonus:"Быстро",storm:"Гроза",blocked:"Отражено",revived:"Второй рассвет",exact:"Точно",broke:"Серия прервана",win:"Занавес",lose:"Звон угас",choose:"Добыча",found:"Отголосок",salvage:"Разобрать всё",salve:"здоровья",ends:["Добыча","Босс","Голос и добыча","Финал"],endHelp:"После последнего слова",rhythm:"Ориентир",faster:"Ускорьтесь",assist:"Повторить в «Сказании»",modeNotes:["Весь сюжет с щадящим темпом боя","Натиск растёт вместе с темпом печати","Больше элиты и меньше времени на защиту"],swapNote:"Остальные предметы и старое снаряжение из этого слота станут пеплом.",swapShort:"Лишнее пойдёт на переплавку.",retry:"Повторить бой",newRun:"Герои",confirm:"Начать заново?",confirmBody:"Снаряжение этого похода исчезнет. Пепел, кузня и открытые главы сохранятся.",begin:"Начать",nextStory:"Дальше",read:"Прочитанное",resetSmith:"Перековать",reserved:"Пепел за попытку",book:"Книга",pauseMark:"Передышка",dodge:"Уклонение",toll:"Отзвук",saving:"Рубеж",againFrom:"С рубежа",answer:"Точных слов до звона",softened:"Отзвук ослаблен",stilled:"Отзвук погашен",unknown:"За этой страницей пока темно.",bossHint:"Печатайте, чтобы уйти от удара",gate:"Добейте хранителя",coda:"Последние слова",swapHero:"Смена героя",closed:"Откроется после",refundHint:"Заберите весь вложенный пепел и выберите заново.",forgeAtRest:"Перековать можно между боями.",nextGuard:"К следующему бою",retryHint:"В кузне можно вернуть вложенный пепел и сменить усиления.",powerHint:"Хранитель пережил заклятие. Усильте Острие или Искру.",guardHint:"Сердце и Оберег помогут выдержать натиск.",tickHint:"До звона остаётся шесть слов. Наберите без ошибок столько, сколько указано у колокола.",paceHint:"Пока вы не печатаете, герой не успевает уклониться. Для передышки нажмите Esc.",lastPace:"В конце боя",restKey:"Пауза по Esc.",streakHint:"Каждое слово без ошибки укрепляет барьер и заряжает колокол.",readHint:"Вы ещё ничего не прочитали.",nextBook:"Открыта книга",stage:"Сцена",step:"Область",dodges:"Уклонения",difficultyUp:"Сложнее",readyToForge:"В кузню",ariaSkip:"Пропустить переход",deathNote:"Снаряжение и пепел сохранены.",total:"За весь путь",log:"Летопись",legend:"Наследие",best:"Лучшая серия",words:"Слова",kills:"Враги",speed:"зн/мин",time:"Время",records:"Рекорды",halls:["Скрипторий","Часовня в чаще","Пристань мёртвых","Литейная","Обсерватория","Зал хоралов"],vow:"Обет",vowDone:"Обет исполнен",ashReward:"пепла",collection:"Находки",undiscovered:"Ещё не найдено",victories:"Победы",vows:"Обеты",bestRound:"Сцены",chainVow:"Точные слова подряд",preciseVow:"Точные слова",swiftVow:"Быстрые слова",voices:"Голоса колокола",tune:"Сменить голос",automatic:"Новый голос",pinned:"Закреплён",tuning:"Выберите один голос. Его сила проявляется при каждом звоне.",follow:"Брать последний открытый голос",echo:"Эхо",voiceNames:["Утреня","Терновник","Прилив","Горнило","Стужа","Реквием"],voiceText:["+8 к барьеру при звоне. В начале боя один ромб уже заряжен.","Корни сковывают обычных врагов на 2,5 секунды.","Возвращает 3 здоровья и ещё по 1 за первых двух врагов.","Поджигает врагов на 4 секунды. По горящим целям слова бьют на 22% сильнее.","Прерывает атаки и замедляет врагов почти на 4 секунды.","Второй удар колокола наносит 72% урона первого."],forgeIntro:"Закалка действует на всех героев. Выберите улучшение.",forgeNames:["Сердце","Острие","Оберег","Искра"],forgeText:["+22 здоровья. Ещё +2 после волны","+16% к силе оружия","+6 к барьеру. Быстрее восстановление","+5,5% заряда крита за удар"],max:"Предел",bought:"Закалено",save:"Прогресс сохраняется на этом устройстве",nosave:"Хранилище недоступно. Прогресс сохранится только до закрытия страницы.",files:"Сохранения",exportSave:"Скачать копию",importSave:"Выбрать файл",load:"Загрузить",letters:"Прочитанное",previousLetter:"Предыдущая сцена",nextLetter:"Следующая сцена",transfer:"Скопируйте поход, кузню и летопись в файл, чтобы продолжить на другом устройстве.",badFile:"Не удалось прочитать сохранение. Выберите файл JSON из Vesperfall.",replace:"Загрузить поход?",replaceBody:"Файл заменит весь текущий прогресс и настройки. Перед заменой можно скачать копию.",music:"Музыка",sfx:"Звуки",difficulty:"Сложность",modes:["Сказание","Поход","Кошмар"],textSize:"Размер текста",reduced:"Меньше движения",numbers:"Числа урона",spaces:"Обязательный пробел",on:"Да",off:"Нет",parry:"Печатайте, чтобы прервать удар",ready:"Колокол ждёт",pausedHint:"Нажмите Esc, чтобы вернуться",open:"Открыть",guide:[["Печать","Набирайте только буквы. Регистр свободный. «Ё» и «е» равны. Знаки препинания пропускаются. Обязательные пробелы можно включить в настройках."],["Бой","Буквы наносят удары. Точное слово даёт барьер и заряд колокола. Длинные слова вызывают молнию. Круглый знак у конца строки подскажет, что будет дальше."],["Голоса","Голубая речь с меди бьёт сильнее, крик вспыхивает огнём, золотая мысль даёт барьер. Умение героя описано в снаряжении по Tab."],["Уклонение","Пока вы печатаете, герой выходит из меток хранителя. Набранные за это время удары обрушатся на врага после замаха. Ромбы над врагом — столько букв нужно для прерывания."],["Отзвук","Перед красным колоколом у вас шесть слов. Наберите указанное число без ошибок, в темпе. На переходе это гасит отзвук, у хранителя смягчает удар. Если он устоит, придётся выкрикивать заклятия. Каждое промедление дороже."],["Кузня","Пепел дают за новые отрывки, обеты и разбор вещей. Клавиша 4 открывает кузню. Между боями можно вернуть все вложения. Вещи и закалка служат всем героям."],["Рубеж","В середине сцены зажигается рубеж. После гибели вы начнёте с него. Пройденное можно перечитать по F2. Меню по Esc останавливает время."]],backToGame:"В бой",checkpoint:"Открытые главы",attempt:"Поход",gained:"Собрано пепла",bestSpeed:"Рекорд темпа",saveError:"Ошибка загрузки. Откройте автономную версию игры или запустите её через локальный сервер."},ui={pause:"Paused",resume:"Resume",bag:"Equipment",smith:"Forge",settings:"Settings",how:"How to play",lang:"Language",home:"Start over",close:"Close",back:"Back",soundOn:"Enable sound",soundOff:"Mute",next:"Next",continue:"Continue",level:"Level",xp:"Experience",hp:"Health",ward:"Barrier",chance:"Crit charge",power:"Weapon power",ashes:"Ash",worn:"Equipped",none:"Empty",item:"Find",take:"Equip",chapter:"Chapter",passage:"Causeway",bell:"Bell",chamber:"Hall",precision:"Accuracy",chain:"Streak",clean:"Perfect",type:"Start typing",nextType:"Keep typing",touch:"Tap to type",wrong:"Try that letter again",space:"space",bonus:"Swift",storm:"Storm",blocked:"Parried",revived:"Second dawn",exact:"Perfect",broke:"Streak broken",win:"Curtain",lose:"The bell falls silent",choose:"Spoils",found:"Echo",salvage:"Salvage all",salve:"health",ends:["Loot","Boss","Voice and loot","Finale"],endHelp:"After the final word",rhythm:"Target",faster:"Pick up the pace",assist:"Retry in Story mode",modeNotes:["The whole story with gentler battles","Enemy pressure follows your typing pace","More elites and less time to defend"],swapNote:"Spare items and the equipment you replace turn to ash.",swapShort:"Spare items turn to ash.",retry:"Retry battle",newRun:"Characters",confirm:"Start over?",confirmBody:"Equipment from this journey will be lost. You keep your ash, upgrades and unlocked chapters.",begin:"Begin",nextStory:"Continue",read:"Story so far",resetSmith:"Reforge",reserved:"Ash for this attempt",book:"Book",pauseMark:"Rest",dodge:"Evaded",toll:"Toll",saving:"Checkpoint",againFrom:"From checkpoint",answer:"Clean words before the toll",softened:"Toll weakened",stilled:"Toll silenced",unknown:"Beyond this page lies darkness.",bossHint:"Keep typing to dodge",gate:"Finish the guardian",coda:"Last words",swapHero:"New hero",closed:"Opens after",refundHint:"Recover all spent ash and choose again.",forgeAtRest:"Reforge between battles.",nextGuard:"For the next fight",retryHint:"Reforge to recover your ash and try a different build.",powerHint:"The guardian outlasted the spell. Try raising Edge or Spark.",guardHint:"Heart and Aegis help you weather a swarm.",tickHint:"You get six words before the bell tolls. The counter shows how many you need to type without a mistake.",paceHint:"If you stop typing, your hero may miss a dodge. Press Esc to pause.",lastPace:"Final stretch",restKey:"Esc pauses the fight.",streakHint:"Each clean word builds your barrier and charges the bell.",readHint:"You haven’t finished a line yet.",nextBook:"Book unlocked",stage:"Scene",step:"Region",dodges:"Dodges",difficultyUp:"Harder",readyToForge:"Forge",ariaSkip:"Skip transition",deathNote:"Your gear and ash are safe.",total:"All journeys",log:"Chronicle",legend:"Legacy",best:"Best streak",words:"Words",kills:"Slain",speed:"CPM",time:"Time",records:"Records",halls:["Scriptorium","Woodland Chapel","Deadwater Pier","The Foundry","Observatory","Hall of Hymns"],vow:"Vow",vowDone:"Vow fulfilled",ashReward:"ash",collection:"Finds",undiscovered:"Undiscovered",victories:"Victories",vows:"Vows",bestRound:"Scenes",chainVow:"Perfect streak",preciseVow:"Perfect words",swiftVow:"Swift words",voices:"Bell voices",tune:"Tune the bell",automatic:"Newest voice",pinned:"Pinned",tuning:"Choose one voice. Its power awakens each time the bell rings.",follow:"Use the newest unlocked voice",echo:"Echo",voiceNames:["Matins","Blackthorn","High Tide","Crucible","Rime","Requiem"],voiceText:["+8 barrier on chime. Begin each fight with one extra charge.","Roots bind lesser foes for 2.5 seconds.","Recover 3 health and 1 more for each of the first two foes.","Ignite foes for 4 seconds. Words hit burning foes 22% harder.","Interrupt attacks and chill enemies for nearly 4 seconds.","A second chime deals 72% of the first strike’s damage."],forgeIntro:"Upgrades apply to every hero. Choose a craft.",forgeNames:["Heart","Edge","Aegis","Spark"],forgeText:["+22 health. Heal 2 more per wave","+16% weapon power","+6 barrier. Faster recovery","+5.5% critical charge per strike"],max:"Max",bought:"Tempered",save:"Progress is saved on this device",nosave:"Storage unavailable. Progress will be lost when you close the page.",files:"Save files",exportSave:"Download a copy",importSave:"Choose a file",load:"Load",letters:"Story so far",previousLetter:"Previous scene",nextLetter:"Next scene",transfer:"Save your journey, forge and chronicle to a file to continue on another device.",badFile:"Could not read the save. Choose a JSON file exported from Vesperfall.",replace:"Load journey?",replaceBody:"This file will replace your current progress and settings. You can download a copy first.",music:"Music",sfx:"Effects",difficulty:"Difficulty",modes:["Story","Journey","Nightmare"],textSize:"Text size",reduced:"Reduce motion",numbers:"Damage numbers",spaces:"Require spaces",on:"On",off:"Off",parry:"Keep typing to interrupt",ready:"The bell awaits",pausedHint:"Press Esc to return",open:"Open",guide:[["Typing","Type letters only. Ignore punctuation and case. A wrong letter needs a second try. Space is optional unless enabled in settings."],["Combat","Letters strike. A clean word restores barrier and charges the bell. Long words call lightning. A small emblem marks what comes after the last word."],["Voices","Blue words from copper deal extra damage. Shouts burst into flame. A golden thought grants barrier. Tab shows your hero’s special attack."],["Evasion","Keep typing to dodge a guardian’s attack. Saved strikes land as the wind-up ends. Diamonds above a foe show how many letters interrupt a spell."],["The toll","Six words before a red bell, a counter appears. Meet the clean word target at pace to silence a crossing or soften a guardian’s blow. If the guardian survives, type battle cries. Each extra toll hits harder."],["Forge","New passages, vows and salvaged items give ash. Press 4 to spend it. Reforge between fights for a full refund. Gear and upgrades carry over to the next hero."],["Checkpoint","A light marks the halfway point of a scene. If you fall, you can retry from there. F2 lets you read completed lines. Esc pauses time."]],backToGame:"To battle",checkpoint:"Unlocked chapters",attempt:"Journey",gained:"Ash gained",bestSpeed:"Top speed",saveError:"Loading failed. Open the standalone game or start it on a local server."},Le={ru:fi,en:ui},_e=["I","II","III","IV","V","VI"],pi=o=>Math.floor(o/60)+":"+String(Math.floor(o%60)).padStart(2,"0"),V=o=>document.getElementById(o),Oe=()=>matchMedia("(pointer:coarse)").matches,At=(o,e,t)=>`<button class="hud-key" data-action="${o}" id="btn-${o}" type="button" aria-label="${e}" title="${e}">${t}</button>`,$e=(o,e)=>{const t=V(o);t.textContent!==String(e)&&(t.textContent=String(e))};function Be(o,e,t){o.classList.remove(e),o.offsetWidth,o.classList.add(e),clearTimeout(Number(o.dataset[e])),o.dataset[e]=String(setTimeout(()=>o.classList.remove(e),t))}class mi{constructor(e){this.sim=e,this.render()}sim;stage=-1;lang="";last="";dirty=-1;refreshAt=0;count=-1;infoUntil=0;priority=-1;soundState;first=!0;prevPhase="";token="";lastCharge=-1;tipUntil=0;lastHP="";ticks="";render(){const{r:e,options:t}=this.sim;this.stage=e.stage,this.lang=t.lang,this.last="",this.dirty=-1,this.lastCharge=this.count=-1,this.prevPhase=this.lastHP=this.token="",this.ticks="",this.soundState=void 0;const s=Le[t.lang],a=Me[t.lang][this.sim.hero],i=e.stage===17?3:this.sim.finale?4:this.sim.chamber,n=i===4?Me[t.lang][this.sim.hero+1].name:s.ends[i],r=_(["chest","skull","bell","trophy","book"][i]);document.documentElement.lang=t.lang,document.title=t.lang==="ru"?"Vesperfall · Последнее слово":"Vesperfall · The Last Word",V("touchkeys").setAttribute("aria-label",s.type);const h=!!V("warn")&&!V("warn").hidden;V("hud").innerHTML=`
      <div id="status">
        <button id="portrait" data-action="bag" aria-label="${s.bag}" title="${s.bag} (Tab)">
          ${di()}<img alt="" src="${ye(ot(e.stage)+".png")}" draggable="false"><span id="level"></span><b id="forge-dot"></b>
        </button>
        <div id="bars">
          <div class="vital" id="vital"><div class="life"><div id="hp-lag"></div><div id="hp"></div><div id="barrier"></div></div><div id="hpText"></div></div>
          <div class="xp"><div id="xp"></div></div>
        </div>
      </div>
      <header id="location">
        <div id="locationTitle">${dt()}<span id="place"></span>${dt("flip")}</div>
        <div id="track"><i></i>${ze("node")}${ze("node")}${ze("node")}<i id="travel"></i><div id="ticks"></div></div>
        <div id="bossBar"><div id="bossHp"></div></div>
      </header>
      <nav id="actions" aria-label="${s.settings}">
        ${At("lang",s.lang,t.lang.toUpperCase())}
        ${At("sound",s.soundOff,_("sound"))}
        ${At("pause",s.pause+" (Esc)",_("pause"))}
      </nav>
      <div id="prompt">
        <div id="feedback" aria-live="polite"></div>
        <div id="chapterCard"><b>${a.name}</b> · ${a.title}</div>
        <div id="cadenceNote"></div>
        <div id="meter" title="${s.bell}"><div class="wire"></div><div id="charges"></div><div class="wire reverse"></div></div>
        <div id="textWindow" lang="${t.lang}">
          <div id="letterStrip"><div id="sentence"></div></div>
          <span id="endpoint" hidden data-goal="${i}" title="${s.endHelp} · ${n}">${r}<span>${n}</span></span>
        </div>
        <div class="beforePlay">
          <button data-action="forge" id="readyForge" type="button" aria-label="${s.readyToForge} (4)" hidden>${_("ash")} <span class="forgeName">${s.readyToForge}</span><span class="cost"></span><kbd>4</kbd></button>
          <div id="readyHint"></div>
        </div>
        <div id="score">
          <span id="cadence"><b id="speed">0</b><b id="paceWarning" hidden></b> ${s.speed}</span><i></i>
          <span id="acc" title="${s.precision}">100%</span><i></i>
          <span id="streakWrap" title="${s.chain}">${_("ash")}<b id="streak">0</b></span>
        </div>
      </div>
      <div id="warn" hidden>${s.nosave}</div>
    `,V("warn").hidden=!h,this.first=!0,this.update(!0)}resize(){this.first=!0,this.dirty=-1,this.last="",this.update(!0)}message(e,t=1,s=780,a="#f7c275"){const i=performance.now();if(this.infoUntil>i&&this.priority>t)return;this.priority=t,this.infoUntil=i+s;const n=V("feedback");n.textContent=e,n.style.color=a,n.style.setProperty("--life",s+"ms"),Be(n,"pop",s)}event(e){const{r:t,options:s}=this.sim,a=Le[s.lang];switch(e.kind){case"miss":Be(V("textWindow"),"wrong",230),t.phase==="ready"&&(V("readyHint").textContent=a.wrong,this.tipUntil=performance.now()+900);break;case"word":e.perfect&&Be(V("charges"),"gain",237),e.long&&e.perfect?this.message(a.storm,1,580,"#aedaff"):e.fast&&(e.value||0)%3===0&&this.message(a.bonus);break;case"vow":this.message(a.vowDone+"  +"+e.value+" "+a.ashReward,6,1620,"#ffde92");break;case"progress":{const i=t.vow;i&&this.message(a[i.kind+"Vow"]+"  "+i.count+"/"+i.goal,2,810,"#f2ca89");break}case"bell":{Be(V("meter"),"chime",650),this.message(e.heavy?a.echo:a.voiceNames[e.value??-1]||a.bell,4,900,"#ffdc83");break}case"level":this.message(a.level+" "+e.value,5,1110),Be(V("portrait"),"rise",830);break;case"parry":this.message(a.blocked,2,810,"#8edbff");break;case"revive":this.message(a.revived,6,1230);break;case"hurt":Be(V("status"),"hurt",240);break;case"enter":this.dirty=-1,this.last="",this.infoUntil=this.tipUntil=0;break;case"cast":e.boss&&!t.stats.parries&&e.spell==="summon"&&this.message(a.parry,3,1110,"#ffb08c");break;case"toll":this.message(e.perfect?a.softened:a.toll,5,1080,e.perfect?"#a7ead6":"#ff8266");break;case"dodge":t.stats.dodges<=2&&this.message(a.dodge,2,650,"#9ccffb");break;case"checkpoint":this.message(a.saving,5,1480,"#dbbd85");break;case"coda":this.infoUntil=0;break}}line(){const{r:e,options:t}=this.sim,s=e.text,a=this.sim.current,i=e.between&&t.strict,n=this.sim.book,r=this.sim.livingBoss,h=this.sim.tollActive,c=n.token(s),u=s.char===a.length,l=e.phase==="ready",d={...s,previous:[]},f=[],m=this.sim.answering;let g=0;for(let he=0;he<11&&n.next(d,r);he++){if(g++,l&&(d.line!==s.line||d.scene!==s.scene))continue;const We=n.token(d),Ls=d.word===0&&(d.line===0||d.trial!==void 0)?'<i class="stanza'+(h?" omen":"")+'" aria-hidden="true">'+_(h?"bell":"spark")+"</i> ":"";f.push(Ls+"<span "+(he?"":'id="peek" ')+'class="'+We.tone+'">'+We.raw+"</span>")}const y=g<11,b=f.join(" "),S=s.previous.join(" "),p=this.sim.tollGoal,w=[S,c.raw,b,s.char,i,t.scale,l,y,r,c.tone,s.trial,e.cadence,p].join("/");if(w===this.last)return;this.last=w;const v=V("sentence"),H=s.scene+"-"+s.line+"-"+s.word+"-"+(s.trial??""),x=!t.reduced&&!this.first&&H!==this.token&&!matchMedia("(prefers-reduced-motion: reduce)").matches?V("peek")?.getBoundingClientRect().left:void 0;this.token=H;const T=c.raw,A=c.offsets[s.char],$=u?'<span class="done">'+T+"</span>":i?'<span class="spaceCursor"><i></i></span>'+T:'<span class="done">'+T.slice(0,A)+'</span><span class="cursor">'+T[A]+"</span>"+T.slice(A+1);v.innerHTML=`<span id="read">${S}${S&&!i?" ":""}</span><span id="word" class="${c.tone}">${$}</span><span id="upcoming">${b?" "+b:""}</span>`,V("hud").classList.toggle("imminent",m),V("hud").classList.toggle("refrain",s.trial!==void 0);const L=Le[t.lang],C=e.cadence>=p;V("cadenceNote").classList.toggle("answered",C),$e("cadenceNote",s.trial!==void 0?L.gate:m?C?r?L.softened:L.stilled:L.answer+"  "+e.cadence+" / "+p:"");const I=V("textWindow"),E=V("endpoint");E.classList.toggle("snap",this.first||E.hidden||t.reduced),E.hidden=!y,E.classList.toggle("sealed",u),I.classList.toggle("finishing",y),I.ariaLabel=n.line(s).copy+(y?" · "+E.title:"");const B=I.clientWidth-(y?E.offsetWidth+6:0);V("letterStrip").style.width=B+"px";const N=V("word"),be=N.offsetWidth,re=B<510;let ue=l?Math.max(B*(re?.09:.115),(B-v.offsetWidth)/2):Math.max(B*.08,Math.min(B*(re?.22:.35),B*.87-be));if(be>B*.76){const he=N.querySelector(".cursor,.spaceCursor");he?ue=Math.min(ue,B*.63-he.offsetLeft):u&&(ue=B*.87-be)}if(i&&(ue=Math.max(B*.076,ue-N.firstElementChild.offsetWidth)),y){const he=ue+v.offsetWidth,We=he>B*.9;E.classList.toggle("docked",We),I.classList.toggle("inline-end",!We),E.style.transform="translate3d("+Math.round(We?B+3:he+Math.min(15,B*.05))+"px,0,0)"}else I.classList.remove("inline-end");const As="translate3d("+Math.round(ue)+"px,0,0)";if(x!=null){const he=Math.min(B*.73,x-I.getBoundingClientRect().left-(i?N.firstElementChild.offsetWidth:0));he>ue+3&&(v.classList.add("snap"),v.style.transform="translate3d("+Math.round(he)+"px,0,0)",v.offsetWidth)}v.classList.toggle("snap",this.first||l||t.reduced),v.style.transform=As,this.first=!1}update(e=!1){const{r:t,options:s,legacy:a,a:i}=this.sim;if(t.stage!==this.stage||this.lang!==s.lang){this.render();return}const n=performance.now(),r=Le[s.lang],h=t.phase==="ready",c=this.sim.boss,u=this.sim.chamber===2;if(this.soundState!==s.muted){this.soundState=s.muted;const f=V("btn-sound");f.innerHTML=_(s.muted?"mute":"sound"),f.title=s.muted?r.soundOn:r.soundOff,f.setAttribute("aria-label",f.title),f.setAttribute("aria-pressed",String(s.muted))}if(e||t.phase!==this.prevPhase||this.dirty!==this.sim.dirty){const f=Je[s.lang][this.sim.biome],m=Et(s.lang,t.stage);$e("place",m),V("location").classList.toggle("boss",u);const{book:g,chamber:y}=this.sim,b=[g.pages,y,t.text.scene].join("-");!u&&this.ticks!==b&&(this.ticks=b,V("ticks").innerHTML=Array.from({length:g.pages-1},(w,v)=>'<i class="'+(v<t.text.scene?"lit":"")+'" style="left:'+((v+1)/g.pages+y)*50+'%"></i>').join(""));const S=Me[s.lang][this.sim.hero];V("location").title=S.name+" · "+r.chapter+" "+_e[this.sim.biome]+" · "+f.name,V("hud").classList.toggle("coda",this.sim.coda),V("hud").classList.toggle("evasion",!!t.player.evade),V("hud").dataset.hero=String(this.sim.hero);for(const[w,v]of document.querySelectorAll("#track .node").entries())v.classList.toggle("done",w<this.sim.chamber),v.classList.toggle("current",w===this.sim.chamber);V("hud").classList.toggle("ready",h),V("hud").classList.toggle("clearing",t.phase==="clear"||t.phase==="fallen"),V("prompt").style.setProperty("--size",String(s.scale)),$e("level",t.level),V("portrait").title=r.bag+" · "+r.level+" "+t.level+" (Tab)";const p=a.upgrades.some(w=>qe(w)<=a.ash);if(V("forge-dot").hidden=!p,V("readyForge").hidden=!p||!h||Oe()&&document.activeElement!==V("touchkeys"),V("readyForge").querySelector(".cost").textContent=String(a.ash),V("xp").style.width=t.xp/ht(t.level)*100+"%",V("bars").title=r.hp+" "+t.player.hp+" / "+i.health+" · "+r.ward+" "+Math.round(t.player.shield)+" · "+r.xp+" "+t.xp+" / "+ht(t.level),$e("streak",t.stats.streak),$e("acc",t.stats.chars>0?Math.round(Ms(t)*100)+"%":"100%"),this.count!==i.bell&&(V("charges").innerHTML=Array.from({length:i.bell},()=>ze()).join(""),this.count=i.bell,this.lastCharge=-1),this.lastCharge!==t.charge){for(const[w,v]of[...V("charges").children].entries())v.classList.toggle("lit",w<t.charge);this.lastCharge=t.charge}h&&this.hint(),(t.phase==="ready"||t.phase==="fight"||t.phase==="clear")&&this.line(),this.prevPhase=t.phase,this.dirty=this.sim.dirty}this.tipUntil&&this.tipUntil<n&&(this.tipUntil=0,this.hint());const d=t.player.hp+"/"+i.health+"/"+Math.floor(t.player.shield);if(d!==this.lastHP||e){$e("hpText",t.player.hp+" / "+i.health);const f=Math.min(100,t.player.hp/i.health*100)+"%";V("hp").style.width=f,V("hp-lag").style.width=f,V("barrier").style.width=Math.min(100,t.player.shield/i.shield*100)+"%",V("status").classList.toggle("low",t.player.hp<i.health*.27),this.lastHP=d}if(u?V("bossHp").style.width=(c?c.health/c.max*100:0)+"%":V("travel").style.width=(this.sim.chamber+this.sim.progress)*50+"%",n>this.refreshAt||e){$e("speed",Wt(t));const f=t.phase==="fight"&&t.pace.strain>2.65,m=V("paceWarning");f&&m.hidden&&this.message(r.faster,4,1250,"#ffb37a"),m.hidden=!f,V("cadence").title=r.rhythm+" "+this.sim.goalCpm+" "+r.speed,f&&$e("paceWarning"," ↑ "+this.sim.goalCpm),this.refreshAt=n+215}}hint(){if(this.tipUntil>performance.now())return;const e=Le[this.sim.options.lang],t=this.sim.r.vow;if(this.sim.chamber===2&&!(Oe()&&document.activeElement!==V("touchkeys"))){V("readyHint").innerHTML=_("shield")+"<span>"+e.bossHint+"</span>";return}if(t&&!(Oe()&&document.activeElement!==V("touchkeys"))){const a=e[t.kind+"Vow"];V("readyHint").innerHTML=_("spark")+"<span>"+e.vow+" · "+a+" ×"+t.goal+"</span>";return}const s=Oe()&&document.activeElement!==V("touchkeys")?e.touch:this.sim.r.stats.words?e.nextType:e.type;V("readyHint").innerHTML=_("key")+"<span>"+s+"</span>"}}const Vt=o=>"<kbd>"+o+"</kbd>",F=(o,e,t="",s="",a=!1)=>`<button data-action="${o}" class="opt ${t}" ${a?"disabled":""}>${e}${s?Vt(s):""}</button>`,gi=o=>`<h1>${dt()}${o}${dt("flip")}</h1>`,Ke=o=>`<span class="currency">${_("ash")}${o}</span>`,D=(o,e)=>`<span class="stat"><strong>${e}</strong><small>${o}</small></span>`,is=o=>`<img class="item" alt="" draggable="false" src="${us(o.id)}">`,os=["#ffd16a","#acf48a","#6ce5e8","#ff8a4c","#9dcafa","#ff789a"],se=(o,e)=>_(o)+"<span>"+e+"</span>";class vi{constructor(e){this.sim=e}sim;pane="";trail=[];selected=0;boundary=0;nextChapter=0;entry=0;leaf=0;incoming;get pages(){return this.sim.legacy.folio.map((e,t)=>e?t:-1).filter(e=>e>=0)}get lang(){return this.sim.options.lang}get s(){return Le[this.lang]}get active(){return!!this.pane}get mandatory(){return this.pane==="loot"||this.pane==="fallen"||this.pane==="victory"}get waiting(){return performance.now()<this.boundary}get result(){const{r:e}=this.sim;return e.phase==="fallen"||e.phase==="victory"||e.phase==="loot"?e.phase:""}go(e,t=!1){e==="letters"&&(this.leaf=this.sim.legacy.folio[this.sim.r.stage]?this.sim.r.stage:this.pages.at(-1)??0),e!=="restore"&&(this.incoming=void 0),!e||e==="pause"||e===this.result?this.trail.length=0:this.pane!==e&&this.trail.push(this.pane),this.pane=e,this.selected=0,e===this.result&&e&&t?this.boundary=performance.now()+270:this.boundary=0,e==="archive"&&(this.selected=this.entry),e==="again"&&(this.selected=Math.min(5,this.sim.biome)),e&&document.activeElement===V("touchkeys")&&V("touchkeys").blur(),this.render()}back(){this.incoming=void 0,this.pane==="pause"?this.go(this.result):this.mandatory?this.go("pause"):(this.pane=this.trail.pop()??this.result,this.selected=0,this.boundary=0,this.render())}auto(){const e=this.sim.r;!this.active&&this.result&&(this.result!=="fallen"||e.player.death>=.94)&&this.go(this.result,!0)}render(){const e=V("overlays");if(V("game").classList.toggle("covered",!!this.pane),V("hud").inert=!!this.pane,!this.pane){e.replaceChildren();return}const t=this.s,s=this.content(),i=!this.mandatory?`<button data-action="back" class="modalClose" aria-label="${t.close}">${_("close")}</button>`:"",n=this.pane==="loot"||this.pane==="fallen"||this.pane==="victory";if(e.innerHTML=`<div class="veil ${this.pane}" role="dialog" aria-modal="true" aria-labelledby="modalHeading"><div class="veilBody">
      <section class="panel ${n?"open-panel":""}">
        ${i}${s}
      </section>
      </div></div>`,e.querySelector("h1")?.setAttribute("id","modalHeading"),this.select(this.selected,!1),this.pane==="letters"&&this.leaf===this.sim.r.stage&&this.sim.r.phase==="fight"){const r=e.querySelector(".reading");r.scrollTop=r.scrollHeight}this.pane==="loot"&&this.choices().forEach((r,h)=>r.addEventListener("pointerenter",()=>{this.pane==="loot"&&!this.waiting&&this.select(h,!1)}))}choices(){return[...document.querySelectorAll(".panel button[data-action]:not(.modalClose):not(:disabled), .panel input[type=range]")]}select(e,t=!0){const s=this.choices();s.length&&(this.selected=(e+s.length)%s.length,this.pane==="archive"&&this.selected<16&&this.record(this.selected),this.pane==="loot"&&s.forEach((a,i)=>a.classList.toggle("selected",i===this.selected)),t&&(s[this.selected].focus({preventScroll:!0}),s[this.selected].scrollIntoView({block:"nearest"})))}key(e){const t=e.key;if(this.waiting)return"";if(t==="Escape")return"back";if(t==="F2")return this.pane==="letters"?"back":this.pane==="files"?"":"letters";if(t==="4"&&["pause","bag","loot","fallen","victory"].includes(this.pane))return"forge";if(this.pane==="forge"&&/^[1234]$/.test(t))return"buy-"+(Number(t)-1);if(this.pane==="letters"&&["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"].includes(t)){const s=document.querySelector(".reading"),a=t.startsWith("Page")?s.clientHeight*.8:60;return s.scrollTop=t==="Home"?0:t==="End"?s.scrollHeight:s.scrollTop+a*(t.endsWith("Up")?-1:1),""}if(this.pane==="letters"&&(t==="ArrowLeft"||t==="ArrowRight"))return this.turnLetter(t==="ArrowLeft"?-1:1),"";if(t==="Tab"&&(this.pane==="bag"||this.pane==="pause"))return this.pane==="bag"?"back":"bag";if(this.pane==="loot"&&/^[123]$/.test(t))return"loot-"+(Number(t)-1);if(this.pane==="settings"&&document.activeElement instanceof HTMLInputElement&&["ArrowLeft","ArrowRight","PageUp","PageDown","Home","End"].includes(t))return"native";if(t==="Tab")return this.select(this.selected+(e.shiftKey?-1:1)),"";if(["ArrowLeft","ArrowUp","ArrowDown","ArrowRight"].includes(t)){const s=this.pane==="archive"&&(t==="ArrowDown"||t==="ArrowUp")?4:1;return this.select(this.selected+(["ArrowLeft","ArrowUp"].includes(t)?-s:s)),""}if(t==="Enter"||t===" "&&!this.mandatory){const s=document.activeElement;return s instanceof HTMLInputElement?"":(V("overlays").contains(s)&&s.dataset.action?s:this.choices()[this.selected])?.dataset.action||""}return""}details(e){const t=Ys(e,this.lang),s=Us(e,this.lang);return s?t+'<small class="inscription">'+ze("lit")+s+"</small>":t}turnLetter(e){const t=this.pages;this.pane!=="letters"||t.length<2||(this.leaf=t[(t.indexOf(this.leaf)+e+t.length)%t.length],this.selected=0,this.render())}record(e){if(this.pane!=="archive"||e<0||e>15)return;this.entry=this.selected=e,document.querySelectorAll(".codex button").forEach((a,i)=>a.setAttribute("aria-pressed",String(i===e)));const s=this.sim.legacy.catalogue[e];V("record").innerHTML=s?this.gearCard(s,e>>2):'<div class="yet">'+tt[this.lang][e>>2]+" · "+this.s.undiscovered+"</div>"}gearCard(e,t){const{lang:s}=this;return e?`<div class="kit" style="--tier:${mt[e.tier]}">${is(e)}
        <div><small>${tt[s][t]} · ${Ut(e,s)}</small>
        <b>${st[s][e.id]}</b><span>${this.details(e)}</span></div></div>`:`<div class="kit empty">${_(["sword","shield","spark","book"][t])}<div><small>${tt[s][t]}</small><b>${this.s.none}</b></div></div>`}lootCard(e,t){const{lang:s,s:a,sim:i}=this,n=i.r.kit[Ze(e)];return`<button data-action="loot-${t}" class="lootCard" style="--tier:${mt[e.tier]}">
      <span class="lootType">${Ut(e,s)} · ${tt[s][Ze(e)]}</span>
      <span class="lootPic">${is(e)}</span>
      <strong>${st[s][e.id]}</strong>
      <span class="desc">${this.details(e)}</span>
      <span class="worn">${a.worn} · ${n?st[s][n.id]:a.none}
      ${n?"<em>"+this.details(n)+"</em>":""}</span>
      <span class="equip">${Vt(String(t+1))} ${a.take} ${Ke(i.lootValue(t))}</span>
    </button>`}voiceCard(e,t=!1){const{s,sim:a}=this,i=a.voice===e,n=a.legacy.hymn<0?s.automatic:s.pinned,r=t?s.voices+" · "+n:i?n:"";return`<button data-action="${t?"voices":"tune-"+e}" style="--tier:${os[e]}" class="kit voice ${i?"active":""}" ${t?"":'aria-pressed="'+i+'"'}>
      <img class="item" alt="" draggable="false" src="${gt(e)}">
      <div>${r?"<small>"+r+"</small>":""}<b>${s.voiceNames[e]}</b><span>${s.voiceText[e]}</span></div>
      ${t?_("arrow"):ze(i?"lit":"")}
    </button>`}content(){const{sim:e,lang:t,s}=this,{options:a,r:i,legacy:n,a:r}=e,h=Je[t][e.biome],c=Me[t][e.hero],u=e.book.source.at(-1).at(-1).copy,l=Me[t][e.hero+1],d=n.upgrades.some(p=>n.ash>=qe(p)),f=Ke(n.ash),m=p=>gi(p),g=F("back",s.back,"quiet","Esc"),y=F("forge",se("ash",s.smith)+" "+f,"quiet"+(d?" hot":""),"4"),b=`<div class="numbers">${D(s.time,pi(i.stats.time))}${D(s.words,i.stats.words)}${D(s.speed,da(i))}${D(s.precision,i.stats.chars?Math.round(Ms(i)*100)+"%":"—")}${D(s.kills,i.stats.kills)}</div>`,S=`<p class="kicker">${c.name} · ${c.title} · ${h.name}</p>`;switch(this.pane){case"pause":return m(s.pause)+S+b+`
        <div class="menu-list">
          ${F("resume",se("play",s.resume),"main","Esc")}
          ${F("bag",se("bag",s.bag),"","Tab")}
          ${F("forge",se("ash",s.smith)+f,"","4")}
          ${F("letters",se("book",s.read),"","F2")}
          ${F("settings",se("sound",s.settings))}
          ${F("help",se("book",s.how))}
        </div>
        ${F("again",s.newRun,"quiet")}
        <p class="footnote">${V("warn").hidden?s.save:s.nosave}</p>`;case"bag":return m(c.name)+`<div class="gift"><img src="${ye(ot(i.stage)+".png")}" alt=""><p><b>${c.role} · ${c.power}</b> ${c.skill}</p></div><div class="numbers">
        ${D(s.level,i.level)}${D(s.hp,r.health)}${D(s.power,Math.round(r.attack*100)+"%")}
        ${D(s.chance,Math.round(r.crit*100)+"%")}</div>
        <div class="kits">${i.kit.map((p,w)=>this.gearCard(p,w)).join("")}</div>
        ${e.voices?this.voiceCard(e.voice,!0):""}
        <div class="row-btn bag-actions">${g}${F("archive",se("book",s.log),"quiet")}${y}</div>`;case"archive":return m(s.log)+`<div class="numbers small">
        ${D(s.collection,n.catalogue.filter(Boolean).length+"/16")}${D(s.vows,n.vows)}
        ${D(s.victories,n.wins)}${D(s.bestRound,n.cleared+"/18")}</div>
        <div class="codex">${n.catalogue.map((p,w)=>{const v='<img alt="" class="item" draggable="false" src="'+us(w)+'">',H=p?st[t][w]:s.undiscovered;return`<button style="--tier:${p?mt[p.tier]:"#57463f"}" class="${p?"known":"unknown"}" data-action="read-${w}" aria-label="${H}" title="${H}">${v}</button>`}).join("")}</div>
        <div id="record" aria-live="polite"></div>`+(this.pages.length?`<div class="row-btn">${g}${F("letters",se("book",s.letters),"quiet","F2")}</div>`:g);case"letters":{const p=this.leaf,w=Math.floor(p/3),v=Me[t][et(p)],H=rt(t,p),M=v.name+" · "+v.title+" · "+Et(t,p),x=n.folio[p],T=x>=H.flat().length?hs(p):"./world/"+Rt[w]+".webp",A=(L,C)=>this.pages.length>1?`<button data-action="leaf-${L}" aria-label="${C}" class="pageTurn ${L}">${_("arrow")}</button>`:"<i></i>",$=H.map(L=>{const C=L.filter(I=>I.number<x);return C.length?"<p>"+C.map(({copy:I,tone:E})=>(I.startsWith("—")||I.startsWith("“")?"<br>":"")+'<span class="'+E+'">'+I+"</span>").join(" ").replace(/^<br>/,"")+"</p>":""}).join("");return`<h1 class="leafTitle">${A("left",s.previousLetter)}<b>${M}</b>${A("right",s.nextLetter)}</h1>
          <article class="reading" aria-live="polite">
            <img class="folioArt" src="${ye(T)}" alt="" draggable="false">
            <div class="prose">${$||"<p>"+s.readHint+"</p>"}</div>
            <b class="folioEnd">${x>=H.flat().length?_("spark"):"···"}</b>
          </article><div class="row-btn">${g}<span class="leafCount">${Math.max(1,this.pages.indexOf(p)+1)} / ${Math.max(1,this.pages.length)}</span></div>`}case"voices":return m(s.voices)+`<p class="copy">${s.tuning}</p>
        <div class="kits">${Array.from({length:e.voices},(p,w)=>this.voiceCard(w)).join("")}</div>
        <button data-action="tune-auto" class="setting" role="switch" aria-checked="${n.hymn<0}"><span>${s.follow}</span><b>${n.hymn<0?s.on:s.off}</b></button>`+g;case"forge":return m(s.smith)+`
        <div class="forgeTop">${f}</div><p class="copy">${s.forgeIntro}</p>
        <div class="forgeList">${n.upgrades.map((p,w)=>{const v=qe(p),H=n.ash>=v;return`<button class="forgeBuy ${H?"can":""}" data-action="buy-${w}" ${H?"":"disabled"}>
            ${_(["heart","sword","shield","spark"][w])}
            <span class="passive"><b>${Vt(String(w+1))} ${s.forgeNames[w]} <span>${Array.from({length:5},(M,x)=>ze(x<p?"lit":"")).join("")}</span></b>
            <small>${s.forgeText[w]}</small></span>
            <span class="buyCost">${p===5?s.max:Ke(v)}</span></button>`}).join("")}</div>
        <div class="numbers small">${D(s.hp,r.health)}${D(s.power,Math.round(r.attack*100)+"%")}${D(s.ward,r.shield)}${D(s.chance,Math.round(r.crit*1e3)/10+"%")}</div>
        <p class="footnote">${e.canRefund?s.refundHint:s.forgeAtRest}</p>
        <div class="row-btn">${g}${e.canRefund?F("refund",s.resetSmith,"quiet"):""}</div>`;case"help":return m(s.how)+`<div class="guide">${s.guide.map(([p,w])=>`<p><b>${p}</b>${w}</p>`).join("")}</div>`+g;case"settings":{const p=(v,H)=>`<button data-action="toggle-${v}" class="setting" role="switch" aria-checked="${a[v]}"><span>${H}</span><b>${a[v]?s.on:s.off}</b></button>`,w=(v,H,M,x,T)=>`<label class="setting" for="slider-${v}">${H}<div><input id="slider-${v}" data-setting="${v}" type="range" min="${M}" max="${x}" step="${T}" value="${a[v]}"><output>${Math.round(a[v]*100)}%</output></div></label>`;return m(s.settings)+`<div class="settingsList">
            <button data-action="lang" class="setting"><span>${s.lang}</span><b>${t==="en"?"English":"Русский"}</b></button>
            <button data-action="mode" class="setting"><span>${s.difficulty}</span><b>${s.modes[["story","normal","nightmare"].indexOf(a.difficulty)]} ›</b></button>
            <p class="paceNote">${s.modeNotes[["story","normal","nightmare"].indexOf(a.difficulty)]} · ${s.rhythm} ${e.goalCpm} ${s.speed}</p>
            ${w("music",s.music,0,1,.05)}${w("effects",s.sfx,0,1,.05)}
            ${w("scale",s.textSize,.8,1.35,.05)}
            ${p("strict",s.spaces)}${p("numbers",s.numbers)}${p("reduced",s.reduced)}
            ${p("muted",s.soundOff)}
          </div><div class="row-btn">${g}${F("files",se("book",s.files),"quiet")}</div>`}case"files":return m(s.files)+`<p class="copy">${s.transfer}</p>
        <div class="menu-list">${F("download",se("book",s.exportSave),"main")}${F("upload",se("arrow",s.importSave))}</div>
        <p id="fileStatus" class="footnote" role="status"></p>`+g;case"restore":{const p=this.incoming,w=Je[t][p.biome].name;return m(s.replace)+`<p class="kicker">${s.chapter} ${_e[p.biome]} · ${w}</p>
          <div class="numbers">${D(s.level,p.r.level)}${D(s.words,p.r.stats.words)}${D(s.ashes,p.legacy.ash)}${D(s.victories,p.legacy.wins)}</div>
          <p class="copy">${s.replaceBody}</p>
          ${F("download",s.exportSave,"quiet")}
          <div class="row-btn">${g}${F("apply-save",s.load,"main")}</div>`}case"loot":{const p=e.finale,w=p?'<p class="kicker">'+s.nextBook+" "+_e[e.hero+1]+"</p>":S,v=m(p?l.name+" · "+l.title:e.chamber===2?s.voiceNames[e.biome]:s.choose);return w+v+(e.chamber===2?`<div class="rewardVoice" style="--tier:${os[e.biome]}">
          <img src="${gt(e.biome)}" alt="">${p?s.voiceNames[e.biome]+" · ":""}${s.voiceText[e.biome]}</div>`:"")+`<div class="offers">${i.offers.map((H,M)=>this.lootCard(H,M)).join("")}</div>
          <div class="row-btn bounty">${F("loot-2",s.salvage+" "+Ke(e.lootValue(2))+' <span class="heal">+24 '+s.salve+"</span>","scrap","3")}${y}</div>
          <p class="footnote explain">${s.swapNote}</p>`}case"fallen":{const[p,w,v,H]=n.upgrades,M=Wt(i),x=M&&M<e.goalCpm?`${s.lastPace} — ${M} ${s.speed}. ${s.rhythm} — ${e.goalCpm} ${s.speed}. ${s.restKey}`:s.paceHint,T=i.cause==="pace"?x:i.cause==="trial"&&(w<5||H<5)?s.powerHint:i.cause==="toll"&&i.ringing<e.tollGoal?s.tickHint:p<5||v<5?s.guardHint:s.streakHint;return`<img class="endItem" alt="" src="${ye(ot(i.stage)+".png")}">`+m(s.lose)+S+b+`<p class="copy epilogue">${T}</p>
          ${i.reserve?'<p class="kicker">'+s.reserved+" +"+Ke(i.reserve)+"</p>":""}
          <div class="menu-list">
            ${F("retry",e.checkpoint?s.againFrom:s.retry,"main","Enter")}
            ${F("forge",se("ash",s.smith)+f,d?"hot":"","4")}
            ${a.difficulty!=="story"?F("assist",se("book",s.assist)):""}
            ${F("again",s.newRun,"quiet")}
          </div>`}case"victory":return`<img class="endItem" alt="" src="${gt(5)}">`+m(s.win)+`<p class="copy epilogue">${u}</p>`+b+`<div class="numbers small">${D(s.best,i.stats.best)}${D(s.gained,i.stats.runes)}${D(s.dodges,i.stats.dodges)}</div>
          <div class="menu-list">
            ${F("letters",se("book",s.read),"main","F2")}
            ${F("again",s.newRun)}
            ${F("archive",s.log,"quiet")}
          </div>`;case"again":return m(s.newRun)+`<div class="castGrid">${Me[t].map((p,w)=>{const v=w*2,H=v>n.opened;return`<article class="castPage ${H?"locked":""} ${w===e.hero?"chosen":""}">
            <div class="panelArt"><img src="${ye(ot(w*6)+".webp")}" alt="" draggable="false">
              <div><small>${s.book} ${_e[w]}</small><b>${p.name}</b></div></div>
            <div class="bookTitle">${p.title}</div>
            ${[v,v+1].map(M=>`<button data-action="chapter-${M}" class="chapter ${M===e.biome?"here":""}" ${M>n.opened?"disabled":""}>
              <span>${_e[M]}</span>${Je[t][M].name}${_(M<=n.opened?"arrow":"shield")}</button>`).join("")}
            <small>${H?s.closed+" "+Me[t][w-1].title:p.role+" · "+p.power}</small>
          </article>`}).join("")}</div><div class="row-btn">${g}${F("letters",se("book",s.read),"quiet","F2")}</div>`;case"confirm":return m(s.confirm)+`<p class="copy">${s.confirmBody}</p><div class="row-btn">${g}${F("begin",s.begin,"main")}</div>`;default:return""}}}const z=wa(),Q=z.options,ns=V("world"),me=V("touchkeys");J.preload();async function yi(){const[o]=await Promise.all([La(),document.fonts.load("32px Pixellari"),document.fonts.load("20px Tiny5")]),e=new li(o,z,()=>J.play("step")),t=V("game");e.theatre.onChange=p=>{t.classList.toggle("changing",p),p&&J.play("curtain")};const s=new mi(z),a=new vi(z),i=V("saveFile");i.addEventListener("change",async()=>{const p=i.files?.[0];if(i.value="",!p||a.pane!=="files")return;const w=V("fileStatus"),v=p.size<=Ss?await p.text().catch(()=>""):"";if(!w.isConnected)return;const H=Ts(v);if(!H){w.textContent=a.s.badFile;return}a.incoming=H,a.go("restore")});let n=!1,r=0,h=0,c=z.r.stage,u=z.r.phase,l=-1,d=!1,f="";const m=(p=!1)=>{ka(z,p)||(V("warn").hidden=!1),r=performance.now(),l=z.dirty},g=()=>{J.volume(Q.music,Q.effects),J.mute(Q.muted),document.body.classList.toggle("reduce",Q.reduced),me.lang=Q.lang,me.setAttribute("aria-label",Le[Q.lang].type);const p=Q.lang==="ru"?"Пропустить · Пробел":"Skip · Space";V("curtainSkip").setAttribute("aria-label",p),V("curtainSkip").title=p};g(),z.r.phase==="fight"?a.go("pause"):a.auto(),J.pause(a.active&&!a.mandatory);const y=p=>{if(!p||!n)return;if(J.unlock(),e.theatre.skip(),p==="skip"){a.active||z.skip();return}const w=a.pane,v=document.activeElement;v&&v!==me&&!v.matches('input[type="range"]')&&v.blur();const H=["muted","reduced","strict","numbers"];switch(p){case"lang":z.language(Q.lang==="ru"?"en":"ru"),g(),a.render(),s.update(!0);break;case"sound":Q.muted=!Q.muted,g();break;case"files":a.go("files");break;case"letters":a.go("letters");break;case"leaf-left":case"leaf-right":a.turnLetter(p==="leaf-left"?-1:1);break;case"download":{const x=document.createElement("a");x.download="Vesperfall-"+new Date().toISOString().slice(0,19).replace(/:/g,"-")+".json",x.href=URL.createObjectURL(new Blob([Is(z)],{type:"application/json"})),document.body.append(x),x.click(),x.remove(),setTimeout(()=>URL.revokeObjectURL(x.href),3e4);return}case"upload":i.click();return;case"apply-save":{if(a.pane!=="restore"||!a.incoming)return;z.restore(a.incoming),g(),a.go("pause");break}case"pause":case"settings":case"bag":case"archive":case"voices":case"forge":case"help":case"again":a.go(p);break;case"back":a.back();break;case"resume":a.go(a.result);break;case"retry":z.retry(),a.go("");break;case"assist":z.difficulty("story"),z.retry(),a.go("");break;case"begin":z.restart(a.nextChapter),a.go("");break;case"refund":a.pane==="forge"&&z.refund()&&a.render();break;case"mode":{const x=["story","normal","nightmare"];z.difficulty(x[(x.indexOf(Q.difficulty)+1)%3]),a.render();break}default:{const x=Number(p.split("-")[1]);if(p.startsWith("loot-")&&!a.waiting&&a.pane==="loot")z.choose(x),a.go("");else if(p.startsWith("chapter-")&&x>=0&&x<=z.legacy.opened)a.nextChapter=x,a.result==="victory"||a.result==="fallen"||!z.r.stats.chars?(z.restart(x),a.go("")):a.go("confirm");else if(p.startsWith("read-"))a.record(x);else if(p.startsWith("tune-")){const T=p==="tune-auto"?z.legacy.hymn<0?z.voice:-1:x;z.tune(T)&&a.back()}else if(p.startsWith("buy-"))z.upgrade(x)&&a.render();else if(p.startsWith("toggle-")){const T=H.find(A=>"toggle-"+A===p);T&&(Q[T]=!Q[T],g(),a.render())}}}a.active&&!a.mandatory?(J.play("open"),J.pause(!0)):(J.pause(!1),w&&!a.active?J.play("close"):p.startsWith("loot-")||J.play("select")),!a.active&&Oe()&&d&&!document.hidden&&me.focus({preventScroll:!0}),z.dirty++,s.update(!0),m(!0)};window.addEventListener("keydown",p=>{if(!(!n||p.isComposing||p.ctrlKey||p.metaKey||p.altKey)){if(p.repeat||J.unlock(),!a.active&&z.canSkip&&(p.key===" "||p.key==="Enter")){p.preventDefault(),p.repeat||z.skip();return}if(!(!a.active&&e.theatre.active&&(!["Escape","Enter","Tab","F2","4"].includes(p.key)&&!ws(p.key,Q.lang)||(p.preventDefault(),p.repeat)||(e.theatre.skip(),["Escape","Enter"," "].includes(p.key))))){if(a.active){const w=p.repeat&&!p.key.startsWith("Arrow")?"":a.key(p);w!=="native"&&p.preventDefault(),w&&w!=="native"&&y(w);return}if(p.key==="4"||p.key==="F2"){p.preventDefault(),p.repeat||y(p.key==="4"?"forge":"letters");return}if(p.key==="Escape"||p.key==="Tab"){p.preventDefault(),p.repeat||y(p.key==="Escape"?"pause":"bag");return}p.key.length===1&&(p.preventDefault(),!p.repeat&&(z.type(p.key),s.update()))}}}),me.addEventListener("beforeinput",p=>{p.preventDefault(),!(a.active||!n)&&p.inputType==="insertText"&&p.data?.length===1&&(J.unlock(),e.theatre.skip(),z.type(p.data),s.update())}),me.addEventListener("input",()=>{!a.active&&me.value.length===1&&(e.theatre.skip(),z.type(me.value),s.update()),me.value=""}),t.addEventListener("click",p=>{const v=p.target.closest("[data-action]")?.dataset.action;if(v){y(v);return}if(!a.active&&n){if(J.unlock(),e.theatre.skip(),z.skip())return;Oe()&&(d=!0,me.focus({preventScroll:!0}),s.update(!0))}}),document.addEventListener("input",p=>{const w=p.target,v=w.dataset.setting;if(v!=="music"&&v!=="effects"&&v!=="scale")return;Q[v]=Number(w.value);const H=w.nextElementSibling;H&&(H.textContent=Math.round(Q[v]*100)+"%"),g(),s.update(!0),m()});const b=()=>{n&&(z.r.phase==="fight"&&!a.active&&(a.go("pause"),J.pause(!0)),m())};window.addEventListener("blur",b),document.addEventListener("visibilitychange",()=>{document.hidden&&b()}),window.addEventListener("pagehide",()=>m());const S=()=>{const p=window.visualViewport,w=V("game"),v=p&&Oe()&&p.scale===1&&p.height<innerHeight-60;w.classList.toggle("keyboard-open",!!v),p&&v?(w.style.height=Math.round(p.height)+"px",w.style.top=Math.round(p.offsetTop)+"px"):(w.style.removeProperty("height"),w.style.removeProperty("top")),s.resize()};window.addEventListener("resize",S),window.visualViewport?.addEventListener("resize",S),window.visualViewport?.addEventListener("scroll",S),ns.addEventListener("webglcontextlost",b,!0),Fa(ns,e,p=>{const w=a.active;n&&!a.active&&z.update(p),t.classList.toggle("cutscene",z.canSkip);const v=z.coda?z.finale&&z.book.lastLine(z.r.text)?2:1:0;J.scene(z.biome,z.livingBoss&&z.r.phase==="fight",v);const H=z.drain();for(const T of H){const A=R((T.x-e.cameraX)/350,-.87,.87);J.event(T,A),e.event(T),s.event(T)}a.auto();const M=u!==z.r.phase||z.r.stage!==c,x=f!==a.pane;return f=a.pane,M?(u=z.r.phase,c=z.r.stage,m(!0)):(z.r.phase==="fight"&&!w&&performance.now()-r>1500||l!==z.dirty&&performance.now()-r>3e3)&&m(),(!a.active||M||H.length)&&s.update(),h++,!w||M||x||h<3||H.length>0},()=>{n=!0,V("loading").classList.add("off"),V("game").dataset.ready="true",s.update(!0)})}yi().catch(o=>{console.error(o);const e=V("loading");e.classList.add("error"),e.textContent=Le[Q.lang].saveError});

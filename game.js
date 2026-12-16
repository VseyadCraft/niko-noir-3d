const $=s=>document.querySelector(s), app=$('main'), art=$('template').innerHTML;
const btn=(label,js,cl='alt',attr='')=>'<button class="'+cl+'" onclick="'+js+'" '+attr+'>'+label+'</button>',go=(t,f)=>btn(t,f,'go'),mini=(t,f)=>btn(t,f,''),box=t=>'<div class="box">'+t+'</div>',num=n=>String(n).padStart(2,'0'),arr=n=>Array.from({length:n},(_,i)=>i),bar=(x,y)=>'<div class="bar"><div style="width:'+100*x/y+'%"></div></div>',pick=(a,i)=>a[i%a.length];
let db={done:0,free:Array(13).fill(0),daily:{},bow:0,level:1},temp=false;
try{Object.assign(db,JSON.parse(localStorage.nikoNoirFieldNotesStoryV1||'{}'))}catch{temp=true}
let nick=location.hash.slice(1);
try{nick=decodeURIComponent(nick)}catch{nick=''}
if(/^[а-яёА-ЯЁ]{2,20}$/.test(nick)){db.name=nick;document.cookie='nkFieldNotes='+encodeURIComponent(nick)+'; Max-Age=31536000; Path=/; SameSite=Lax; Secure'}
if(!db.name)try{db.name=decodeURIComponent(document.cookie.match(/(?:^|; )nkFieldNotes=([^;]+)/)?.[1]||'')}catch{}
function save(){try{localStorage.nikoNoirFieldNotesStoryV1=JSON.stringify(db)}catch{temp=true}}
function nameOf(){return /^[а-яёА-ЯЁ]{2,20}$/.test(db.name)?db.name:'Напарница'}
save();
let epoch=0,mode,kind,id,diff,task,seed,locked,day,level,chapter;
function today(){const t=new Date();return t.getFullYear()+'-'+num(t.getMonth()+1)+'-'+num(t.getDate())}
function total(){return db.done+db.free.reduce((a,b)=>a+b,0)+Object.values(db.daily).reduce((a,b)=>a+b,0)}
const paths=['M3 9L12 3L21 9V21H3ZM9 21V14H15V21','M3 6H10L12 8H21V20H3ZM3 10H21','M6 4H18L22 11L12 21L2 11ZM2 11H22M12 4L8 11L12 21L16 11Z','M12 21C9 18 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8C22 14 15 18 12 21Z'];
function page(body,tab=0,back='settings()',close=false){
music.stop();epoch++;app.innerHTML='<nav>'+mini('<b>♦</b> Бюро Нико','home()')+music.icon()+mini(close?'× Выйти':total()+' ✦ &nbsp; ⋯',back)+'</nav><section>'+body+'</section><footer>'+['Дом','Дела','Игротека','Альбом'].map((t,i)=>btn('<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'+t,['home()','cases()','arcade()','album()'][i],tab===i?'sel':'',tab===i?'aria-current="page"':'')).join('')+'</footer>';scrollTo(0,0)}
function dog(i=db.bow){
let color=palette[i],night=i%2,sky=night?'#26394c':'#ebd9c4',building=night?'#152536':'#c6a586';
return '<div class="hero" role="button" aria-label="Погладить Нико" tabindex="0" onclick="pet(this)" onkeydown="if(event.keyCode===13||event.keyCode===32){event.preventDefault();pet(this)}" style="background:'+sky+'"><svg class="scene" viewBox="0 0 400 290" preserveAspectRatio="xMidYMax slice"><circle cx="318" cy="58" r="31" fill="#fff1cd"/>'+arr(17).map(j=>{let y=116+(j*73+i*19)%120;return '<path d="M'+j*25+' 290V'+y+'h26V290" fill="'+building+'"/>'+arr(3).map(k=>'<rect x="'+(j*25+6)+'" y="'+(y+12+k*21)+'" width="6" height="10" fill="#ffebbf"/>').join('')}).join('')+'<path d="M0 253H400V290H0Z" fill="'+color+'"/></svg>'+art.replace('#eddfce',night?'#f0d7b4':'#f6ead7').replace('#bb3027',color).replace('#db4935',color)+'</div>'}
function entry(mark,title,sub,js,active=false){return btn('<span class="num">'+mark+'</span><span><strong>'+title+'</strong><aside>'+sub+'</aside></span><b>›</b>',js,'entry'+(active?' active':''))}
function nightEntry(){return entry('♦','Ночной архив','Новое дело и десять игр','NikoEdition.open()')}
function n3Cover(){
 return '<div class="n3-home"><div><div class="n3-overline"><span aria-hidden="true"></span>Карманный детектив · 12 дел</div><h1>Секрет Нико</h1><p>Лампа горит. Нико ждёт у стола. Из театра исчезло письмо, и след ещё свежий.</p>'+go('Открыть дело','begin()')+'<br>'+btn('Познакомиться с Нико','kennel()','n3-secondary')+'</div><button class="n3-diorama" type="button" aria-label="Погладить Нико" onclick="pet(this)"><span class="n3-stage-props" aria-hidden="true"></span><span class="n3-stage-art" aria-hidden="true">'+art+'</span><span class="n3-frame" aria-hidden="true"></span><span class="n3-pet-label" aria-hidden="true">Погладить Нико</span></button></div><div class="n3-below">'+nightEntry()+entry('♡','Живой Нико','Погладить, угостить и поиграть','kennel()')+'</div>';
}
function home(){
let n=Math.floor(db.done/6),d=db.daily[today()]||0;
if(!db.begun)return page(n3Cover());
page('<small>'+nameOf()+' • '+(n<12?'Дело '+num(n+1)+' / 12':'Все дела раскрыты')+'</small><h1>'+(n<12?episodes[n][0]:'Секрет раскрыт')+'</h1>'+dog()+(n<12?'<div class="row"><small>Улики</small><small>'+db.done%6+' из 6</small></div>'+bar(db.done%6,6)+go(db.done%6?'Продолжить дело':'Открыть дело','intro('+n+')'):go('Твоё письмо','letter()'))+entry('♡','Живой Нико','Погладить, угостить и поиграть','kennel()')+entry('♫','Окна города','Сочини мелодию на ночных улицах','music.open()')+entry('☼','Задачи дня',d===3?'На сегодня всё!':d+' из 3 · новый набор каждый день','daily()')+nightEntry()+entry('♢','Свободная игра','13 головоломок · 3 сложности','arcade()')+entry('♡','Вечер вдвоём','Вытянуть карту на двоих','dateCards()')+(temp?'<p>Сохранение недоступно в этом режиме браузера.</p>':''))}
function begin(){db.begun=true;save();intro(0)}
function cases(){page('<small>Сюжет · '+db.done+' / 72</small><h1>Архив дел</h1>'+bar(db.done,72)+episodes.map((e,i)=>entry(num(i+1),e[0],db.done>=i*6+6?'Раскрыто · играть снова':db.done>=i*6?(db.done%6)+' из 6 улик':'Сначала раскрой дело '+i,db.done>=i*6?'intro('+i+')':'intro('+Math.floor(db.done/6)+')',i===Math.floor(db.done/6))).join(''),1)}
function intro(i){db.begun=true;save();let p=Math.min(6,db.done-i*6);page('<small>Дело '+num(i+1)+'</small><h1>'+episodes[i][0]+'</h1>'+dog(i)+'<p>'+episodes[i][1]+'</p>'+go(p===6?'Пройти заново':p?'Продолжить с улики '+(p+1):'Искать улики','play(0,'+(i*6+p%6)+')')+(p?arr(p).map(j=>entry('✓',modes[story(i*6+j)][1],'Улика '+(j+1),'play(0,'+(i*6+j)+')')).join(''):'')+(p===6?btn('Читать развязку','outro('+i+')'):''),1)}
function outro(i){page('<small>Дело раскрыто</small><h1>'+episodes[i][0]+'</h1><div class="seal">'+icons[i]+'</div>'+box(episodes[i][2])+'<p>В альбоме новая находка и бабочка для Нико.</p>'+go(i===11?'Прочитать письмо':'Следующее дело',i===11?'letter()':'intro('+(i+1)+')')+btn('В альбом','album()'),3)}
function letter(){page('<small>Только для тебя</small><h1>'+nameOf()+' ♥</h1><div class="box letter">Любимая, я хотел подарить тебе маленькое приключение, где ты главная героиня, а Нико досталась самая ответственная роль.<br><br>Последний фокус совсем простой. Оторвись от экрана и попроси у меня объятие. Можно сколько угодно раз.<br><br>Где бы мы ни жили, мой любимый вечер — тот, когда мы втроём.<br><br><i>Люблю тебя ♥</i></div>'+go('В альбом','album()'),3)}
function album(){
let n=Math.floor(db.done/6);
page('<small>'+n+' из 12 находок</small><h1>Альбом Нико</h1>'+dog()+'<h3>Примерочная</h3><aside>Каждое дело открывает новый цвет бабочки.</aside><div>'+palette.map((c,i)=>btn(i===db.bow?'✓':i>=Math.max(1,n)?'·':'','wear('+i+')','', 'style="margin:3px;background:'+c+';width:42px;height:42px;color:white" aria-label="Цвет '+(i+1)+'" '+(i>=Math.max(1,n)?'disabled':''))).join('')+'</div>'+(n===12?go('Твоё письмо','letter()'):'')+entry('♡','Вечер вдвоём','Колода сюрпризов · без счёта и таймера','dateCards()')+'<h2>Достижения</h2>'+[['Первый след',total()>0],['Универсал',db.free.every(x=>x>0)],['Три рассвета',Object.values(db.daily).filter(x=>x===3).length>=3],['Сотня улик',total()>=100]].map(([t,v])=>'<p>'+(v?'♦ ':'◇ ')+t+'</p>').join('')+'<h2>Находки</h2>'+gifts.map((g,i)=>i<n?entry(icons[i],g,episodes[i][0]+' · развязка','outro('+i+')'):box('◇ Дело '+num(i+1))).join(''),3)}
function wear(i){db.bow=i;save();album()}
function arcade(){page('<small>Сколько угодно партий</small><h1>Игротека</h1>'+nightEntry()+entry('♡','Живой Нико','Погладить, угостить и поиграть','kennel()')+entry('♫','Окна города','Сочини мелодию на ночных улицах','music.open()')+'<select aria-label="Сложность" onchange="db.level=+this.value;save()">'+['Легко','Средне','Сложно'].map((v,i)=>'<option value="'+i+'" '+(db.level===i?'selected':'')+'>'+v+'</option>').join('')+'</select>'+btn('Удиви меня','play(1,Math.floor(Math.random()*13))')+'<div class="cards">'+db.free.map((v,i)=>btn('<span class="num">'+modes[i][0]+'</span>'+modes[i][1]+'<aside>Решено · '+v+'</aside>','play(1,'+i+')','box')).join('')+'</div>',2)}
function daily(){day=today();let d=db.daily[day]||0;page('<small>'+day.split('-').reverse().join('.')+'</small><h1>Три задачи дня</h1>'+dog()+(d===3?'<h3>Тройка собрана!</h3><p>Завтра Нико подготовит новые задачи.</p>'+go('В игротеку','arcade()'):go('Решить задачу '+(d+1),'play(2,'+d+')'))+arr(3).map(j=>box((j<d?'✓ ':'◇ ')+modes[dailyMode(j)][1])).join(''))}
function settings(){page('<small>Бюро Нико</small><h2>Твоя игра</h2>'+box('Открой ссылку в Safari на iPhone. Нажми «Поделиться» → «На экран Домой». Включи «Открывать как веб-приложение» и нажми «Добавить». Первый раз открой с иконки с интернетом.')+box('<label>Как тебя называть?<input maxlength="20" id="nick" placeholder="Имя кириллицей" value="'+(nameOf()==='Напарница'?'':nameOf())+'"></label>'+btn('Сохранить имя','rename()')+'<div id="msg"></div>')+box('Прогресс хранится на этом устройстве. В Safari и в приложении он может отличаться. Перенести его можно файлом.'+btn('Сохранить прогресс в файл','backup()')+'<label>Восстановить из файла<input type="file" accept=".json" onchange="restore(this)"></label>')+'<aside>Мини-уроки про ИИ написаны заранее. Аккаунт не нужен.</aside>'+btn('Назад','home()'),-1)}
function rename(){let t=$('#nick').value.trim();if(!/^[а-яёА-ЯЁ]{2,20}$/.test(t))return $('#msg').textContent='Введи имя русскими буквами.';db.name=t;save();home()}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='niko-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function restore(el){try{let x=JSON.parse(await el.files[0].text()),v=(a,m)=>Number.isInteger(a)&&a>=0&&a<=m;if(!v(x.done,72)||!v(x.level,2)||!v(x.bow,11)||!Array.isArray(x.free)||x.free.length!==13||!x.free.every(y=>v(y,1e7))||!Object.entries(x.daily).every(([d,y])=>/^\d{4}-\d\d-\d\d$/.test(d)&&v(y,3)))throw Error();if(confirm('Заменить местный прогресс сохранением? Улик в файле — '+x.done+'.')){db=x;save();home()}}catch{alert('Не удалось прочитать файл Нико.')}}
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function shuffle(a){let b=a.slice();for(let i=b.length-1;i>0;i--){let j=rnd(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
function dailyMode(j){return (+day.replaceAll('-','')*7+j*5)%13}
function story(i){return i%6===0?13:((Math.floor(i/6)*5+i%6-1)*7)%13}
function play(k,i){kind=k;id=i;chapter=Math.floor(i/6);mode=k===0?story(i):k===1?i:dailyMode(i);diff=k===0?Math.floor(chapter/4):k===1?db.level:i;
level=k===0?7557+i:k===1?Math.floor(Math.random()*1e9):+day.replaceAll('-','')*31+i;start()}
function leave(){if(kind===0)intro(chapter);else if(kind===1)arcade();else daily()}
function start(){
seed=level;locked=false;
let m=modes[mode];page('<small>'+(kind===0?'Дело '+num(chapter+1)+' · Улика '+(id%6+1)+' / 6':kind===1?['Легко','Средне','Сложно'][diff]:'Сегодня · '+(id+1)+' / 3')+'</small><h2>'+m[1]+'</h2><p>'+m[2]+'</p><div id="board"></div><div id="msg" aria-live="polite"></div><div class="row actions">'+mini('Подсказка','task.hint()')+mini('Заново','start()')+(kind===1?mini('Другая','play(1,id)'):'')+'</div>',kind===0?1:2,'leave()',true)
task=engines[mode](diff);paint()}
function paint(){const board=$('#board');if(locked||!board)return;const controls=Array.from(board.querySelectorAll('button'));const at=controls.indexOf(document.activeElement);board.innerHTML=task.view();if(at>=0)board.querySelectorAll('button')[at]?.focus({preventScroll:true});}
function tap(i){if(!locked){msg('');task.tap(i);paint()}}
function msg(s){if($('#msg'))$('#msg').textContent=s}
function win(note=''){
if(locked)return;locked=true;music.chime([523,659,784,1046]);db.begun=true;
let fresh=false;if(kind===0&&id===db.done){db.done++;if(db.done%6===0)db.bow=db.done/6-1;fresh=true}
if(kind===1){db.free[id]++;fresh=true}
if(kind===2&&(db.daily[day]||0)===id){db.daily[day]=id+1;fresh=true}
if(fresh)save();
let text=kind===0?id%6===5?'Раскрыть дело':'К следующей улике':kind===1?'Ещё расклад':id===2?'Итоги дня':'Дальше';
page('<small>'+(fresh?'+1 ✦':'Повтор')+'</small><h2>'+pick(['Нико даёт пять!','Есть зацепка!','Блестяще!','Вот это нюх!'],total())+'</h2>'+dog(db.bow)+(note?box(note):'')+go(text,'next()')+mini('Вернуться','leave()'),kind===0?1:2)}
function next(){if(kind===0){if(id%6===5)outro(chapter);else play(0,id+1)}else if(kind===1)play(1,id);else daily()}
function delay(f,t){let e=epoch;setTimeout(()=>{if(e===epoch&&!locked){f();paint()}},t)}
const cell=(i,v,c='')=>btn(v,'tap('+i+')','cell '+c,'aria-label="Клетка '+(i+1)+'"'),grid=(n,a,c='')=>'<div class="grid '+c+'" style="--n:'+n+'">'+a.join('')+'</div>',glyph=t=>'<div class="glyph">'+t+'</div>',same=(a,b)=>a.join(',')===b.join(','),symbols='♠♥♣♦★☀☂☾♫⚓✿✉✈';
const engines=[
d=>{let n=5+d,round=0,a,r;function roll(){a=pick(['○◌','◈◇','✦✧','↗↖','⊕⊗','△▽','☀☼','◒◓','♧♣','◴◷','ЯR','bd'],rnd(12));r=rnd(n*n)}roll();return{view:()=>'<small>Поиск '+(round+1)+' / '+(3+d)+'</small>'+grid(n,arr(n*n).map(i=>cell(i,a[+(i===r)])),'tight'),tap(i){if(i!==r)return msg('Рядом есть другой знак.');if(++round===3+d)win();else roll()},hint:()=>msg('Строка '+(1+Math.floor(r/n))+' сверху.')} },
d=>{let a=shuffle([...symbols.slice(0,6+2*d).repeat(2)]),up=[],done=[],busy=false,moves=0;
return{view:()=>'<small>Попыток · '+moves+'</small>'+grid(4,a.map((v,i)=>done.includes(i)?cell(i,v,'dim'):up.includes(i)?cell(i,v,'on'):cell(i,'✦','pair'))),tap(i){if(busy||up.includes(i)||done.includes(i))return;up.push(i);if(up.length===2){moves++;if(a[up[0]]===a[up[1]]){done.push(...up);up=[];if(done.length===a.length)win('Все пары собраны за '+moves+' попыток.')}else{busy=true;delay(()=>{up=[];busy=false},880)}}},hint(){if(busy)return;busy=true;let old=up;up=arr(a.length);paint();delay(()=>{up=old;busy=false},1800)}}},
d=>{let n=d+3,a=arr(n*n).map(()=>1),todo=new Set();
function flip(i){[i,i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].forEach(j=>{if(j>=0&&j<a.length)a[j]^=1});if(todo.has(i))todo.delete(i);else todo.add(i)}
shuffle(arr(a.length)).slice(0,3+d*3).forEach(flip);if(a.every(Boolean))flip(1)
return{view:()=>grid(n,a.map((v,i)=>cell(i,v?'✦':'·',v?'on':'dark'))),tap(i){flip(i);if(a.every(Boolean))win()},hint:()=>msg('Нажми '+coord([...todo][0],n)+'.')}},
d=>{let n=4+d,a=arr(n*n).map(()=>0),target=a.map(()=>rnd(2));target[rnd(n*n)]=1;
function clue(v,i,col){return arr(n).map(j=>v[col?i+j*n:i*n+j]).join('').split('0').filter(Boolean).map(s=>s.length).join(' ')||'0'}
let clues=v=>arr(n*2).map(i=>clue(v,i%n,i>=n)),goal=clues(target);
return{view(){let cells=['<div></div>',...goal.slice(n).map(x=>'<div class="cell empty">'+x.replaceAll(' ','<br>')+'</div>')];for(let i=0;i<n;i++)cells.push('<div class="cell empty">'+goal[i]+'</div>',...arr(n).map(j=>cell(i*n+j,'',a[i*n+j]?'on':'')));return grid(n+1,cells,'tight')},tap(i){a[i]^=1;if(same(clues(a),goal))win()},hint(){let i=a.findIndex((v,i)=>v!==target[i]);msg('Один вариант решения — '+(target[i]?'закрасить ':'очистить ')+coord(i,n))}}},
d=>{let n=3+d,buttons=arr(n+3).map(i=>i+1),ans=shuffle(buttons).slice(0,n),a=[],history=[];
return{view:()=>glyph(a.concat(Array(n-a.length).fill('·')).join(' '))+grid(4,buttons.map((x,i)=>cell(i,x,a.includes(x)?'dim':'')))+mini('← Стереть','tap(-1)')+'<aside>На месте / не там</aside>'+history.map(x=>box(x)).join(''),tap(i){if(i<0){a.pop();return}if(a.includes(buttons[i]))return;a.push(buttons[i]);if(a.length===n){let hits=a.filter((x,j)=>ans[j]===x).length;if(hits===n)return win();history.unshift(a.join(' ')+' &nbsp; → &nbsp; '+hits+' / '+(a.filter(x=>ans.includes(x)).length-hits));a=[]}},hint:()=>msg('На месте № '+(a.length+1)+' стоит '+ans[a.length])}},
d=>{let n=3+d,board=arr(n*n).map(()=>0),seen=new Set(),bits=[1,2,4,8],dx=[-n,1,n,-1];
function ok(i,k){return k===0?i>=n:k===1?i%n<n-1:k===2?i<n*(n-1):i%n>0}
function grow(i){seen.add(i);for(let k of shuffle(arr(4))){let j=i+dx[k];if(ok(i,k)&&!seen.has(j)){board[i]|=bits[k];board[j]|=bits[(k+2)%4];grow(j)}}}
grow(0);let correct=board.slice(),rot=i=>board[i]=board[i]*2%16+(board[i]>>3);
function check(){return board.every((v,i)=>bits.every((b,k)=>!(v&b)||(ok(i,k)&&(board[i+dx[k]]&bits[(k+2)%4]))))}
board.forEach((v,i)=>arr(rnd(4)).forEach(()=>rot(i)));if(check())rot(0)
return{view:()=>grid(n,board.map((v,i)=>cell(i,'<svg viewBox="0 0 40 40">'+bits.map((b,k)=>v&b?'<path d="M20 20V0" stroke="#483931" stroke-width="4" transform="rotate('+90*k+' 20 20)"/>':'').join('')+'<circle cx="20" cy="20" r="'+(i?3:7)+'" fill="'+(i?'#483931':'#b72b24')+'"/></svg>')),'tight'),tap(i){rot(i);if(check())win()},hint(){let i=board.findIndex((v,i)=>v!==correct[i]);board[i]=correct[i];if(check())return win();paint();msg('Нико повернул '+coord(i,n))}}},
d=>{let n=3+d,a=shuffle(arr(12+12*d).map(i=>i+1)).slice(0,n*n),chosen=new Set(),sol=shuffle(arr(a.length)).slice(0,3+2*d),sum=x=>[...x].reduce((r,i)=>r+a[i],0),target=sum(sol);
return{view:()=>glyph(sum(chosen)+' / '+target)+grid(n,a.map((x,i)=>cell(i,x,chosen.has(i)?'on':''))),tap(i){if(chosen.has(i))chosen.delete(i);else chosen.add(i);if(sum(chosen)===target)win();else if(sum(chosen)>target)msg('Перебор на '+(sum(chosen)-target))},hint:()=>msg('Один вариант начинается с '+sol.slice(0,2).map(i=>a[i]).join(' и '))}},
d=>{let row=shuffle(arr(4)),col=shuffle(arr(4)),ans=arr(16).map(i=>1+(row[i>>2]+col[i%4])%4),holes=shuffle(arr(16)).slice(0,7+d*3),a=ans.map((x,i)=>holes.includes(i)?0:x);
function ok(){return arr(4).every(i=>[a.slice(4*i,4*i+4),arr(4).map(j=>a[i+4*j])].every(x=>!x.includes(0)&&new Set(x).size===4))}
return{view:()=>grid(4,a.map((v,i)=>cell(i,v||'·',holes.includes(i)?'red':'dark'))),tap(i){if(!holes.includes(i))return;a[i]=(a[i]+1)%5;if(ok())win()},hint(){let i=holes.find(i=>a[i]!==ans[i]);msg('Один из вариантов — '+coord(i,4)+' = '+ans[i])}}},
d=>{let a=arr(4+d*2).map(()=>rnd(4)),busy=false,pos=0,lit=-1;
function show(){if(busy)return;busy=true;pos=0;msg('Смотри внимательно');a.forEach((x,i)=>{delay(()=>{lit=x;music.key(x)},350+i*790);delay(()=>lit=-1,900+i*790)});delay(()=>{busy=false;msg('Теперь ты!')},a.length*790+210)}
return{view:()=>glyph(pos+' / '+a.length)+grid(2,arr(4).map(i=>cell(i,symbols[i],lit===i?'on':'')))+btn(busy?'Смотри…':'Показать порядок','tap(-1)'),tap(i){if(busy)return;if(i<0)return show();if(a[pos]!==i){pos=0;return msg('Попробуй ещё раз с начала.')}if(++pos===a.length)win()},hint:()=>msg('Дальше '+symbols[a[pos]])}},
d=>{let n=3+d,a=[arr(n).map(i=>n-i),[],[]],sel=-1,moves=0;
return{view:()=>'<small>Ходов · '+moves+' / идеал '+(2**n-1)+'</small><div class="row" style="margin:22px 0">'+a.map((v,i)=>btn(v.map(x=>'<div style="width:'+x*98/n+'%;background:'+palette[x]+';height:19px;border-radius:20px;margin:2px auto"></div>').join(''),'tap('+i+')','box '+(sel===i?'active':''),'style="height:158px;display:flex;flex-direction:column-reverse;padding:8px 2px" aria-label="Стойка '+(i+1)+'"')).join('')+'</div>Цель →',tap(i){if(sel<0){if(a[i].length)sel=i;return}if(sel!==i){if(a[i].at(-1)<a[sel].at(-1))return msg('Этот диск слишком большой.');a[i].push(a[sel].pop());moves++}sel=-1;if(a[2].length===n)win('Башня собрана за '+moves+' ходов.')},hint(){let state=a.map(x=>x.slice());function move(x,t){let j=state.findIndex(s=>s.includes(x));if(j===t)return move(x-1,t);let b=3-j-t;if(x>1&&!state[b].includes(x-1))return move(x-1,b);for(let k=x-1;k>0;k--)if(!state[b].includes(k))return move(k,b);return [j,t]}let [s,t]=move(n,2);sel=-1;paint();msg('Со стойки '+(s+1)+' на стойку '+(t+1))}}},
d=>{let n=4+d,sy=shuffle([...symbols]).slice(0,n),v=shuffle(arr(10)).slice(0,n),order=shuffle(arr(n)),a=[];
if(same(order,arr(n)))order.reverse();
return{view:()=>'<div class="ticket">'+glyph(sy.join(' '))+glyph(v.join(' '))+'</div>'+glyph(order.map(i=>sy[i]).join(' '))+glyph(a.concat(Array(n-a.length).fill('·')).join(' '))+grid(5,arr(10).map(i=>cell(i,i)))+mini('← Стереть','tap(-1)'),tap(i){if(i<0){a.pop();return}if(v[order[a.length]]!==i)return msg('Проверь знак № '+(a.length+1));a.push(i);if(a.length===n)win()},hint:()=>msg(sy[order[a.length]]+' = '+v[order[a.length]])}},
d=>{let n=3+d,ans=arr(n*n).map(()=>rnd(2)),a=ans.map(()=>0);ans[0]=1;
return{view:()=>grid(n*2+1,arr(n).flatMap(y=>[...arr(n).reverse().map(x=>'<div class="cell '+(ans[x+n*y]?'dark':'dim')+'"></div>'),'<div class="cell empty">│</div>',...arr(n).map(x=>cell(x+n*y,'',a[x+n*y]?'on':''))]),'tight'),tap(i){a[i]^=1;if(same(a,ans))win()},hint(){let i=a.findIndex((v,i)=>v!==ans[i]);msg('Измени '+coord(i,n))}}},
d=>{let e=episodes[chapter],word=kind===0?e[10]:shuffle(words.filter(x=>d===0?x.length<=5:d===1?x.length===6:x.length>=7))[0],letters=shuffle([...word]),a=[];
if(letters.join('')===word)letters.push(letters.shift());
return{view:()=> (kind===0?box(e[11]):'')+glyph(a.map(i=>letters[i]).join('')+'·'.repeat(word.length-a.length))+grid(4,letters.map((x,i)=>cell(i,a.includes(i)?'·':x,a.includes(i)?'dim':'')))+mini('← Стереть','tap(-1)'),tap(i){if(i<0){a.pop();return}if(a.includes(i))return;a.push(i);if(a.length===word.length){if(a.map(i=>letters[i]).join('')===word)win('Слово — '+word);else msg('Нико загадал другое слово. Попробуй переставить буквы.')}},hint(){let i=a.findIndex((j,i)=>letters[j]!==word[i]);if(i<0)i=a.length;msg('Буква № '+(i+1)+' — '+word[i])}}},
d=>{let e=episodes[chapter],order=shuffle([5,6,7]),bad=new Set();
return{view:()=>'<div class="ticket">'+e[3]+'\n'+e[4]+'</div><p>'+e[4+1]+'</p>'+order.map(i=>btn(e[i+1],'tap('+i+')','option',bad.has(i)?'disabled':'')).join(''),tap(i){if(i===5)win(e[9]);else{bad.add(i);msg('Проверь условие ещё раз.')}},hint:()=>msg(e[9])}}
];
function coord(i,n){return 'ряд '+(1+Math.floor(i/n))+', столбец '+(i%n+1)}
if(location.hash==='#niko')kennel();else home();
if((location.protocol==='https:'||location.hostname==='127.0.0.1')&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
function pet(node){
if(node.querySelector('.pop'))return;
let el=document.createElement('span');el.className='pop';el.textContent=pick(['Ещё за ушком!','Гав! ♥','Я тебя нашёл!','Чую печенье…','Кто хороший мальчик?','Лапу? Держи!','Тсс… Я под прикрытием.','Пора гулять!'],Math.floor(Math.random()*8));node.append(el);setTimeout(()=>el.remove(),1900)}
const deck=[
'Опиши наше первое знакомство как трейлер детектива. Второй игрок озвучивает музыку.',
'Каждый выбирает в комнате предмет, который напоминает о хорошем дне. Расскажите, почему.',
'Придумайте Нико профессию под прикрытием и три убедительные строчки для его резюме.',
'Нарисуйте друг друга, не глядя на бумагу. Подпишите портреты как музейные экспонаты.',
'Выберите песню для финальных титров фильма про вас. Потанцуйте под один куплет.',
'Спрячь маленькую записку. Дай три подсказки, каждая короче предыдущей.',
'Закрой глаза и попробуй узнать три предмета на ощупь. Поменяйтесь ролями.',
'Выберите город мечты. Каждый добавляет по одной детали к вашему идеальному утру там.',
'Назовите по одной мелочи, за которую вы сегодня благодарны друг другу.',
'Снимите на телефон десятисекундный трейлер «Нико и пропавший носок». Только для себя.',
'Один изображает известный фильм без слов. Второй угадывает и показывает следующий.',
'Назови три слова. За минуту придумайте вместе сказку, в которой все они встретятся.',
'Выберите старую фотографию и расскажите, что происходило за пять минут до кадра.',
'Придумайте пароль и тайное рукопожатие вашего детективного бюро.',
'Один задаёт ритм пальцами по столу, другой повторяет и добавляет ещё один удар.',
'Представьте, что Нико написал вам письмо. Читайте его вслух по очереди, предложение за предложением.',
'Найдите дома пять предметов одного цвета. Кто придумает самую невероятную связь между ними?',
'Каждый придумывает суперсилу другому. Какое дело вам теперь по плечу?',
'Расскажите о самом смешном моменте с Нико. Совпали ваши версии?',
'Придумайте совместную традицию на выходной. Что из этого можно сделать прямо сейчас?',
'Вместе составьте список из пяти вещей, которые делают дом домом.',
'Нарисуй в воздухе букву. Попробуйте передать так целое слово без звука.',
'Дайте друг другу новые кодовые имена. До конца вечера обращайтесь друг к другу как секретные агенты.',
'Последний фокус вечера. Обнимитесь так, будто очень давно не виделись.'
];
function dateCards(){if(!Array.isArray(db.deck)||!db.deck.length){seed=Date.now();db.deck=shuffle(arr(deck.length));save()}
let i=db.deck[0];if(!Number.isInteger(i)||!deck[i]){db.deck=[];return dateCards()}
page('<small>Только для двоих · '+(25-db.deck.length)+' / 24</small><h1>Вечер вдвоём</h1><div class="box letter"><div class="seal">♡</div>'+deck[i]+'<div style="text-align:right" class="seal">♡</div></div>'+go(db.deck.length===1?'Перемешать колоду':'Следующая карта','db.deck.shift();dateCards()')+mini('В альбом','album()'),3)}

function kennel(){
  const controls=['Погладить','Угостить','Мячик','Спать'];
  const drawings=['M12 21C9 18 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8C22 14 15 18 12 21Z','M7 6A3 3 0 1 0 3 10L14 21A3 3 0 1 0 18 17A3 3 0 1 0 21 13L10 3A3 3 0 1 0 7 6Z','M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M3 8Q13 7 16 3M5 19Q8 11 21 13','M21 15A10 10 0 0 1 9 2A10 10 0 1 0 21 15Z'];
  const pup=art.replace('#bb3027',palette[db.bow]).replace('#db4935',palette[db.bow]);
  page('<small>Домашний клуб</small><h1>Живой Нико</h1><div id="den"><div id="talk" aria-live="polite">Почешешь за ушком?</div><button id="pup" aria-label="Погладить Нико" onclick="cuddle(0)">'+pup+'</button><span class="toy"></span><span class="biscuit"></span><span class="love">♥</span><i class="zzz">z Z</i></div><div class="petpad">'+controls.map((t,i)=>btn('<svg viewBox="0 0 24 24"><path d="'+drawings[i]+'"/></svg><span>'+t+'</span>','cuddle('+i+')','box')).join('')+'</div><aside>Проведи пальцем по голове Нико или коснись его носа.</aside>',0,'home()',true);
  let x,y;
  const pupBtn=$('#pup');
  pupBtn.onpointerdown=e=>{x=e.clientX;y=e.clientY};
  pupBtn.onpointermove=e=>{
    if(e.buttons&&Math.hypot(e.clientX-x,e.clientY-y)>20){
      if(!$('#den').className)cuddle(0);
      x=e.clientX;y=e.clientY;
    }
  };
}
function cuddle(i){
  const room=$('#den'),sleep=room.className==='nap';
  if(room.className&&!sleep)return;
  if(sleep)i=4;
  const words=[['Ещё за ушком!','Как хорошо с тобой ♥','Вот тут, да!'],['Хрум!','Вкусно! Есть ещё?'],['Ловлю!','Мячик! Мячик!'],['Тихонько… я сплю.'],['Ура, ты здесь!']];
  const say=t=>$('#talk').textContent=t;
  say(words[i][Math.floor(Math.random()*words[i].length)]);
  room.className=['rub','eat','fetch','nap','wake'][i];
  $('.petpad button:last-child span').textContent=i===3?'Разбудить':'Спать';
  music.chime([[659,880,784],[523,659],[523,659,784,1046],[392,330,262],[523,784]][i]);
  if(i===3)return;
  setTimeout(()=>{if(room.isConnected){room.className='';say(['Давай ещё!','Спасибо за угощение!','Принёс! Ещё раз?','','Доброе утро!'][i])}},[1450,1500,2290,0,850][i]);
}

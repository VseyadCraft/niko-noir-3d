(function(){
'use strict';
const ace={title:'Пропавший туз',intro:'За минуту до премьеры со стола исчез червовый туз с автографом. На записи видно, как его забирает один из троих. Лицо за кадром. Нико поправил бабочку: «Зато рукав в главной роли».', clues:[['Кадр 17','Белая перчатка прижимает уголок туза к столу.'],['Красный воск','У края стола крошки сургуча. Лев запечатывает им реквизит. Но на снимке с утренней репетиции крошки уже там.'],['Отражение в рояле','Когда рука с картой поднимается, в крышке рояля отражаются две пуговицы на одной манжете.']], suspects:[['Ася, пианистка','Чёрные перчатки и две пуговицы на манжете.'],['Лев, фокусник','Белые перчатки и одна пуговица на манжете.'],['Соня, фотограф','Белые перчатки и две пуговицы на манжете.']], solution:'Только у Сони белые перчатки и две пуговицы. Сургуч лежал здесь с утра. Соня хотела снять автограф крупным планом. «В следующий раз бери ещё и разрешение», — вздохнул Нико.'};
const minis=[
['Три конверта','В одном конверте билет. Красный: «Билет здесь». Синий: «Билет не здесь». Белый: «Билет не в красном». Верна ровно одна надпись. Где билет?',['В красном','В синем','В белом'],1,'Первая и третья надписи противоположны. Одна из них точно верна, значит вторая ложна. Билет в синем.'],
['Последний трамвай','За окном суббота, 00:08. Последний трамвай ушёл 17 минут назад. Когда он отправился?',['Пятница, 23:51','Пятница, 23:41','Суббота, 00:25'],0,'Восемь минут назад была полночь. Отнимаем ещё девять минут: 23:51 пятницы.'],
['Потерянный кадр','На плёнке четыре кадра подряд. Сначала мост. Вокзал снят сразу после кафе. Парк снят позже вокзала. Что на третьем кадре?',['Кафе','Парк','Вокзал'],2,'После моста идут кафе, вокзал, а потом парк. Третий кадр — вокзал.'],
['Код гардероба','Нико нашёл записку: «КОТ = 472, ТОК = 274». Каждой букве соответствует одна цифра. Как записать ОТТО?',['7227','2772','7447'],0,'О — 7, Т — 2. Поэтому ОТТО превращается в 7·2·2·7.']
];
const list=[
 ['ace','Пропавший туз','Мини-дело · 3 улики'],['sequence','Четыре звука','Порядок событий'],['deduction','Камера хранения','Логика и исключение'],['code','Сейф киномеханика','Числовой ключ'],['memory','Парные улики','Игра на память'],['search','Особые приметы','Поиск среди символов'],['wiring','Коммутатор','Соедини линии'],
 ...minis.map((m,i)=>['mini-'+i,m[0],'Короткая загадка'])
];
const host=()=>document.querySelector('#n-root');
function el(tag,txt,cls){const node=document.createElement(tag);if(txt)node.textContent=txt;if(cls)node.className=cls;return node;}
function b(txt,fn,cls=''){const node=el('button',txt,'n-button '+cls);node.type='button';node.addEventListener('click',fn);return node;}
function status(root){const n=el('p','','n-result');n.setAttribute('role','status');root.append(n);return n;}
function focus(){const h=document.querySelector('.n-edition h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
function shelf(){
 page('<div id="n-root" class="n-edition"></div>',2,'arcade()',true);
 const r=host(),p=NikoProgress.read();const top=el('header','','n-top');
 top.append(el('small','Бюро Нико / дополнительный выпуск'),el('h1','Ночной архив'),el('span',p.completed+' из '+list.length+' раскрыто','n-stamp n-marker'),el('p','Тренировка сыщика: раскрой новое дело или выбери короткую игру. Старые дела по-прежнему в игротеке.'));
 r.append(top);const grid=el('div','','n-grid');r.append(grid);
 list.forEach(([id,title,sub],i)=>{const card=b('',()=>playNew(id),'n-card');const icon=el('span',['♥','♫','◇','✦','▤','⌕','⇄','✉','◈','◉','❖'][i],'n-game-icon');icon.setAttribute('aria-hidden','true');card.append(icon,el('span',String(i+1).padStart(2,'0')+(p.wins[id]?' · раскрыто':''),'n-num'),el('strong',title),el('span',sub));grid.append(card)});
 if(!p.persistent)r.append(el('p','Этот браузер не сохраняет прогресс архива после закрытия.','n-note'));
 focus();
}
function playNew(id){
 const found=list.find(row=>row[0]===id);if(!found)return shelf();
 page('<div id="n-root" class="n-edition"></div>',2,'NikoEdition.open()',true);
 const r=host();r.append(el('small','Ночной архив'),el('h1',found[1]));const p=el('div','','n-panel');r.append(p);
 const win=()=>{if(!p.isConnected)return;NikoProgress.win(id);if(!r.querySelector('.n-back'))r.append(b('К списку дел',shelf,'n-back n-solid'));};
 if(id==='ace')playAce(p,win);
 else if(id.startsWith('mini-'))quiz(p,minis[+id.slice(5)],win);
 else {const fn=window.NikoPuzzles?.[id]||window.NikoArcade?.[id];if(typeof fn==='function')fn(p,{win});else p.append(el('p','Эта игра не загрузилась. Вернись в архив и попробуй снова.'));}
 focus();
}
function playAce(root,win){
 root.append(el('p',ace.intro),el('h3','Улики'));
 const seen=new Set(),answers=el('div','','n-options');
 const warning=el('p','Открой все три улики, чтобы выдвинуть версию.','n-meta');
 ace.clues.forEach(([name,description],i)=>{
  const d=el('details','','n-clue');d.append(el('summary',name),el('p',description));
  d.addEventListener('toggle',()=>{if(!d.open)return;seen.add(i);if(seen.size===ace.clues.length){warning.textContent='Все улики на столе. Кто забрал туз?';for(const btn of answers.children)if(!solved)btn.disabled=false;}});
  root.append(d);
 });
 root.append(el('h3','Кто забрал туз?'));let solved=false;
 const out=status(root);
 ace.suspects.forEach(([name,description],i)=>{root.append(el('p',name+': '+description,'n-meta'));const item=b(name,()=>{
  if(i!==2){out.textContent='Не сходится. Проверь цвет перчаток и число пуговиц.';return;}
  if(solved)return;solved=true;for(const btn of answers.children)btn.disabled=true;out.textContent='Дело раскрыто. '+ace.solution;win();
 });item.disabled=true;answers.append(item);});
 root.append(warning,answers,out);
}
function quiz(root,record,win){
 const [,q,opts,index,explain]=record;root.append(el('p',q));let solved=false;const options=el('div','','n-options');root.append(options);const out=status(root);
 opts.forEach((value,i)=>options.append(b(value,()=>{
  if(solved)return;if(i!==index){out.textContent='Не сходится. Перечитай подсказку и попробуй ещё.';return;}
  solved=true;for(const btn of options.children)btn.disabled=true;out.textContent='Верно. '+explain;win();
 })));
}
window.NikoEdition={open:shelf,play:playNew,catalog:list};
})();

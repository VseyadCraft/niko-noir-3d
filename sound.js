const music = (() => {
  let ctx, out, timer, tick=0, playing=false, nextBeat, visual, step=-1;
  const notes=[880,784,659.255,587.33,523.25], names=['Ля','Соль','Ми','Ре','До'];
  const presets=[[16,4,2,1,6,8,4,0],[3,0,4,8,16,8,4,0],[16,8,4,2,1,4,8,0]];
  const titles=['Вальс крыш','Лунный свет','Следы Нико'];
  function ready(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        out=ctx.createGain();out.connect(ctx.destination);
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      out.gain.value=.45;
      return true;
    }catch{return false}
  }
  function tone(hz,len=.25,amp=.12,when=0,type='sine'){
    if(!db.sound||!ctx||document.hidden)return;
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+when;
    o.frequency.value=hz;o.type=type;
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(amp,t+.014);
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02);
  }
  function chime(list){
    list.forEach((f,i)=>tone(f,.58,.13,i*.115));
  }
  function key(r){tone(notes[r],.76,.13);tone(notes[r]*2,.24,.028)}
  function icon(){
    return '<button class="audio" aria-label="Звук" aria-pressed="'+!!db.sound+'" onclick="music.toggle()"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(db.sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg></button>';
  }
  function toggle(){
    if(!db.sound){
      if(!ready())return alert('Звук недоступен. Попробуй открыть игру в Safari.');
      db.sound=true;chime([523,784]);
    }else{
      stop();db.sound=false;
      if(out)out.gain.value=0;
    }
    save();$('.audio').outerHTML=icon();refresh();
  }
  document.addEventListener('click',e=>{
    if(!db.sound||!e.target.closest('button,.hero')||e.target.closest('.audio,#studio'))return;
    if(!ready())return;
    if(e.target.closest('.hero'))chime([659,880,784]);
    else if(e.target.closest('#board .cell')&&mode===8)key([...$('#board').querySelectorAll('.cell')].indexOf(e.target.closest('.cell')));
    else tone(e.target.closest('.cell')?493.88:392,.105,.085);
  },true);
  function refresh(){
    if(!$('#listen'))return;
    $('#listen').textContent=playing?'■   Стоп':!db.sound?'▶   Включить звук и играть':'▶   Играть';
    document.querySelectorAll('.window').forEach((el,i)=>{
      const lit=!!(song()[i%8]&(1<<Math.floor(i/8)));
      el.classList.toggle('shine',lit);
      el.classList.toggle('beat',i%8===step);
      el.setAttribute('aria-pressed',String(lit));
    });
  }
  function song(){return db.tracks[db.track]}
  function stop(){
    playing=false;clearTimeout(timer);step=-1;tick=0;refresh();
  }
  function beat(){
    if(!playing)return;
    step=tick++%8;
    const mask=song()[step];
    notes.forEach((_,r)=>{if(mask&(1<<r))key(r)});
    if(db.bass && step%2===0)tone([130.81,164.81,110,98][step/2],1.2,.135,0,'triangle');
    refresh();
    nextBeat+=30000/db.speed;
    const now=performance.now();
    if(nextBeat<now)nextBeat=now+30000/db.speed;
    timer=setTimeout(beat,nextBeat-now);
  }
  function listen(){
    if(playing)return stop();
    if(!db.sound)toggle();
    if(!db.sound||!ready())return;
    playing=true;nextBeat=performance.now();beat();
  }
  function change(i){
    const row=Math.floor(i/8);
    song()[i%8]^=1<<row;
    if(!playing&&db.sound&&ready()&&(song()[i%8]&(1<<row)))key(row);
    save();refresh();
  }
  function alter(action){
    if(action==='undo'&&visual)db.tracks[db.track]=visual.splice(0,8);
    else{
      visual=song().slice();
      db.tracks[db.track]=action==='clear'?Array(8).fill(0):action==='reset'?presets[db.track].slice():arr(8).map((_,i)=>Math.random()<.14&&i?0:1<<Math.floor(Math.random()*5));
    }
    if(!visual.length)visual=null;
    $('#undo').disabled=!visual;save();refresh();
  }
  function open(track){
    if(!Array.isArray(db.tracks)||db.tracks.length!==3||!db.tracks.every(a=>Array.isArray(a)&&a.length===8&&a.every(v=>Number.isInteger(v)&&v>=0&&v<32)))db.tracks=presets.map(a=>a.slice());
    db.track=[0,1,2].includes(track)?track:[0,1,2].includes(db.track)?db.track:0;
    if(!Number.isInteger(db.speed)||db.speed<48||db.speed>144)db.speed=78;
    db.bass??=true;visual=null;save();
    page('<div id="studio"><small>Ночная студия · без правил</small><h2>Окна города</h2><p>Зажигай окна касанием. Каждый этаж звучит по-своему. Луч играет слева направо.</p>'+
      '<div class="tracks">'+titles.map((v,i)=>btn(v,'music.open('+i+')',i===db.track?'chosen':'')).join('')+'</div>'+
      '<div class="sky"><div class="moon"></div><div class="skyline"></div><div class="facade">'+
      arr(40).map(i=>btn('','music.change('+i+')','window','aria-label="'+names[Math.floor(i/8)]+', шаг '+(i%8+1)+'"')).join('')+
      '</div></div><button id="listen" class="go" onclick="music.listen()"></button>'+
      '<div class="row"><label for="speed">Темп</label><input id="speed" type="range" min="48" max="144" value="'+db.speed+'" oninput="db.speed=+this.value;$(\'#bpm\').textContent=this.value;save()"><span id="bpm">'+db.speed+'</span></div>'+
      '<label class="bass"><input type="checkbox" '+(db.bass?'checked':'')+' onchange="db.bass=this.checked;save()"> Мягкий бас</label>'+
      '<div class="row tools">'+mini('Фантазия','music.alter(1)')+mini('Очистить',"music.alter('clear')")+btn('Отменить',"music.alter('undo')",'','id="undo" disabled')+'</div>'+
      '<aside>Три мелодии сохраняются на устройстве.</aside>'+mini('Вернуть исходную мелодию',"music.alter('reset')")+'</div>',2,'arcade()',true);
    refresh();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(out)out.gain.value=0}});
  window.addEventListener('pagehide',stop);
  return {open,stop,change,listen,alter,toggle,icon,key,chime};
})();

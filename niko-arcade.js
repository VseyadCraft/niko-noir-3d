/* Бюро Нико · картотека, лупа, телефонный коммутатор. No timers or page globals. */
(() => {
  'use strict';
  const ink = '#172d2a', paper = '#fff9ea', red = '#912f33', edge = '#c8b89e';
  const tag = (name, text = '', style = '') => {
    const el = document.createElement(name);
    el.style.cssText = style;
    el.textContent = text;
    return el;
  };
  const button = (text, click, style = '') => {
    const el = tag('button', text, 'box-sizing:border-box;min-width:0;min-height:44px;touch-action:manipulation;cursor:pointer;' + style);
    el.type = 'button';
    el.className = 'n-button';
    el.onclick = click;
    return el;
  };
  function shuffle(items) {
    const a = items.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function stage(root, win, lead, start) {
    let rewarded = false;
    function round(refocus) {
      let solved = false;
      const intro = tag('p', lead, 'margin:0 0 12px;line-height:1.45');
      const status = tag('div', '', 'font-size:14px;line-height:1.42;min-height:1.42em;margin:10px 0');
      status.className = 'n-result';
      status.setAttribute('role','status');
      const area = tag('div','','max-width:418px;margin:auto');
      const tools = tag('div','','display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center');
      const reset = button('Заново', () => round(true), 'width:auto;padding:8px 14px');
      tools.append(reset);
      root.replaceChildren(intro, area, status, tools);
      function finish(msg) {
        if (solved) return;
        solved = true;
        status.textContent = msg;
        reset.textContent = 'Ещё партия';
        for (const btn of area.querySelectorAll('button')) btn.disabled = true;
        if (area.contains(document.activeElement)) reset.focus({preventScroll:true});
        if (!rewarded) {
          rewarded = true;
          win();
        }
      }
      start({area, tools, status, finish});
      if (refocus) area.querySelector('button')?.focus({preventScroll:true});
    }
    round(false);
  }

  // Each object has its own outline and clue, so no emoji fonts are needed.
  const things = [
    ['Ключ','Открывает замок','<circle cx="8" cy="8" r="5"/><path d="M11.5 11.5 21 21m-5-5 3-3m0 6 2-2"/>'],
    ['Конверт','В нём отправили письмо','<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7M3 18l6-7m12 7-6-7"/>'],
    ['Часы','На циферблате две стрелки','<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'],
    ['Зонт','Спасает от дождя','<path d="M2 12a10 9 0 0 1 20 0Q19 9 16 12q-4-3-8 0-3-3-6 0Zm10-1v8a2.5 2.5 0 0 1-5 0M12 3V1"/>'],
    ['Фотоаппарат','Снимает без кисти и холста','<path d="M3 7h4l2-3h6l2 3h4q1 0 1 1v11H2V8q0-1 1-1Z"/><circle cx="12" cy="13" r="4"/><path d="M18 10h1"/>'],
    ['Лупа','Увеличивает отпечаток лапы','<circle cx="10" cy="10" r="7"/><path d="M6 10a4 4 0 0 1 4-4m5 9 6 6"/>'],
    ['Чашка','У неё есть ручка, а внутри остывает чай','<path d="M3 9h14v4a7 7 0 0 1-14 0ZM17 10h1a3 3 0 0 1 0 6h-2M6 6q2-1 0-4m5 4q2-1 0-4M2 21h17"/>'],
    ['Якорь','Держит корабль на месте','<circle cx="12" cy="5" r="3"/><path d="M12 8v14M7 11h10M3 14q0 6 9 8 9-2 9-8M2 18l1-4 4 2m10 0 4-2 1 4"/>']
  ];
  const icon = i => '<svg aria-hidden="true" focusable="false" style="display:block;width:28px;height:28px;max-width:100%;margin:auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + things[i][2] + '</svg>';
  const grid = () => {
    const el = tag('div','','display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:360px;margin:auto');
    el.className = 'n-options';
    return el;
  };
  const tile = 'position:relative;display:grid;place-content:center;justify-items:center;gap:2px;box-shadow:none;padding:4px;width:100%;border-radius:8px;font:700 15px/1.2 ui-monospace,monospace;letter-spacing:0;border:1px solid '+edge+';';
  const active = (b, bg, fg) => {
    b.style.background = bg;
    b.style.color = fg;
    b.style.borderColor = bg === paper ? edge : bg;
  };

  function memory(root, {win}) {
    stage(root, win, 'Открывай по две карточки. Найди шесть пар одинаковых улик. Если пара не совпала, открой следующую карту.', ({area, status, finish}) => {
      const pool = shuffle(things.map((_, i) => i)).slice(0,6);
      const deck = shuffle([...pool, ...pool]);
      const board = grid(), found = new Set(), cards = [];
      let exposed = [], moves = 0;
      const counter = () => 'Пар: ' + found.size / 2 + ' из 6 · Ходов: ' + moves;
      function paint(i) {
        const card = cards[i], open = exposed.includes(i), match = found.has(i);
        active(card, match ? '#d9e7d8' : open ? paper : ink, match ? ink : open ? red : '#f2d3a0');
        card.disabled = match;
        card.style.opacity = '1';
        card.setAttribute('aria-label', 'Карта ' + (i+1) + (open || match ? ': ' + things[deck[i]][0] : ', закрыта') + (match ? ', пара найдена' : ''));
        card.setAttribute('aria-pressed', String(open || match));
        if (match || open) {
          card.innerHTML = icon(deck[i]) + (match ? '<span aria-hidden="true" style="position:absolute;top:3px;right:4px;font-size:12px">✓</span>' : '');
        } else {
          card.innerHTML = '<span aria-hidden="true" style="display:grid;place-items:center;inset:4px;position:absolute;border:1px solid #bea17377;border-radius:4px">' + String(i+1).padStart(2,'0') + '</span>';
        }
      }
      function flip(i) {
        if (found.has(i)) return;
        if (exposed.length === 2) {
          const old = exposed;
          exposed = [];
          old.forEach(paint);
        }
        if (exposed.includes(i)) return;
        exposed.push(i);
        paint(i);
        const item = things[deck[i]][0];
        if (exposed.length === 1) {
          status.textContent = counter() + '. ' + item + '. Найди пару.';
          return;
        }
        moves++;
        if (deck[exposed[0]] !== deck[i]) {
          status.textContent = counter() + '. ' + item + '. Не пара.';
          return;
        }
        exposed.forEach(j => found.add(j));
        exposed.forEach(paint);
        exposed = [];
        status.textContent = counter() + '. ' + item + ' × 2!';
        if (found.size === deck.length) return finish('Все улики на месте! Ходов: ' + moves + '.');
        cards.find((_,j) => !found.has(j)).focus({preventScroll:true});
      }
      deck.forEach((_, i) => {
        cards.push(button('', () => flip(i), tile + 'height:clamp(58px,16vw,78px)'));
        board.append(cards[i]);
        paint(i);
      });
      status.textContent = counter();
      area.append(board);
    });
  }

  function search(root, {win}) {
    stage(root, win, 'Нико нашёл четыре описания. Каждый раз выбирай предмет по загадке и числу точек под рисунком.', ({area, status, finish}) => {
      const objects = shuffle(things.map((_, i) => i)).slice(0,4);
      const cells = shuffle(objects.flatMap(id => [1,2,3,4].map(count => ({id,count}))));
      const marks = shuffle([1,2,3,4]);
      const clues = objects.map((id,i) => cells.find(c => c.id === id && c.count === marks[i]));
      const prompt = tag('div', '', 'background:' + ink + ';color:' + paper + ';padding:10px 12px;border-radius:8px;margin-bottom:10px;font:600 16px/1.35 Georgia,serif');
      prompt.setAttribute('aria-live','polite');
      const board = grid();
      let step = 0, errors = 0, failed;
      function showClue() {
        const clue = clues[step];
        prompt.textContent = (step+1) + '/4 · ' + things[clue.id][1] + '. Точек: ' + clue.count + '.';
      }
      function pick(cell, b) {
        if (failed) {
          active(failed, paper, ink);
          failed = null;
        }
        const target = clues[step];
        if (cell !== target) {
          errors++;
          failed = b;
          active(b, '#f3d9ce', red);
          status.textContent = cell.id === target.id ? 'Предмет тот, но проверь число точек.' : cell.count === target.count ? 'Метка верна, а предмет другой.' : 'Не подходит ни предмет, ни метка.';
          return;
        }
        active(b, ink, paper);
        b.disabled = true;
        b.style.opacity = '1';
        b.setAttribute('aria-label', b.getAttribute('aria-label') + ', найдено');
        b.append(tag('span','✓','position:absolute;top:2px;right:3px;color:#f6d69d;font-size:12px'));
        step++;
        if (step === clues.length) {
          prompt.textContent = '4/4 · Все метки совпали';
          return finish('Четыре улики в деле. Промахов: ' + errors + '.');
        }
        status.textContent = things[cell.id][0] + ' ✓  Найдено: ' + step + ' из 4.';
        showClue();
      }
      for (const cell of cells) {
        const b = button('', () => pick(cell,b), tile + 'height:60px');
        active(b, paper, ink);
        b.innerHTML = icon(cell.id) + '<span aria-hidden="true" style="font:700 16px/10px monospace;letter-spacing:0">' + '•'.repeat(cell.count) + '</span>';
        const label = things[cell.id][0] + ', точек: ' + cell.count;
        b.setAttribute('aria-label',label);
        b.title = label;
        board.append(b);
      }
      area.append(prompt, board);
      showClue();
      status.textContent = 'Найдено: 0 из 4.';
    });
  }

  // Six binary switches form a 4-wire odd-even transposition network.
  // Compute all 64 resulting permutations and hint only a shortest remaining path.
  function wiring(root, {win}) {
    stage(root, win, 'Соедини одинаковые буквы слева и справа. Нажми на участок в рамке: две линии перекрестятся. Ещё одно нажатие их распутает.', ({area,tools,status,finish}) => {
      const labels = ['А','Б','В','Г'];
      const colors = [red,'#235875','#386033','#78450f'];
      const switches = [[0,0],[0,2],[1,1],[2,0],[2,2],[3,1]];
      const bits = n => n.toString(2).replace(/0/g,'').length;
      function route(mask) {
        const rows = [0,1,2,3], steps = [rows.slice()];
        for (let col=0; col<4; col++) {
          switches.forEach(([x,y],i) => {
            if (x === col && (mask & 1 << i)) [rows[y],rows[y+1]] = [rows[y+1],rows[y]];
          });
          steps.push(rows.slice());
        }
        return {steps, key:rows.join(''), rows, mask};
      }
      const paths = Array.from({length:64},(_,i) => route(i));
      const hard = paths.filter(p => !paths.some(other => p.key === other.key && bits(other.mask) < 3));
      const goal = shuffle(hard)[0], solutions = paths.filter(p => p.key === goal.key);
      let state = 0, moves = 0;
      const board = tag('div','','position:relative;height:224px;width:100%;margin:auto;background:'+paper+';border:1px solid '+edge+';box-sizing:border-box;border-radius:10px;overflow:visible');
      const lines = tag('div','','position:absolute;inset:0 23px;pointer-events:none');
      lines.setAttribute('aria-hidden','true');
      board.append(lines);
      for (let i=0; i<4; i++) {
        const style = 'position:absolute;display:grid;place-items:center;top:'+(i*25+12.5)+'%;transform:translateY(-50%);width:23px;height:28px;color:white;font:700 15px/1 system-ui;border-radius:5px;';
        board.append(tag('span',labels[i],style+'left:0;background:'+colors[i]), tag('span',labels[goal.rows[i]], style+'right:0;background:'+colors[goal.rows[i]]));
      }
      const layer = tag('div','','position:absolute;inset:0 23px');
      board.append(layer);
      const toggles = switches.map(([x,y],i) => {
        const b = button('', () => {
          moves++;
          state ^= (1<<i);
          draw();
        }, 'position:absolute;background:transparent;box-shadow:none;padding:0;left:' + (25*x) + '%;top:' + (25*y + 2.5) + '%;width:25%;height:45%;border:1px dashed #aa997f;border-radius:9px;');
        b.style.background = 'transparent';
        b.append(tag('span',String(i+1),'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:18px;height:18px;border-radius:50%;color:'+paper+';background:'+ink+';font:bold 12px/1 monospace'));
        layer.append(b);
        return b;
      });
      const hint = button('Подсказка', () => {
        const best = solutions.map(s => s.mask ^ state).sort((a,b) => bits(a)-bits(b))[0];
        const i = switches.findIndex((_,j) => best & 1<<j);
        if (i < 0) return;
        toggles[i].style.border = '3px solid ' + red;
        status.textContent = 'Переключи № ' + (i+1) + '. До решения: ' + bits(best) + '.';
        toggles[i].focus({preventScroll:true});
      }, 'width:auto;padding:8px 14px');
      tools.prepend(hint);
      function draw() {
        const {steps,rows,key} = paths[state];
        let svg = '<svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="none">';
        for (let line=0; line<4; line++) {
          let y = line*100+50, d = 'M0 '+y;
          for (let col=0; col<4; col++) {
            const next = steps[col+1].indexOf(line)*100+50;
            const x = col*100;
            d += ' C'+(x+45)+' '+y+' '+(x+55)+' '+next+' '+(x+100)+' '+next;
            y = next;
          }
          svg += '<path d="'+d+'" stroke="'+colors[line]+'" stroke-width="3.5" vector-effect="non-scaling-stroke" fill="none"/>';
        }
        lines.innerHTML = svg + '</svg>';
        toggles.forEach((b,i) => {
          const on = !!(state & (1<<i)), [x,y] = switches[i];
          b.style.border = on ? '2px solid ' + ink : '1px dashed #968468';
          b.setAttribute('aria-pressed',String(on));
          const incoming = [steps[x][y], steps[x][y+1]].map(j=>labels[j]).join(' и ');
          b.setAttribute('aria-label','Переключатель ' + (i+1) + ', линии ' + incoming + (on ? ', пересечение' : ', прямо'));
        });
        if (key === goal.key) {
          hint.disabled = true;
          return finish('Связь восстановлена! Переключений: ' + moves + '.');
        }
        const count = rows.filter((n,i) => goal.rows[i] === n).length;
        status.textContent = 'Верно: ' + count + '/4 · ' + rows.map((n,i) => labels[n] + '→' + labels[goal.rows[i]]).join('  ');
      }
      area.append(board);
      draw();
    });
  }
  window.NikoArcade = {memory,search,wiring};
})();

/* Бюро Нико · Ночной архив. Each visit creates a fresh, self-contained puzzle. */
(() => {
  'use strict';

  function element(parent, tag, text = '', cls = '') {
    const node = parent.ownerDocument.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, text, action, primary = false) {
    const btn = element(parent, 'button', text, 'n-button' + (primary ? ' n-solid' : ''));
    btn.type = 'button';
    btn.addEventListener('click', action);
    return btn;
  }

  function grid(parent, columns) {
    const row = element(parent, 'div', '', 'n-options');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = 'repeat(' + columns + ', minmax(0, 1fr))';
    return row;
  }

  function puzzle(root, win, text) {
    root.replaceChildren();
    element(root, 'p', text);
    const board = element(root, 'div');
    const status = element(root, 'div', '', 'n-result');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    let solved = false;
    function finish(message) {
      if (solved || board.parentNode !== root) return;
      solved = true;
      board.querySelectorAll('button').forEach(btn => { btn.disabled = true; });
      status.textContent = message;
      win();
    }
    return { board, status, finish };
  }

  function sequence(root, { win }) {
    const { board, status, finish } = puzzle(root, win,
      'На ленте из театра четыре звука. Нажми на них по порядку, от первого до последнего. Повторное нажатие отменяет выбор.');
    element(board, 'div',
      'До лая Нико слышен ровно один звук. Сразу после лая хлопнула дверь. Звонок прозвучал раньше, чем разбилось стекло.', 'n-clue');
    const sounds = ['Звонок', 'Лай Нико', 'Хлопок двери', 'Звон стекла'];
    const order = [];
    const cards = grid(board, 2);
    const buttons = [2, 0, 3, 1].map(id => {
      const btn = button(cards, '', () => {
        const pos = order.indexOf(id);
        if (pos === -1) order.push(id);
        else order.splice(pos, 1);
        draw();
      });
      btn.style.overflowWrap = 'anywhere';
      btn.style.paddingInline = '4px';
      return { id, btn };
    });
    const actions = element(board, 'div', '', 'n-options');
    const check = button(actions, 'Проверить', () => {
      const pos = id => order.indexOf(id);
      if (pos(1) !== 1) status.textContent = 'Прислушайся: перед лаем был только один звук.';
      else if (pos(2) !== pos(1) + 1) status.textContent = 'Дверь хлопнула сразу после лая.';
      else if (pos(0) > pos(3)) status.textContent = 'Звонок отзвенел до того, как разбилось стекло.';
      else finish('Лента восстановлена! Звонок, лай, дверь, стекло. Значит, Нико встревожился не из-за разбитого окна.');
    }, true);
    const reset = button(actions, 'Сначала', () => { order.length = 0; draw(); });
    function draw() {
      buttons.forEach(({ id, btn }) => {
        const pos = order.indexOf(id);
        btn.setAttribute('aria-pressed', String(pos !== -1));
        btn.textContent = (pos === -1 ? '' : (pos + 1) + '. ') + sounds[id];
      });
      check.disabled = order.length !== sounds.length;
      reset.disabled = !order.length;
      status.textContent = order.length ? order.map(id => sounds[id]).join(' → ') : 'Какой звук был первым?';
    }
    draw();
  }

  function deduction(root, { win }) {
    const { board, status, finish } = puzzle(root, win,
      'На вокзале шесть ячеек. Из трёх свидетелей, видевших, куда спрятали плёнку, правду говорит только один. Какую ячейку открыть?');
    const testimony = [
      ['Ира', 'Номер нечётный', n => n % 2 !== 0],
      ['Лев', 'Номер больше 33', n => n > 33],
      ['Ася', 'Это не № 35', n => n !== 35]
    ];
    const note = element(board, 'div', '', 'n-clue');
    testimony.forEach(([name, text]) => {
      const line = element(note, 'div');
      element(line, 'strong', name + ': ');
      line.append('«' + text + '».');
    });
    const lockers = grid(board, 3);
    const attempts = new Set();
    for (let n = 31; n <= 36; n++) {
      const btn = button(lockers, '№ ' + n, () => {
        const truthful = testimony.filter(([, , test]) => test(n)).map(([name]) => name);
        if (truthful.length === 1) {
          btn.setAttribute('aria-pressed', 'true');
          finish('В ячейке № ' + n + ' лежит плёнка! Номер чётный и меньше 33. Правду сказала только Ася.');
          return;
        }
        attempts.add(btn);
        btn.disabled = true;
        btn.style.textDecoration = 'line-through';
        status.textContent = '№ ' + n + ': правду говорили бы ' + truthful.join(' и ') + '. Нужен один свидетель.';
        reset.disabled = false;
      });
      btn.style.paddingInline = '3px';
      btn.setAttribute('aria-label', 'Ячейка ' + n);
    }
    const reset = button(board, 'Вернуть все ячейки', () => {
      attempts.forEach(btn => { btn.disabled = false; btn.style.textDecoration = ''; });
      attempts.clear();
      status.textContent = 'Все ячейки снова доступны.';
      reset.disabled = true;
    });
    reset.disabled = true;
  }

  function code(root, { win }) {
    const { board, status, finish } = puzzle(root, win,
      'Сейф киномеханика. В коде три разные цифры. В журнале отмечены все совпадения каждой попытки с кодом.');
    // [attempt, total digits present, digits in their correct place, feedback]
    const notes = [
      ['413', 0, 0, 'Нет верных цифр'],
      ['697', 1, 1, 'Одна на своём месте'],
      ['284', 2, 0, 'Две, обе не на месте'],
      ['714', 1, 0, 'Одна, не на месте']
    ];
    const log = element(board, 'div', '', 'n-clue');
    notes.forEach(([attempt, , , description]) => {
      const row = element(log, 'div');
      row.style.cssText = 'display:flex;align-items:baseline;gap:12px;padding:2px 0';
      const digits = element(row, 'strong', attempt);
      digits.style.cssText = 'font:700 1.08rem ui-monospace,monospace;letter-spacing:.1em;color:var(--red)';
      element(row, 'span', description);
    });
    const wheels = grid(board, 3);
    const positions = ['Слева', 'В центре', 'Справа'];
    const values = [0, 0, 0];
    const dials = positions.map((label, i) => {
      const wheel = element(wheels, 'div');
      wheel.style.cssText = 'display:grid;gap:4px;text-align:center';
      const plus = button(wheel, '+', () => turn(1));
      const digit = element(wheel, 'span', '0');
      digit.style.cssText = 'background:var(--night, #172523);color:var(--gold, #e5c494);font:700 1.8rem/1.5 ui-monospace,monospace;border-radius:4px';
      const minus = button(wheel, '−', () => turn(-1));
      plus.setAttribute('aria-label', label + ': увеличить цифру');
      minus.setAttribute('aria-label', label + ': уменьшить цифру');
      function turn(step) {
        values[i] = (values[i] + step + 10) % 10;
        digit.textContent = String(values[i]);
        status.textContent = 'Набрано: ' + values.join(' · ');
      }
      return digit;
    });
    const actions = element(board, 'div', '', 'n-options');
    button(actions, 'Открыть', () => {
      if (new Set(values).size !== values.length) {
        status.textContent = 'Цифры не должны повторяться.';
        return;
      }
      const code = values.join('');
      const mismatch = notes.find(([attempt, total, exact]) => {
        const digits = [...attempt];
        return digits.filter(d => code.includes(d)).length !== total ||
          digits.filter((d, i) => code[i] === d).length !== exact;
      });
      if (mismatch) {
        status.textContent = 'Код ' + code + ' не подходит. Сверь со строкой ' + mismatch[0] + ': ' + mismatch[3].toLowerCase() + '.';
      } else {
        finish('Щёлк! Код ' + code + '. В сейфе нашёлся вырезанный кадр. На нём Нико в кресле режиссёра.');
      }
    }, true);
    button(actions, 'Обнулить', () => {
      values.fill(0);
      dials.forEach(digit => { digit.textContent = '0'; });
      status.textContent = 'Набрано: 0 · 0 · 0';
    });
    const hint = element(board, 'details', '', 'n-note');
    const label = element(hint, 'summary', 'Подсказка Нико');
    label.style.cssText = 'cursor:pointer;padding:10px 0';
    element(hint, 'p', 'Вычеркни 4, 1 и 3. Из строки 714 остаётся только 7. Что тогда известно о месте семёрки из строки 697?');
  }

  window.NikoPuzzles = { sequence, deduction, code };
})();

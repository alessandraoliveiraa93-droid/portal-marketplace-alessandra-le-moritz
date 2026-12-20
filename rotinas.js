(() => {
  const daily = [
    ['cpa', 'Preencher CPA'],
    ['precos', 'Conferir preços De/Por'],
    ['estoque', 'Conferir anúncios inativos por falta de estoque'],
    ['reputacao', 'Conferir a reputação da conta']
  ];
  const weekly = {
    0: [['anterior', 'Conferir pendências da semana anterior']],
    4: [
      ['ofertas', 'Revisar ofertas para o fim de semana'],
      ['relampago', 'Criar oferta relâmpago para o fim de semana'],
      ['revisao', 'Revisar pendências da semana atual']
    ]
  };
  const prefix = 'le-moritz:jessica:';
  const get = id => document.getElementById(id);
  const weekPicker = get('routineWeek');
  const days = get('routineDays');
  const status = get('saveStatus');
  const comment = get('dayComment');
  const commentStatus = get('commentStatus');
  const commentKey = date => prefix + 'dia:' + date + ':comentario';
  const memory = new Map();
  const dateFormat = options => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...options });
  const monthLabel = dateFormat({ month: 'long', year: 'numeric' });
  const dayLabel = dateFormat({ weekday: 'long', day: 'numeric', month: 'long' });
  const shortDate = dateFormat({ day: '2-digit', month: '2-digit' });
  const iso = date => date.toISOString().slice(0, 10);
  const weekday = date => (date.getUTCDay() + 6) % 7;
  const shift = (date, offset) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + offset));
  const capitalize = value => value[0].toUpperCase() + value.slice(1);

  function today() {
    const local = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
    return new Date(local + 'T00:00:00Z');
  }

  let selected = today();
  function storageWarning() {
    status.classList.add('storage-warning');
    status.textContent = 'Não foi possível salvar no navegador. Copie o comentário antes de sair. As alterações podem se perder ao fechar a página.';
  }

  function readValue(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      return localStorage.getItem(key) || '';
    } catch {
      storageWarning();
      return '';
    }
  }

  const checked = key => readValue(key) === '1';

  function save(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      memory.delete(key);
    } catch {
      memory.set(key, value);
      storageWarning();
    }
  }

  function markComment(button, value) {
    const hasComment = Boolean(value.trim());
    button.classList.toggle('has-comment', hasComment);
    if (hasComment) {
      button.title = 'Com comentário';
      button.setAttribute('aria-description', 'Com comentário');
    } else {
      button.removeAttribute('title');
      button.removeAttribute('aria-description');
    }
  }

  function showCommentStatus(key) {
    const message = memory.has(key) ? 'Sem salvar' :
      comment.value.trim() ? 'Comentário salvo' : 'Salvamento automático';
    if (commentStatus.textContent !== message) commentStatus.textContent = message;
    commentStatus.classList.toggle('saved', Boolean(comment.value.trim()) && !memory.has(key));
  }

  comment.addEventListener('input', () => {
    const key = commentKey(iso(selected));
    save(key, comment.value);
    markComment(days.querySelector('[aria-pressed="true"]'), comment.value);
    showCommentStatus(key);
  });

  function renderTasks(container, tasks, period) {
    container.replaceChildren();
    for (const [id, title] of tasks) {
      const key = prefix + period + ':' + id;
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = checked(key);
      box.addEventListener('change', () => {
        save(key, box.checked ? '1' : '');
        updateProgress();
      });
      const text = document.createElement('span');
      text.textContent = title;
      label.append(box, text);
      container.append(label);
    }
  }

  function updateProgress() {
    for (const button of days.children) {
      const date = button.dataset.date;
      const count = daily.filter(([id]) => checked(prefix + 'dia:' + date + ':' + id)).length;
      const day = new Date(date + 'T00:00:00Z');
      const index = weekday(day);
      const tasks = weekly[index] || [];
      const weekKey = prefix + 'semana:' + iso(shift(day, -index)) + ':';
      const done = tasks.filter(([id]) => checked(weekKey + id)).length;
      button.querySelector('small').textContent = (count + done) + '/' + (daily.length + tasks.length);
      button.classList.toggle('complete', count === daily.length && done === tasks.length);
      if (date === iso(selected)) {
        get('routineProgress').textContent = count + ' de ' + daily.length;
        get('weeklyProgress').textContent = done + ' de ' + tasks.length;
      }
    }
  }

  function render() {
    const year = selected.getUTCFullYear();
    const month = selected.getUTCMonth();
    const first = new Date(Date.UTC(year, month, 1));
    const last = new Date(Date.UTC(year, month + 1, 0));
    const monday = shift(selected, -weekday(selected));
    get('routineMonth').textContent = capitalize(monthLabel.format(selected));
    weekPicker.replaceChildren();
    // A primeira semana começa no dia 1. As seguintes começam na segunda-feira.
    let number = 1;
    for (let start = shift(first, -weekday(first)); start <= last; start = shift(start, 7)) {
      const from = start < first ? first : start;
      const end = shift(start, 6);
      const to = end > last ? last : end;
      const title = 'Semana ' + number + ' · ' + shortDate.format(from) + ' a ' + shortDate.format(to);
      weekPicker.add(new Option(title, iso(from), false, selected >= from && selected <= to));
      number++;
    }

    days.replaceChildren();
    for (let i = 0; i < 7; i++) {
      const date = shift(monday, i);
      if (date.getUTCMonth() !== month) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.date = iso(date);
      button.style.gridColumn = i + 1;
      button.setAttribute('aria-pressed', String(iso(date) === iso(selected)));
      button.innerHTML = '<span>' + ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i] +
        '</span><b>' + date.getUTCDate() + '</b><small></small>';
      button.addEventListener('click', () => {
        selected = date;
        render();
        days.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      });
      markComment(button, readValue(commentKey(button.dataset.date)));
      days.append(button);
    }
    get('routineDate').textContent = capitalize(dayLabel.format(selected));
    renderTasks(get('dailyTasks'), daily, 'dia:' + iso(selected));
    const index = weekday(selected);
    const tasks = weekly[index] || [];
    get('weeklyHeading').style.display = tasks.length ? 'flex' : 'none';
    get('weeklyTitle').textContent = index === 0 ? 'Toda segunda-feira' : 'Toda sexta-feira';
    renderTasks(get('weeklyTasks'), tasks, 'semana:' + iso(monday));
    const key = commentKey(iso(selected));
    get('commentDate').textContent = shortDate.format(selected);
    const value = readValue(key);
    if (comment.value !== value) comment.value = value;
    showCommentStatus(key);
    updateProgress();
  }

  function changeMonth(delta) {
    selected = new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth() + delta, 1));
    render();
  }

  get('previousMonth').onclick = () => changeMonth(-1);
  get('nextMonth').onclick = () => changeMonth(1);
  get('routineToday').onclick = () => {
    selected = today();
    render();
  };
  weekPicker.onchange = () => {
    selected = new Date(weekPicker.value + 'T00:00:00Z');
    render();
  };
  window.addEventListener('storage', event => {
    if (!event.key || event.key.startsWith(prefix)) render();
  });
  render();
})();

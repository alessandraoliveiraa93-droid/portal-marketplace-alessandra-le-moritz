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
  const weekendReview = [
    ['oportunidades', 'Revisar o faturamento de sábado e domingo e identificar possíveis oportunidades de venda'],
    ['analise', 'Anotar no comentário, em poucas linhas, o que funcionou e o que fez falta no fim de semana'],
    ['conversa', '16h · Conversar com a Alessandra sobre o fim de semana']
  ];
  const specialDates = {
    '2026-12-22': [
      { title: 'Ofertas de Natal · 22/12', tasks: [
        ['natal-margem', 'Simular 5% de desconto sobre o preço do site no automático do Arthur e confirmar que a margem não fica negativa'],
        ['natal-ofertas', 'Programar as ofertas relâmpago de 24 e 25/12 com o preço validado']
      ] }
    ],
    '2026-12-23': [
      { title: 'Ofertas do fim de semana · 23/12', tasks: [
        ['fim-de-semana', 'Programar as ofertas relâmpago de sexta a domingo (25, 26 e 27/12), sem duplicar a de 25/12']
      ] },
      { title: 'Última conferência antes do Natal', tasks: [
        ['natal-check', 'Conferir se as ofertas relâmpago de Natal estão programadas com as datas e os preços corretos'],
        ['natal-estoque', 'Confirmar que cada anúncio tem mais de 100 peças em estoque em todos os canais'],
        ['natal-precos', 'Validar os preços De/Por em todos os canais']
      ] }
    ]
  };
  const prefix = 'le-moritz:jessica:';
  const get = id => document.getElementById(id);
  const weekPicker = get('routineWeek');
  const days = get('routineDays');
  const status = get('saveStatus');
  const comment = get('dayComment');
  const commentStatus = get('commentStatus');
  const defaultPrompt = comment.placeholder;
  const commentKey = date => prefix + 'dia:' + date + ':comentario';
  const memory = new Map();
  const dateFormat = options => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...options });
  const monthLabel = dateFormat({ month: 'long', year: 'numeric' });
  const dayLabel = dateFormat({ weekday: 'long', day: 'numeric', month: 'long' });
  const shortDate = dateFormat({ day: '2-digit', month: '2-digit' });
  const iso = date => date.toISOString().slice(0, 10);
  const weekday = date => (date.getUTCDay() + 6) % 7;
  const hasReview = date => weekday(date) === 0 && iso(date) >= '2026-12-21';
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

  // A rotina semanal continua usando a segunda-feira como chave. Tarefas avulsas usam a própria data.
  function extraGroups(day) {
    const date = iso(day);
    const index = weekday(day);
    const groups = [];
    if (weekly[index]) {
      groups.push({
        title: index === 0 ? 'Toda segunda-feira' : 'Toda sexta-feira',
        tasks: hasReview(day) ? weekly[index].concat(weekendReview) : weekly[index],
        period: 'semana:' + iso(shift(day, -index))
      });
    }
    for (const group of specialDates[date] || []) {
      groups.push({ ...group, period: 'dia:' + date });
    }
    return groups;
  }

  function renderExtras() {
    const extras = get('routineExtras');
    extras.replaceChildren();
    for (const { title, tasks, period } of extraGroups(selected)) {
      const heading = document.createElement('div');
      heading.className = 'routine-heading';
      const name = document.createElement('h3');
      name.textContent = title;
      const progress = document.createElement('span');
      progress.setAttribute('aria-live', 'polite');
      heading.append(name, progress);
      const list = document.createElement('div');
      renderTasks(list, tasks, period);
      extras.append(heading, list);
    }
  }

  function updateProgress() {
    for (const button of days.children) {
      const date = button.dataset.date;
      const count = daily.filter(([id]) => checked(prefix + 'dia:' + date + ':' + id)).length;
      const day = new Date(date + 'T00:00:00Z');
      const active = date === iso(selected);
      let total = daily.length;
      let finished = count;
      if (active) get('routineProgress').textContent = count + ' de ' + daily.length;
      extraGroups(day).forEach(({ tasks, period }, index) => {
        const done = tasks.filter(([id]) => checked(prefix + period + ':' + id)).length;
        finished += done;
        total += tasks.length;
        if (active) {
          const progress = get('routineExtras').querySelectorAll('.routine-heading span')[index];
          progress.textContent = done + ' de ' + tasks.length;
        }
      });
      button.querySelector('small').textContent = finished + '/' + total;
      button.classList.toggle('complete', finished === total);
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
    renderExtras();
    comment.placeholder = hasReview(selected)
      ? 'Para a conversa das 16h, o que funcionou, o que fez falta e que oportunidade você viu?'
      : defaultPrompt;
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

(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const field = get('planFile');
  const lock = get('planLock');
  const steps = get('planSteps');
  const error = get('planError');
  const note = get('planNotice');
  const setup = get('planSetup');
  const login = get('planLogin');
  const panel = get('planContent');
  const drawer = get('teamDrawer');
  const recordName = 'le-moritz:pdi:v1';
  const encode = new TextEncoder();
  const cryptoReady = !!(window.isSecureContext && window.crypto?.subtle);
  const minutes = 5;
  let timer, attempt = 0;

  // O documento do Drive contém o mesmo plano em texto estruturado.
  // Nunca inserir o HTML do arquivo no painel ou executar o conteúdo.
  async function parse(text) {
    if (!text || text.length > 30000) throw Error();
    const plan = JSON.parse(text);
    const valid = s => typeof s === 'string' && !!s.trim() && s.length <= 1500;
    if (!Array.isArray(plan) || plan.length !== 3 || !plan.every(p =>
      p && valid(p.title) && valid(p.target) && valid(p.support) &&
      Array.isArray(p.items) && p.items.length && p.items.length <= 30 && p.items.every(valid)
    )) throw Error();
    const data = plan.map(({title, target, items, support}) => ({title, target, items, support}));
    // Atualiza a frequência apenas na edição anterior, inclusive em cópias locais já desbloqueadas.
    const digest = await crypto.subtle.digest('SHA-256', encode.encode(JSON.stringify(data)));
    const revision = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (revision === 'e4aa2f2f229c22a374003595375b7858152af17ec7f4edcce62a0825761ed400') {
      data[2].items[3] = data[2].items[3].replace('por semana', 'por mês');
    }
    return data;
  }

  async function readPlan(file) {
    if (!file || file.size > 2000000) throw Error();
    const raw = await file.text();
    const match = raw.startsWith('%PDF-')
      ? raw.match(/<lm:plan>([^<]+)<\/lm:plan>/)
      : raw.match(/<script type="application\/json" id="pdi-data">([^<]+)<\/script>/);
    return parse(match?.[1]);
  }

  // Apenas o registro cifrado persiste. Salt e vetor novos a cada criação.
  async function derive(password, salt) {
    const material = await crypto.subtle.importKey('raw', encode.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
      material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }
  const to64 = bytes => btoa(Array.from(bytes, n => String.fromCharCode(n)).join(''));
  const from64 = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  const params = iv => ({ name: 'AES-GCM', iv, additionalData: encode.encode(recordName) });

  async function seal(plan, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await derive(password, salt);
    const raw = encode.encode(JSON.stringify(plan));
    const cipher = await crypto.subtle.encrypt(params(iv), key, raw);
    return JSON.stringify({ v: 1, salt: to64(salt), iv: to64(iv), data: to64(new Uint8Array(cipher)) });
  }

  async function unseal(record, password) {
    if (!record || record.length > 150000) throw Error();
    const obj = JSON.parse(record);
    const salt = from64(obj.salt), iv = from64(obj.iv);
    if (obj.v !== 1 || salt.length !== 16 || iv.length !== 12) throw Error();
    const key = await derive(password, salt);
    const raw = await crypto.subtle.decrypt(params(iv), key, from64(obj.data));
    return parse(new TextDecoder().decode(raw));
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }

  function renderStep(step, i) {
    const box = element('details');
    const heading = element('summary');
    heading.append(element('span', String(i + 1).padStart(2, '0')), step.title);
    const actions = element('ol');
    for (const item of step.items) actions.append(element('li', item));
    const support = element('div');
    support.className = 'pdi-support';
    support.append(element('h4', 'Acompanhamento da gestão'), element('p', step.support));
    box.append(heading, element('small', step.target), element('h4', 'Plano de ação'), actions, support);
    box.open = i === 0;
    return box;
  }

  function clearControls() {
    setup.reset();
    login.reset();
    get('planLocal').open = false;
    get('planRecovery').open = false;
    get('planSave').disabled = get('planUnlock').disabled = false;
    error.textContent = note.textContent = '';
  }

  function resetPlan() {
    attempt++;
    clearTimeout(timer);
    clearControls();
    steps.replaceChildren();
    panel.hidden = true;
    let available = cryptoReady, saved = false;
    try { saved = available && localStorage.getItem(recordName) !== null; }
    catch { available = false; }
    get('planGate').hidden = saved;
    get('planLocal').hidden = !available;
    get('planLocked').hidden = !saved;
    if (!available) note.textContent = 'Este navegador não permite a cópia protegida. Use o PDF do Drive.';
  }

  function refreshTimer() {
    if (panel.hidden) return;
    clearTimeout(timer);
    timer = setTimeout(resetPlan, minutes * 60000);
  }

  function display(plan) {
    clearControls();
    steps.replaceChildren(...plan.map(renderStep));
    get('planGate').hidden = get('planLocked').hidden = true;
    panel.hidden = false;
    steps.querySelector('summary').focus({ preventScroll: true });
    refreshTimer();
  }

  setup.addEventListener('submit', async event => {
    event.preventDefault();
    const password = get('planPassword').value;
    error.textContent = note.textContent = '';
    if (password.trim().length < 12) {
      error.textContent = 'Escolha uma senha com ao menos 12 caracteres.';
      get('planPassword').focus();
      return;
    }
    if (password !== get('planConfirm').value) {
      error.textContent = 'As senhas não coincidem. Digite a confirmação outra vez.';
      get('planConfirm').value = '';
      get('planConfirm').focus();
      return;
    }
    const current = ++attempt;
    const button = get('planSave');
    button.disabled = true;
    note.textContent = 'Protegendo o plano…';
    let message = 'Selecione o PDF original baixado do Drive, sem imprimir ou converter o arquivo.';
    try {
      const plan = await readPlan(field.files[0]);
      if (current !== attempt) return;
      message = 'Não foi possível salvar neste navegador. Verifique se o armazenamento local está liberado.';
      const record = await seal(plan, password);
      if (current !== attempt) return;
      if (localStorage.getItem(recordName) !== null) return resetPlan();
      localStorage.setItem(recordName, record);
      if (localStorage.getItem(recordName) !== record) throw Error();
      display(plan);
    } catch {
      if (current === attempt) error.textContent = message;
    } finally {
      if (current === attempt) { button.disabled = false; note.textContent = ''; }
    }
  });

  login.addEventListener('submit', async event => {
    event.preventDefault();
    const current = ++attempt;
    const button = get('planUnlock');
    const password = get('planKey').value;
    get('planKey').value = '';
    error.textContent = '';
    button.disabled = true;
    note.textContent = 'Abrindo o plano…';
    try {
      const record = localStorage.getItem(recordName);
      if (record === null) return resetPlan();
      const plan = await unseal(record, password);
      if (current !== attempt) return;
      if (localStorage.getItem(recordName) !== record) return resetPlan();
      display(plan);
    } catch {
      if (current !== attempt) return;
      error.textContent = 'Não foi possível abrir a cópia. Confira a senha deste navegador.';
      get('planKey').focus();
    } finally {
      if (current === attempt) { button.disabled = false; note.textContent = ''; }
    }
  });

  get('planForget').addEventListener('click', () => {
    if (!window.confirm('Remover a cópia protegida apenas deste navegador? Para criar outra senha, você precisará do PDF.')) return;
    try {
      localStorage.removeItem(recordName);
      resetPlan();
      note.textContent = 'Cópia local removida. O documento no Drive foi mantido.';
      get('planGate').querySelector('a').focus();
    } catch { error.textContent = 'O navegador não permitiu remover a cópia.'; }
  });

  lock.addEventListener('click', () => { resetPlan(); get('planKey').focus(); });
  for (const id of ['teamPlan', 'jessicaRoutine']) {
    get(id).addEventListener('toggle', e => { if (!e.currentTarget.open) resetPlan(); });
  }
  new MutationObserver(() => {
    if (drawer.getAttribute('aria-hidden') === 'true') resetPlan();
  }).observe(drawer, { attributes: true, attributeFilter: ['aria-hidden'] });
  for (const name of ['pointerdown', 'keydown', 'scroll']) drawer.addEventListener(name, refreshTimer, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (!panel.hidden || !get('planLocked').hidden || get('planSave').disabled)) resetPlan();
  });
  window.addEventListener('pagehide', resetPlan);
  window.addEventListener('pageshow', e => { if (e.persisted) resetPlan(); });
  window.addEventListener('storage', e => { if (e.key === recordName || e.key === null) resetPlan(); });
  resetPlan();
})();

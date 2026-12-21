(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const field = get('planFile');
  const lock = get('planLock');
  const steps = get('planSteps');
  const error = get('planError');

  // Leitura local. Só o JSON é aceito e os dados são exibidos como texto.
  async function readPlan(file) {
    if (!file || file.size > 1000000) throw Error();
    const raw = await file.text();
    const data = raw.match(/<script type="application\/json" id="pdi-data">([^<]+)<\/script>/);
    if (!data) throw Error();
    const plan = JSON.parse(data[1]);
    const valid = text => typeof text === 'string' && text.trim().length > 0;
    if (!Array.isArray(plan) || !plan.length || !plan.every(step =>
      step && valid(step.title) && valid(step.target) && valid(step.support) &&
      Array.isArray(step.items) && step.items.length && step.items.every(valid)
    )) throw Error();
    return plan;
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

  let attempt = 0;
  function resetPlan() {
    attempt++;
    field.value = '';
    error.textContent = '';
    steps.replaceChildren();
    get('planContent').hidden = true;
    get('planGate').hidden = false;
    field.disabled = false;
  }

  async function loadPlan() {
    const file = field.files[0];
    if (!file) return;
    const current = ++attempt;
    field.value = '';
    field.disabled = true;
    error.textContent = '';
    try {
      const plan = await readPlan(file);
      if (current !== attempt) return;
      steps.replaceChildren(...plan.map(renderStep));
      get('planGate').hidden = true;
      get('planContent').hidden = false;
      steps.querySelector('summary').focus({ preventScroll: true });
    } catch {
      if (current !== attempt) return;
      error.textContent = 'Não foi possível ler essa cópia. Selecione o HTML original do plano ou abra o PDF no Google Drive.';
    } finally {
      if (current === attempt) field.disabled = false;
    }
  }

  field.addEventListener('change', loadPlan);
  lock.addEventListener('click', () => { resetPlan(); field.focus(); });
  window.addEventListener('pagehide', resetPlan);
  get('teamPlan').addEventListener('toggle', event => {
    if (!event.currentTarget.open) resetPlan();
  });
  resetPlan();
})();

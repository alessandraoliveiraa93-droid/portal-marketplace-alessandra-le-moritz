const daysReported = 14;
const daysInMonth = 31;
const remainingDays = daysInMonth - daysReported;

// Faturamento teórico das abas de marketplaces, em reais, até 14/12/2026.
const channelResults = [
  { id: 'ml', name: 'Mercado Livre', goal: 1510000, actual: 488622.43, daily: 49765.20 },
  { id: 'shopee', name: 'Shopee', goal: 400000, actual: 107538.30, daily: 10695.00 },
  { id: 'amazon', name: 'Amazon', goal: 90000, actual: 19610.18, daily: 908.98 },
  { id: 'tiktok', name: 'TikTok Shop', goal: 400000, actual: 257011.42, daily: 28315.36 }
];

function calculateRevenue(result) {
  const gap = Math.max(0, result.goal - result.actual);
  const projection = result.actual / daysReported * daysInMonth;
  return {
    ...result,
    gap,
    projection,
    dailyGoal: remainingDays ? gap / remainingDays : 0,
    attainment: result.actual / result.goal * 100,
    projectedAttainment: projection / result.goal * 100
  };
}

const totals = channelResults.reduce((sum, channel) => ({
  actual: sum.actual + channel.actual,
  goal: sum.goal + channel.goal,
  daily: sum.daily + channel.daily
}), { actual: 0, goal: 0, daily: 0 });

const revenueDashboard = {
  total: calculateRevenue(totals),
  channels: channelResults.map(calculateRevenue)
};

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percentage = value => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + '%';

function renderRevenueDashboard() {
  const summary = document.querySelector('#revenueSummary');
  const list = document.querySelector('#revenueChannelList');
  if (!summary || !list) return;

  const total = revenueDashboard.total;
  summary.innerHTML = `
    <article class="summary-card primary">
      <div>
        <span class="summary-label">Faturamento realizado</span>
        <strong class="summary-value">${currency.format(total.actual)}</strong>
        <p class="summary-sub">14/12 · ${currency.format(total.daily)}</p>
      </div>
      <div class="attainment-ring" style="--progress:${Math.min(total.attainment, 100) * 3.6}deg" aria-label="${percentage(total.attainment)} da meta">
        <strong>${percentage(total.attainment)}</strong>
      </div>
    </article>
    <article class="summary-card">
      <span class="summary-label">Meta total</span>
      <strong class="summary-value">${currency.format(total.goal)}</strong>
      <p class="summary-sub">Dezembro de 2026</p>
    </article>
    <article class="summary-card">
      <span class="summary-label">Falta para a meta</span>
      <strong class="summary-value">${currency.format(total.gap)}</strong>
      <p class="summary-sub">${currency.format(total.dailyGoal)} por dia até 31/12</p>
    </article>
    <article class="summary-card">
      <span class="summary-label">Projeção do mês</span>
      <strong class="summary-value">${currency.format(total.projection)}</strong>
      <p class="summary-sub">${percentage(total.projectedAttainment)} da meta mensal</p>
    </article>
  `;

  list.innerHTML = revenueDashboard.channels.map(channel => {
    const actualWidth = Math.min((channel.actual / channel.goal) * 100, 100);
    const projectionWidth = Math.min((channel.projection / channel.goal) * 100, 100);
    return `
      <article class="revenue-row">
        <div class="revenue-row-head">
          <span class="revenue-channel-name">${channel.name}<small class="data-note" style="display:block">14/12 · ${currency.format(channel.daily)}</small></span>
          <span class="revenue-attainment">${percentage(channel.attainment)} atingido</span>
        </div>
        <div class="revenue-bars" aria-label="${channel.name}: ${percentage(channel.attainment)} da meta realizada">
          <span class="revenue-bar-projection" style="width:${projectionWidth}%"></span>
          <span class="revenue-bar-actual" style="width:${actualWidth}%"></span>
        </div>
        <div class="revenue-metrics">
          <div class="revenue-metric"><span>Meta</span><strong>${currency.format(channel.goal)}</strong></div>
          <div class="revenue-metric"><span>Realizado</span><strong>${currency.format(channel.actual)}</strong></div>
          <div class="revenue-metric negative"><span>Falta</span><strong>${currency.format(channel.gap)}</strong></div>
          <div class="revenue-metric"><span>Projeção</span><strong>${currency.format(channel.projection)}</strong></div>
        </div>
      </article>
    `;
  }).join('');
}

renderRevenueDashboard();


const teamDrawer = document.querySelector('#teamDrawer');
const teamOverlay = document.querySelector('#teamOverlay');
const teamClose = document.querySelector('#teamClose');

function openTeamDrawer() {
  teamDrawer.classList.add('open');
  teamDrawer.setAttribute('aria-hidden', 'false');
  teamOverlay.hidden = false;
  teamClose.focus();
}

function closeTeamDrawer() {
  teamDrawer.classList.remove('open');
  teamDrawer.setAttribute('aria-hidden', 'true');
  teamOverlay.hidden = true;
}

teamClose.addEventListener('click', closeTeamDrawer);
teamOverlay.addEventListener('click', closeTeamDrawer);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && teamDrawer.classList.contains('open')) closeTeamDrawer();
});

const channels = [
  { id: 'ml', name: 'Mercado Livre', short: 'ML', logo: 'https://cdn.simpleicons.org/mercadolibre/2D3277', description: 'Performance, operação Full e estratégia comercial.', accent: '#987d19', soft: '#fbf2bf' },
  { id: 'tiktok', name: 'TikTok Shop', short: 'TT', logo: 'https://cdn.simpleicons.org/tiktok/000000', description: 'Conteúdo, lives, afiliados e conversão.', accent: '#373036', soft: '#eee8ed' },
  { id: 'shopee', name: 'Shopee', short: 'SH', logo: 'https://cdn.simpleicons.org/shopee/EE4D2D', description: 'Campanhas, cupons, mídia e crescimento.', accent: '#b44d36', soft: '#f9ddd3' },
  { id: 'amazon', name: 'Amazon', short: 'AZ', logo: 'https://cdn.simpleicons.org/amazon/FF9900', description: 'Catálogo, rentabilidade e desenvolvimento do canal.', accent: '#3d6e8b', soft: '#dcebf2' }
];


const dailyRoutines = {
  ml: [
    'Conferir faturamento, pedidos e cancelamentos do dia anterior',
    'Validar estoque Full e risco de ruptura dos principais SKUs',
    'Revisar anúncios pausados, reputação e mensagens pendentes',
    'Acompanhar campanhas de Ads, investimento e retorno',
    'Verificar preços, promoções e competitividade dos anúncios'
  ],
  shopee: [
    'Conferir faturamento, pedidos pendentes e expedição',
    'Validar estoque dos produtos prioritários',
    'Acompanhar Ads, cupons e campanhas ativas',
    'Responder chat, avaliações e ocorrências da conta',
    'Revisar afiliados, ofertas e oportunidades promocionais'
  ],
  amazon: [
    'Conferir pedidos, faturamento e cancelamentos',
    'Monitorar estoque, Buy Box e produtos indisponíveis',
    'Verificar anúncios bloqueados ou com erro de catálogo',
    'Acompanhar Ads e rentabilidade do canal',
    'Revisar notificações de performance da conta'
  ],
  tiktok: [
    'Conferir pedidos, faturamento e prazos de expedição',
    'Acompanhar GMV Max, investimento e retorno',
    'Validar estoque e produtos ativos nas campanhas',
    'Monitorar afiliados, amostras e conteúdos publicados',
    'Revisar lives, violações e notificações da conta'
  ]
};

const sections = [
  ['◫', 'Indicadores e metas', 'Faturamento, margem, ROAS e progresso das metas.'],
  ['↗', 'Links importantes', 'Acesso rápido às páginas e ferramentas do canal.'],
  ['▤', 'Documentos e treinamentos', 'Materiais, procedimentos e conteúdos de apoio.'],
  ['◇', 'Calendário de campanhas', 'Datas comerciais, ações e entregas planejadas.'],
  ['✓', 'Planos de ação', 'Prioridades, responsáveis, prazos e andamento.'],
  ['○', 'Contatos e acessos', 'Contatos úteis e orientações de acesso sem expor senhas.']
];

const grid = document.querySelector('#channelGrid');
const dialog = document.querySelector('#channelDialog');
const dialogContent = document.querySelector('#dialogContent');

grid.innerHTML = channels.map(channel => `
  <article class="channel-card" tabindex="0" role="button" aria-label="Abrir ${channel.name}" style="--accent:${channel.accent};--accent-soft:${channel.soft}" data-channel="${channel.id}">
    <div class="card-top"><span class="channel-icon"><img class="channel-logo" src="${channel.logo}" alt="Logo ${channel.name}"></span><span class="arrow">↗</span></div>
    <h3>${channel.name}</h3><p>${channel.description}</p>
    <div class="card-meta"><span>Metas</span><span>Campanhas</span><span>Documentos</span></div>
  </article>`).join('') + `
  <article class="channel-card utility-card" tabindex="0" role="button" id="teamAccessButton" aria-label="Abrir rotinas do time" style="--accent:#8d4f62;--accent-soft:#f0d9e0">
    <div class="card-top"><span class="channel-icon">RT</span><span class="arrow">＋</span></div>
    <h3>Rotinas do time</h3><p>Atividades recorrentes organizadas por responsável.</p>
    <div class="card-meta"><span>Jéssica</span><span>Alessandra</span></div>
  </article>
  <article class="channel-card utility-card" tabindex="0" role="button" id="agendaAccessButton" aria-label="Abrir calendário de campanhas" style="--accent:#6e568d;--accent-soft:#e8def3">
    <div class="card-top"><span class="channel-icon">CA</span><span class="arrow">＋</span></div>
    <h3>Campanhas</h3><p>Calendário comercial, datas importantes e ações planejadas.</p>
    <div class="card-meta"><span>Calendário</span><span>Planejamento</span></div>
  </article>`;


function openAgenda() {
  dialogContent.innerHTML = `
    <div class="dialog-head" style="--soft:#e8def3">
      <span class="channel-icon" style="background:#e8def3;color:#6e568d">CA</span>
      <h2>Campanhas</h2>
      <p>Calendário comercial, datas importantes e ações planejadas.</p>
    </div>
    <div class="dialog-body">
      <div class="empty-panel" style="grid-column:1 / -1">
        <span class="empty-icon">✦</span>
        <div><strong>Calendário pronto para receber suas campanhas</strong><p>As datas serão incluídas conforme o planejamento comercial.</p></div>
      </div>
    </div>`;
  dialog.showModal();
}

document.querySelector('#teamAccessButton').addEventListener('click', openTeamDrawer);
document.querySelector('#teamAccessButton').addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') openTeamDrawer();
});
document.querySelector('#agendaAccessButton').addEventListener('click', openAgenda);
document.querySelector('#agendaAccessButton').addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') openAgenda();
});

function openChannel(id) {
  const channel = channels.find(item => item.id === id);
  const performance = revenueDashboard.channels.find(item => item.id === id);
  const routine = dailyRoutines[id] || [];

  dialogContent.innerHTML = `
    <div class="dialog-head" style="--soft:${channel.soft}">
      <span class="channel-icon" style="background:${channel.soft};color:${channel.accent}"><img class="channel-logo" src="${channel.logo}" alt="Logo ${channel.name}"></span>
      <h2>${channel.name}</h2><p>${channel.description}</p>
    </div>

    <div class="channel-kpis">
      <div class="channel-kpi meta-monthly"><span>Meta mensal</span><strong>${currency.format(performance.goal)}</strong></div>
      <div class="channel-kpi daily-needed"><span>Meta diária de 15 a 31/12</span><strong>${currency.format(performance.dailyGoal)}</strong></div>
      <div class="channel-kpi actual"><span>Realizado</span><strong>${currency.format(performance.actual)}</strong></div>
      <div class="channel-kpi attainment"><span>Atingimento</span><strong>${percentage(performance.attainment)}</strong></div>
      <div class="channel-kpi projection"><span>Projeção</span><strong>${currency.format(performance.projection)}</strong></div>
    </div>

    <section class="channel-functions-section">
      <h3>Principais funções do canal</h3>
      <ul class="routine-list">${routine.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>

    <div class="dialog-body">
      <h3 class="dialog-section-title">Outras informações do canal</h3>
      ${sections.map(item => `<section class="info-block"><span>${item[0]}</span><h3>${item[1]}</h3><p>${item[2]}</p></section>`).join('')}
    </div>`;
  dialog.showModal();
}

grid.addEventListener('click', event => {
  const card = event.target.closest('[data-channel]');
  if (card) openChannel(card.dataset.channel);
});
grid.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.dataset.channel) openChannel(event.target.dataset.channel);
});
document.querySelector('.close-button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.querySelector('.menu-button').addEventListener('click', event => {
  const header = document.querySelector('.topbar');
  header.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', header.classList.contains('open'));
});

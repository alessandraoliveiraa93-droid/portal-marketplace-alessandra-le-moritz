const daysReported = 23;
const daysInMonth = 31;
const remainingDays = daysInMonth - daysReported;

// Faturamento teórico das abas de marketplaces, em reais, até 23/12/2026.
const channelResults = [
  { id: 'ml', margin: 29.32, name: 'Mercado Livre', goal: 1510000, actual: 829090.58, daily: 22319.70 },
  { id: 'shopee', margin: 33.62, name: 'Shopee', goal: 400000, actual: 192572.85, daily: 5673.65 },
  { id: 'amazon', margin: 27.52, name: 'Amazon', goal: 90000, actual: 35810.51, daily: 2477.95 },
  { id: 'tiktok', margin: 21.23, name: 'TikTok Shop', goal: 400000, actual: 436999.77, daily: 10990.50 }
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

totals.margin = 27.47;
const revenueDashboard = {
  total: calculateRevenue(totals),
  channels: channelResults.map(calculateRevenue)
};

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percentage = value => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + '%';

// CPA: uma linha por dia, em ordem, até daysReported. Atualizar também data-period no HTML.
// [dia, pedidos pagos, faturamento, ticket da CPA, Ads, TikTok Ads (só TikTok)].
// Valores monetários em centavos. TikTok: GMV Max (interno) + TikTok Ads (externo).
// null = sem lançamento; zero explícito é válido. Sinalizar divergências em adsNote.
const dailyCPA = {
  period: '2026-12',
  adsNote: 'TikTok Ads de 01 a 20/12 incluído conforme a CPA, com datas de julho na origem. De 21 a 23/12, só há GMV Max. Investimento e margem sujeitos a revisão.',
  ml: [
    [1, 224, 2963744, 13231, 244893],
    [2, 216, 3052080, 14130, 315171],
    [3, 176, 3025968, 17193, 283959],
    [4, 150, 2374200, 15828, 239890],
    [5, 143, 2289287, 16009, 237838],
    [6, 192, 3210624, 16722, 271075],
    [7, 184, 2838752, 15428, 230250],
    [8, 168, 2802576, 16682, 226802],
    [9, 208, 3131440, 15055, 306875],
    [10, 279, 4128642, 14798, 322045],
    [11, 320, 4787520, 14961, 386241],
    [12, 303, 4512276, 14892, 428153],
    [13, 303, 4768614, 15738, 428338],
    [14, 339, 4976520, 14680, 435865],
    [15, 326, 4965632, 15232, 345442],
    [16, 313, 4812062, 15374, 327746],
    [17, 290, 4372620, 15078, 370549],
    [18, 250, 3572750, 14291, 385820],
    [19, 221, 3054220, 13820, 306984],
    [20, 325, 4241250, 13050, 441117],
    [21, 273, 3878511, 14207, 331142],
    [22, 180, 2917800, 16210, 293098],
    [23, 130, 2231970, 17169, 276912]
  ],
  shopee: [
    [1, 26, 394771, 15183, 104972],
    [2, 43, 661832, 15391, 112508],
    [3, 31, 465183, 15006, 59387],
    [4, 28, 477789, 17064, 31201],
    [5, 42, 676080, 16097, 81718],
    [6, 55, 921203, 16749, 116636],
    [7, 30, 526190, 17540, 88762],
    [8, 50, 745983, 14920, 279415],
    [9, 59, 928799, 15742, 132917],
    [10, 53, 743900, 14036, 75504],
    [11, 58, 830200, 14314, 104909],
    [12, 100, 1360200, 13602, 199858],
    [13, 72, 952200, 13225, 165741],
    [14, 69, 1069500, 15500, 177885],
    [15, 64, 997400, 15584, 157470],
    [16, 55, 818900, 14889, 131036],
    [17, 76, 1139245, 14990, 190820],
    [18, 51, 762600, 14953, 105134],
    [19, 62, 872380, 14071, 148805],
    [20, 92, 1312050, 14261, 205843],
    [21, 80, 1168885, 14611, 187232],
    [22, 61, 864630, 14174, 125522],
    [23, 39, 567365, 14548, 83515]
  ],
  amazon: [
    [1, 2, 31200, 15600, 50243],
    [2, 8, 113060, 14132, 69148],
    [3, 7, 87660, 12523, 52022],
    [4, 18, 221272, 12293, 55113],
    [5, 20, 349770, 17489, 57896],
    [6, 17, 226183, 13305, 56555],
    [7, 7, 87533, 12505, 0],
    [8, 1, 11700, 11700, 0],
    [9, 9, 158564, 17618, 6833],
    [10, 7, 94500, 13500, 12321],
    [11, 10, 181597, 18160, 21563],
    [12, 5, 71770, 14354, 24797],
    [13, 12, 235311, 19609, 19069],
    [14, 6, 90898, 15150, 25292],
    [15, 2, 22200, 11100, 18947],
    [16, 10, 163145, 16315, 10149],
    [17, 9, 165445, 18383, 13878],
    [18, 13, 182361, 14028, 18719],
    [19, 11, 161054, 14641, 43765],
    [20, 29, 394925, 13618, 62527],
    [21, 9, 138225, 15358, 64126],
    [22, 10, 144883, 14488, 48818],
    [23, 16, 247795, 15487, 56301]
  ],
  tiktok: [
    [1, 43, 602211, 14005, 148596, 100132],
    [2, 46, 605981, 13174, 135914, 100082],
    [3, 52, 650200, 12504, 139152, 100090],
    [4, 59, 681627, 11553, 167744, 99859],
    [5, 176, 1954160, 11103, 412320, 99490],
    [6, 314, 3567624, 11362, 738591, 100141],
    [7, 218, 2662093, 12211, 559993, 100115],
    [8, 112, 1426773, 12739, 279415, 100254],
    [9, 99, 1199933, 12121, 362049, 100030],
    [10, 135, 1775724, 13154, 502290, 100089],
    [11, 177, 2297900, 12982, 507448, 100023],
    [12, 180, 2458016, 13656, 507448, 99348],
    [13, 223, 2987364, 13396, 619581, 100138],
    [14, 215, 2831536, 13170, 544594, 99891],
    [15, 189, 2517242, 13319, 528534, 100318],
    [16, 238, 3120864, 13113, 653057, 100119],
    [17, 178, 2296640, 12902, 498411, 100027],
    [18, 158, 2067001, 13082, 478619, 99941],
    [19, 157, 2033140, 12950, 443188, 99566],
    [20, 144, 1833052, 12730, 395197, 100226],
    [21, 121, 1548374, 12796, 360725, null],
    [22, 115, 1483472, 12900, 324421, null],
    [23, 86, 1099050, 12780, 247055, null]
  ]
};

function sumReported(values) {
  const known = values.filter(Number.isSafeInteger);
  return known.length ? known.reduce((a, b) => a + b, 0) : null;
}

function combineDaily(rows) {
  const sum = key => rows.reduce((amount, row) => amount + row[key], 0);
  const sales = sum('sales');
  const orders = rows.every(row => row.orders !== null) ? sum('orders') : null;
  return {
    sales, orders,
    ticket: orders ? Math.round(sales / orders) : null,
    ads: sumReported(rows.map(row => row.ads)),
    partial: rows.some(row => row.partial)
  };
}

function buildDailyReports(source) {
  const period = document.getElementById('dailyOverview').dataset.period;
  if (source.period !== period || !daysReported || daysReported > daysInMonth) return null;
  const reports = {};
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  for (const channel of channelResults) {
    const data = source[channel.id];
    if (data?.length !== daysReported) return null;
    const rows = [];
    for (const [day, orders, sales, ticket, ads, extra] of data) {
      if (day !== rows.length + 1 || !valid(sales)) return null;
      const spend = channel.id === 'tiktok' ? [ads, extra] : [ads];
      const known = spend.filter(valid);
      rows.push({
        day, sales, orders: valid(orders) ? orders : null,
        ticket: valid(ticket) && orders !== 0 ? ticket : null,
        ads: sumReported(known),
        partial: known.length !== spend.length
      });
    }
    const total = combineDaily(rows);
    if (channel.id === 'tiktok') {
      total.gmvMax = sumReported(data.map(row => row[4]).filter(valid));
      total.tiktokAds = sumReported(data.map(row => row[5]).filter(valid));
    }
    if (total.sales !== Math.round(channel.actual * 100) ||
        rows[daysReported - 1].sales !== Math.round(channel.daily * 100)) return null;
    reports[channel.id] = { rows, total };
  }
  const rows = Array.from({ length: daysReported }, (_, index) => ({
    day: index + 1,
    ...combineDaily(channelResults.map(channel => reports[channel.id].rows[index]))
  }));
  reports.all = { rows, total: combineDaily(rows) };
  return reports;
}

const dailyReports = buildDailyReports(dailyCPA);
const dailyMoney = cents => cents === null ? '—' : currency.format(cents / 100);
const dailyCount = new Intl.NumberFormat('pt-BR');
const dailyNumber = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dailyAmount = value => value === null ? '—' : dailyNumber.format(value / 100);

function renderDailyReport(channel) {
  if (!dailyReports) return '<p class="daily-pending">Detalhamento diário em conferência.</p>';
  const { rows, total } = dailyReports[channel?.id ?? 'all'];
  const [year, month] = dailyCPA.period.split('-');
  const date = day => String(day).padStart(2, '0') + '/' + month;
  const range = (daysReported > 1 ? '01 a ' : '') + date(daysReported) + '/' + year;
  const name = channel?.name ?? 'Todos os canais';
  const includesTikTok = !channel || channel.id === 'tiktok';
  const note = includesTikTok ? dailyCPA.adsNote : '';
  const partial = total.partial ? ' (parcial)' : note ? ' (provisório)' : '';
  const tiktok = dailyReports.tiktok.total;
  const values = row => `
    <td>${dailyAmount(row.sales)}</td>
    <td class="daily-orders">${row.orders === null ? '—' : dailyCount.format(row.orders)}</td>
    <td>${dailyAmount(row.ticket)}</td>
    <td>${dailyAmount(row.ads)}${row.partial ? '<sup aria-label="parcial">*</sup>' : ''}</td>`;
  return `
    <details class="daily-report">
      <summary>
        <span class="daily-title">Faturamento por dia<small>${channel ? '' : 'Todos os canais · '}${range}</small></span>
        <span class="daily-stat">Ticket médio<strong>${dailyMoney(total.ticket)}</strong></span>
        <span class="daily-stat"><span class="daily-ad-label">Investimento em </span>Ads${partial}<strong>${dailyMoney(total.ads)}</strong></span>
        <span class="daily-toggle" aria-hidden="true"></span>
      </summary>
      <div class="daily-notes">
        <p>Valores em R$. ${channel ? 'Ticket diário conforme a CPA. ' : ''}Ticket ${channel ? 'do período' : 'geral'} = faturamento ÷ pedidos pagos.</p>
        ${includesTikTok ? `<p><strong>TikTok Shop:</strong> GMV Max (interno) ${dailyMoney(tiktok.gmvMax)} + TikTok Ads (externo) ${dailyMoney(tiktok.tiktokAds)}.</p>` : ''}
        ${total.partial || note ? `<p class="daily-warning">${total.partial ? '* Investimento parcial. ' : ''}${note || 'Há valores de Ads em conferência.'}</p>` : ''}
      </div>
      <div class="daily-scroll" tabindex="0" role="region" aria-label="Resultados por dia · ${name}">
        <table aria-label="${name} · ${range} · Valores em reais">
          <thead><tr><th scope="col">Dia</th><th scope="col">Faturamento</th><th scope="col" class="daily-orders">Pedidos pagos</th><th scope="col">Ticket médio</th><th scope="col">Ads</th></tr></thead>
          <tbody>${rows.slice().reverse().map(row => `
            <tr><th scope="row">${date(row.day)}</th>${values(row)}</tr>`).join('')}
          </tbody>
          <tfoot><tr><th scope="row">Total</th>${values(total)}</tr></tfoot>
        </table>
      </div>
    </details>`;
}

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
        <p class="summary-sub">Em 23/12 · ${currency.format(total.daily)}</p>
      </div>
      <strong class="total-rate">${percentage(total.attainment)} da meta</strong>
    </article>
    <article class="summary-card">
      <span class="summary-label">Meta total</span>
      <strong class="summary-value">${currency.format(total.goal)}</strong>
      <p class="summary-sub">Dezembro de 2026 · ${remainingDays} dias restantes · Margem líquida: ${percentage(total.margin)}</p>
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

  document.getElementById('dailyOverview').innerHTML = renderDailyReport();
  list.innerHTML = revenueDashboard.channels.map(channel => {
    const actualWidth = Math.min((channel.actual / channel.goal) * 100, 100);
    const projectionWidth = Math.min((channel.projection / channel.goal) * 100, 100);
    return `
      <article class="revenue-row">
        <div class="revenue-row-head">
          <span class="revenue-channel-name"><img class="channel-logo goal-logo" src="${channels.find(c=>c.id===channel.id).logo}" alt="">${channel.name}<small class="data-note" style="display:block">23/12 · ${currency.format(channel.daily)}</small><small class="mc-note">Margem líquida · ${percentage(channel.margin)}</small></span>
          <span class="revenue-attainment">${percentage(channel.attainment)}</span>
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
        ${renderDailyReport(channel)}
      </article>
    `;
  }).join('');
}




const teamDrawer = document.querySelector('#teamDrawer');
const teamOverlay = document.querySelector('#teamOverlay');
const teamClose = document.querySelector('#teamClose');

function openTeamDrawer() {
  teamDrawer.inert = false;
  teamDrawer.classList.add('open');
  teamDrawer.setAttribute('aria-hidden', 'false');
  teamOverlay.hidden = false;
  teamClose.focus();
}

function closeTeamDrawer() {
  if (teamDrawer.contains(document.activeElement)) document.getElementById('teamAccessButton').focus();
  teamDrawer.inert = true;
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
  { id: 'ml', name: 'Mercado Livre', short: 'ML', logo: 'mercado-livre.svg', description: 'Performance, operação Full e estratégia comercial.', accent: '#987d19', soft: '#fbf2bf' },
  { id: 'tiktok', name: 'TikTok Shop', short: 'TT', logo: 'tiktok.svg', description: 'Conteúdo, lives, afiliados e conversão.', accent: '#373036', soft: '#eee8ed' },
  { id: 'shopee', name: 'Shopee', short: 'SH', logo: 'shopee.svg', description: 'Campanhas, cupons, mídia e crescimento.', accent: '#b44d36', soft: '#f9ddd3' },
  { id: 'amazon', name: 'Amazon', short: 'AZ', logo: 'amazon.svg', description: 'Catálogo, rentabilidade e desenvolvimento do canal.', accent: '#3d6e8b', soft: '#dcebf2' }
];
renderRevenueDashboard();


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
  <button class="channel-card" type="button" data-channel="${channel.id}">
    <span class="market-badge" style="--badge-bg:${channel.soft}"><img class="channel-logo" src="${channel.logo}" alt=""></span>
    ${channel.name}<svg class="access-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
  </button>`).join('') + `
  <button type="button" class="channel-card" id="teamAccessButton"><span aria-hidden="true" class="lm-pic pic-team"></span>Rotinas do time<svg class="access-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></button>
  <button type="button" class="channel-card" id="agendaAccessButton"><span aria-hidden="true" class="lm-pic pic-campaign"></span>Campanhas<svg class="access-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></button>`;

function openAgenda() {
  dialogContent.innerHTML = `
    <div class="dialog-head" style="--soft:#e8def3">
      
      <span aria-hidden="true" class="lm-pic pic-campaign"></span>
      <h2>Campanhas</h2>
      <p>Calendário comercial, datas importantes e ações planejadas.</p>
    </div>
    <div class="dialog-body">
      <div class="empty-panel" style="grid-column:1 / -1">
        
        <div><strong>Calendário pronto para receber suas campanhas</strong><p>As datas serão incluídas conforme o planejamento comercial.</p></div>
      </div>
    </div>`;
  dialog.showModal();
}

document.querySelector('#teamAccessButton').addEventListener('click', openTeamDrawer);
document.querySelector('#agendaAccessButton').addEventListener('click', openAgenda);

function openChannel(id) {
  const channel = channels.find(item => item.id === id);
  const performance = revenueDashboard.channels.find(item => item.id === id);
  const routine = dailyRoutines[id] || [];

  dialogContent.innerHTML = `
    <div class="dialog-head" style="--soft:${channel.soft}">
      <span class="channel-icon"><img class="channel-logo" src="${channel.logo}" alt="Logo ${channel.name}"></span>
      <h2>${channel.name}</h2><p>${channel.description}</p>
    </div>

    <div class="channel-kpis">
      <div class="channel-kpi meta-monthly"><span>Meta mensal</span><strong>${currency.format(performance.goal)}</strong></div>
      <div class="channel-kpi daily-needed"><span>Meta diária de 24 a 31/12</span><strong>${currency.format(performance.dailyGoal)}</strong></div>
      <div class="channel-kpi actual"><span>Realizado</span><strong>${currency.format(performance.actual)}</strong><small>23/12: ${currency.format(performance.daily)}</small><small style="display:block">Falta: ${currency.format(performance.gap)}</small></div>
      <div class="channel-kpi attainment"><span>Atingimento</span><strong>${percentage(performance.attainment)}</strong></div>
      <div class="channel-kpi projection"><span>Projeção</span><strong>${currency.format(performance.projection)}</strong></div>
      <div class="channel-kpi mc-card"><span>Margem líquida · 01 a 23/12</span><strong>${percentage(performance.margin)}</strong></div>
    </div>
    ${renderDailyReport(performance)}
    <details class="abc">
      <summary>Curva ABC por SKU <small id="abcStatus">Aguardando base</small></summary>
      <p>Participação no faturamento do canal em dezembro de 2026. Cada SKU entra na faixa que ajuda a completar.</p>
      <div id="abcGroups"></div>
      <details class="abc-input"><summary>Colar dados de ${channel.name}</summary>
        <p>Copie da planilha duas colunas sem cabeçalho, SKU e faturamento total em reais. Use apenas vendas válidas de dezembro deste canal. Os dados ficam neste navegador.</p>
        <textarea rows="4" aria-label="SKU e faturamento" placeholder="SKU001&#9;1.250,00"></textarea>
        <button type="button">Calcular curva</button>
        <p role="status"></p>
      </details>
    </details>
    <section class="channel-functions-section">
      <h3>Principais funções do canal</h3>
      <ul class="routine-list">${routine.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>

    <div class="dialog-body">
      <h3 class="dialog-section-title">Outras informações do canal</h3>
      ${sections.map(item => `<section class="info-block"><span>${item[0]}</span><h3>${item[1]}</h3><p>${item[2]}</p></section>`).join('')}
    </div>`;
  setupABC(id);
  dialog.showModal();
}

grid.addEventListener('click', event => {
  const card = event.target.closest('[data-channel]');
  if (card) openChannel(card.dataset.channel);
});
document.querySelector('.close-button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.querySelector('.menu-button').addEventListener('click', event => {
  const header = document.querySelector('.topbar');
  header.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', header.classList.contains('open'));
});

document.querySelector('nav').addEventListener('click', () => {
  document.querySelector('.topbar').classList.remove('open');
  document.querySelector('.menu-button').setAttribute('aria-expanded', 'false');
});

// Each group is normalized to its own total. The two bands share a 60-unit stack.
function flowBand(start, end, height, color) {
  const bottom = start + height;
  const targetBottom = end + height;
  return `<path fill="${color}" d="M0 ${start} C110 ${start} 130 ${end} 240 ${end}
    V${targetBottom} C130 ${targetBottom} 110 ${bottom} 0 ${bottom} Z"/>`;
}

function renderPurchaseFlows() {
  const container = document.getElementById('purchaseFlows');
  const table = container.closest('.ret-report').querySelector('.breakdown table');
  const formatCount = new Intl.NumberFormat('pt-BR');
  const formatShare = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1 });
  const sources = Array.from(table.tHead.rows[0].cells).slice(1);
  container.innerHTML = sources.map((source, index) => {
    const column = index + 1;
    const readCount = row => Number(row.cells[column].textContent.replaceAll('.', ''));
    const total = readCount(table.tFoot.rows[0]);
    const marketplace = readCount(table.tBodies[0].rows[0]);
    const share = marketplace / total;
    const height = 60 * share;
    return `
      <article class="flow">
        <div class="origin"><strong>${source.textContent}</strong><span>${formatCount.format(total)} segundas compras</span></div>
        <svg viewBox="0 0 240 140" preserveAspectRatio="none" aria-hidden="true">
          ${flowBand(40, 35 - height / 2, height, 'var(--purple)')}
          ${flowBand(40 + height, 105 - (60 - height) / 2, 60 - height, 'var(--teal)')}
        </svg>
        <div class="destinations">
          <div><span class="category">Marketplace (ML)</span><strong>${formatShare.format(share)}</strong><span>${formatCount.format(marketplace)}</span></div>
          <div><span class="category">Outras atribuições</span><strong>${formatShare.format(1 - share)}</strong><span>${formatCount.format(total - marketplace)}</span></div>
        </div>
      </article>`;
  }).join('');
}

renderPurchaseFlows();

const archive = document.getElementById('retentionArchive');
archive.addEventListener('toggle', () => {
  if (!archive.open) {
    archive.querySelectorAll('details[open]').forEach(report => {
      report.open = false;
    });
  }
});

const { actual, goal, attainment } = revenueDashboard.total;
document.getElementById('homeRevenue').innerHTML = `
  <p>Faturamento acumulado</p>
  <strong>${currency.format(actual)}</strong>
  <p>23/12: ${currency.format(totals.daily)} · Margem do mês: ${percentage(totals.margin)}</p>
  ${dailyReports ? `<dl class="home-daily">
    <div><dt>Ticket médio</dt><dd>${dailyMoney(dailyReports.all.total.ticket)}</dd></div>
    <div><dt>Ads${dailyReports.all.total.partial ? ' (parcial)' : dailyCPA.adsNote ? ' (provisório)' : ''}</dt><dd>${dailyMoney(dailyReports.all.total.ads)}</dd></div>
  </dl>` : ''}
  <progress value="${actual}" max="${goal}" aria-label="Progresso da meta mensal"></progress>
  <div><b>${percentage(attainment)}</b><span>Meta de ${currency.format(goal)}</span></div>
`;

const pages = Array.from(document.querySelectorAll('main > [data-page]'));
const menuLinks = document.querySelectorAll('#mainNav a');

function showPage() {
  const hash = location.hash.slice(1);
  const aliases = { diario: 'faturamento', 'retencao-2026-12-16': 'retencao', agenda: 'canais', jessica: 'canais', pdi: 'canais', bases: 'canais' };
  const requested = aliases[hash] || hash;
  const page = pages.find(item => item.dataset.page === requested) || pages[0];
  const home = page.dataset.page === 'inicio';
  if (dialog.open) dialog.close();
  closeTeamDrawer();
  archive.open = false;
  document.getElementById('resourceLinks').open = hash === 'bases';
  for (const item of pages) item.hidden = item !== page;
  document.querySelector('.back-home').hidden = home;
  for (const link of menuLinks) {
    if (link.hash === '#' + page.dataset.page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const heading = page.querySelector('h1');
  document.title = (home ? 'Portal de marketplaces' : heading.textContent) + ' | Le Moritz';
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (hash === 'diario') {
    const report = document.querySelector('#dailyOverview details');
    if (report) {
      report.open = true;
      report.querySelector('summary').focus({ preventScroll: true });
      document.getElementById('dailyOverview').scrollIntoView();
    }
  }
  if (hash === 'agenda') openAgenda();
  if (hash === 'jessica' || hash === 'pdi') {
    document.getElementById('teamPlan').open = hash === 'pdi';
    teamDrawer.scrollTop = 0;
    document.getElementById('jessicaRoutine').open = true;
    openTeamDrawer();
  }
}

window.addEventListener('hashchange', showPage);
showPage();

function classifyABC(raw) {
  const sums = new Map();
  raw.trim().split(/\r?\n/).forEach((line,i)=>{
    const [sku,amount,...extra] = line.split(/\t|;/).map(x=>x.trim());
    const value = (amount||'').replace(/^R\$\s*/,'');
    if (!sku || extra.length || !/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$|^\d+\.\d{1,2}$/.test(value))
      throw Error('Confira a linha '+(i+1)+'. Use SKU e valor positivo, separados por tabulação ou ponto e vírgula.');
    const cents = Math.round(100*Number(/\.\d{1,2}$/.test(value)?value:value.replace(/\./g,'').replace(',','.')));
    if (!Number.isSafeInteger(cents)) throw Error('Valor inválido na linha '+(i+1));
    if (cents) sums.set(sku,(sums.get(sku)||0)+cents);
  });
  const total = [...sums.values()].reduce((a,b)=>a+b,0);
  if (!total) throw Error('Informe pelo menos uma venda acima de zero.');
  let sum=0;
  return [...sums].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([sku,n])=>{
    const group = sum*100 < total*80 ? 0 : sum*100 < total*95 ? 1 : 2;
    sum+=n;
    return {sku,group,amount:n/100,share:n*100/total};
  });
}

function setupABC(id){
  const key='lm:abc:2026-12:'+id;
  const find=s=>dialogContent.querySelector(s);
  const note=find('.abc [role=status]');
  function draw(rows){
    const box=find('#abcGroups');
    box.replaceChildren();
    find('#abcStatus').textContent=rows.length ? rows.length+' SKUs · base local' : 'Aguardando base';
    ['A · Até 80%','B · De 80% a 95%','C · Acima de 95%'].forEach((title,i)=>{
      const list=rows.filter(x=>x.group===i);
      const section=document.createElement('details');
      const head=document.createElement('summary');
      head.textContent=title;
      const info=document.createElement('small');
      info.textContent=rows.length ? list.length+' SKUs · '+percentage(list.reduce((s,x)=>s+x.share,0)) : '—';
      head.append(info);
      section.append(head);
      if(!list.length) section.append(rows.length?'Nenhum SKU nesta faixa.':'Aguardando vendas por SKU.');
      for(const item of list){
        const line=document.createElement('div');
        for(const value of [item.sku,currency.format(item.amount),percentage(item.share)]){
          const span=document.createElement('span');
          span.textContent=value;
          line.append(span);
        }
        section.append(line);
      }
      box.append(section);
    });
  }
  draw([]);
  try {const saved=localStorage.getItem(key);if(saved)draw(classifyABC(saved));}
  catch {note.textContent='Não foi possível carregar a base local.';}
  find('.abc button').onclick=()=>{
    const raw=find('.abc textarea').value;
    try {draw(classifyABC(raw));}
    catch(e){note.textContent=e.message;return;}
    try {localStorage.setItem(key,raw);note.textContent='Curva salva neste navegador.';}
    catch {note.textContent='Curva calculada apenas para esta sessão.';}
  };
}

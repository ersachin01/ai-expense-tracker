/* ═══════════════════════════════════════
   SpendSense — app.js
   Full logic: localStorage, charts, AI
   ═══════════════════════════════════════ */

// ── CONFIG ──────────────────────────────
const GEMINI_API_KEY = 'demo-key'; // Replace with your key
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

// ── CATEGORY CONFIG ──────────────────────
const CATS = {
  Food:          { icon: '🍜', color: '#22c55e' },
  Transport:     { icon: '🚌', color: '#4f7cff' },
  Shopping:      { icon: '🛍️', color: '#a855f7' },
  Entertainment: { icon: '🎮', color: '#f59e0b' },
  Health:        { icon: '💊', color: '#ec4899' },
  Education:     { icon: '📚', color: '#06b6d4' },
  Other:         { icon: '📦', color: '#64748b' },
};

// ── STATE ────────────────────────────────
let expenses = JSON.parse(localStorage.getItem('spendsense_expenses') || '[]');
let barChartInst, donutChartInst, analyticsBarInst, lineChartInst;

// ── HELPERS ─────────────────────────────
const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
const saveData = () => localStorage.setItem('spendsense_expenses', JSON.stringify(expenses));

function getCatClass(cat) {
  const map = {
    Food: 'cat-food', Transport: 'cat-transport', Shopping: 'cat-shopping',
    Entertainment: 'cat-entertainment', Health: 'cat-health',
    Education: 'cat-education', Other: 'cat-other'
  };
  return map[cat] || 'cat-other';
}

function categoryTotals() {
  const totals = {};
  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + Number(e.amount);
  });
  return totals;
}

function getTotal() {
  return expenses.reduce((s, e) => s + Number(e.amount), 0);
}

function getTopCategory() {
  const t = categoryTotals();
  if (!Object.keys(t).length) return null;
  const top = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
  return { name: top[0], amount: top[1] };
}

function getDailyAvg() {
  if (!expenses.length) return 0;
  const now = new Date();
  const day = now.getDate() || 1;
  return Math.round(getTotal() / day);
}

function getAIScore() {
  const total = getTotal();
  if (total === 0) return '—';
  if (total < 3000) return '🟢 Great';
  if (total < 8000) return '🟡 OK';
  return '🔴 High';
}

// ── NAVIGATION ───────────────────────────
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');

navItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const target = item.dataset.section;
    navItems.forEach(n => n.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    item.classList.add('active');
    document.getElementById(`section-${target}`).classList.add('active');

    const titles = {
      dashboard: ['Dashboard', 'Your financial overview'],
      expenses: ['All Expenses', 'Manage your transactions'],
      analytics: ['Analytics', 'Deep spending insights'],
      'ai-insight': ['AI Insights', 'Smart financial advice'],
    };
    document.getElementById('pageTitle').textContent = titles[target][0];
    document.getElementById('pageSub').textContent = titles[target][1];

    if (target === 'analytics') renderAnalytics();
    if (target === 'ai-insight') renderInsightCards();
  });
});

// Mobile sidebar
document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ── MODAL ────────────────────────────────
const overlay = document.getElementById('modalOverlay');
document.getElementById('openModal').addEventListener('click', () => {
  overlay.classList.add('active');
  document.getElementById('expDate').value = new Date().toISOString().split('T')[0];
});
document.getElementById('closeModal').addEventListener('click', () => {
  overlay.classList.remove('active');
});
overlay.addEventListener('click', e => {
  if (e.target === overlay) overlay.classList.remove('active');
});

// ── ADD EXPENSE ──────────────────────────
document.getElementById('saveExpense').addEventListener('click', () => {
  const desc   = document.getElementById('expDesc').value.trim();
  const amount = parseFloat(document.getElementById('expAmount').value);
  const cat    = document.getElementById('expCategory').value;
  const date   = document.getElementById('expDate').value;
  const note   = document.getElementById('expNote').value.trim();

  if (!desc || !amount || amount <= 0 || !date) {
    alert('Please fill all required fields!');
    return;
  }

  const expense = {
    id: Date.now(),
    description: desc,
    amount,
    category: cat,
    date,
    note,
  };

  expenses.unshift(expense);
  saveData();
  overlay.classList.remove('active');

  // Reset form
  ['expDesc','expAmount','expNote'].forEach(id => document.getElementById(id).value = '');

  refreshAll();
});

// ── RENDER STATS ─────────────────────────
function renderStats() {
  const total = getTotal();
  const top   = getTopCategory();
  const avg   = getDailyAvg();

  document.getElementById('totalSpent').textContent = fmt(total);
  document.getElementById('totalCount').textContent = `${expenses.length} transaction${expenses.length !== 1 ? 's' : ''}`;
  document.getElementById('topCategory').textContent = top ? CATS[top.name]?.icon + ' ' + top.name : '—';
  document.getElementById('topCategoryAmt').textContent = top ? fmt(top.amount) + ' spent' : '₹0 spent';
  document.getElementById('dailyAvg').textContent = fmt(avg);
  document.getElementById('aiScore').textContent = getAIScore();
}

// ── RENDER TRANSACTION ITEM ───────────────
function txHTML(e) {
  const cat = CATS[e.category] || CATS.Other;
  return `
    <div class="tx-item" data-id="${e.id}">
      <div class="tx-left">
        <div class="tx-icon ${getCatClass(e.category)}">${cat.icon}</div>
        <div>
          <div class="tx-desc">${e.description}</div>
          <div class="tx-meta">${e.date}${e.note ? ' · ' + e.note : ''}</div>
        </div>
      </div>
      <div class="tx-right">
        <span class="tx-amount">${fmt(e.amount)}</span>
        <span class="tx-cat">${e.category}</span>
        <button class="tx-del" onclick="deleteExpense(${e.id})">✕</button>
      </div>
    </div>
  `;
}

function renderRecent() {
  const list = document.getElementById('recentList');
  const recent = expenses.slice(0, 6);
  document.getElementById('recentCount').textContent = `${expenses.length} entries`;
  list.innerHTML = recent.length
    ? recent.map(txHTML).join('')
    : '<div class="empty-state">No expenses yet. Add your first one! 💸</div>';
}

function renderFull() {
  const cat = document.getElementById('filterCategory').value;
  const filtered = cat === 'all' ? expenses : expenses.filter(e => e.category === cat);
  const list = document.getElementById('fullList');
  list.innerHTML = filtered.length
    ? filtered.map(txHTML).join('')
    : '<div class="empty-state">No expenses in this category.</div>';
}

window.deleteExpense = function(id) {
  if (!confirm('Delete this expense?')) return;
  expenses = expenses.filter(e => e.id !== id);
  saveData();
  refreshAll();
};

document.getElementById('filterCategory').addEventListener('change', renderFull);
document.getElementById('clearAll').addEventListener('click', () => {
  if (!expenses.length) return;
  if (confirm('Clear ALL expenses? This cannot be undone.')) {
    expenses = [];
    saveData();
    refreshAll();
  }
});

// ── CHART CONFIG ─────────────────────────
const chartDefaults = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: { legend: { labels: { color: '#64748b', font: { family: 'DM Sans' } } } },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: '#1e293b50' } },
    y: { ticks: { color: '#64748b' }, grid: { color: '#1e293b50' } },
  }
};

function buildBar(canvasId, labels, data, colors, label) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return null;
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{ label, data, backgroundColor: colors, borderRadius: 8, borderSkipped: false }]
    },
    options: {
      ...chartDefaults,
      plugins: { legend: { display: false } }
    }
  });
}

function buildDonut(canvasId, labels, data, colors) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return null;
  return new Chart(ctx, {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 8 }] },
    options: {
      responsive: true, maintainAspectRatio: true,
      cutout: '65%',
      plugins: { legend: { position: 'bottom', labels: { color: '#64748b', padding: 14, font: { family: 'DM Sans', size: 12 } } } }
    }
  });
}

function buildLine(canvasId, labels, data) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return null;
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Spending',
        data,
        borderColor: '#00ff88',
        backgroundColor: '#00ff8812',
        pointBackgroundColor: '#00ff88',
        pointRadius: 5,
        fill: true,
        tension: 0.4,
      }]
    },
    options: {
      ...chartDefaults,
      plugins: { legend: { display: false } }
    }
  });
}

// ── RENDER CHARTS ────────────────────────
function renderCharts() {
  const totals = categoryTotals();
  const cats   = Object.keys(totals);
  const amounts = cats.map(c => totals[c]);
  const colors  = cats.map(c => CATS[c]?.color || '#64748b');

  // Last 7 days bar
  const last7 = getLast7Days();
  if (barChartInst) barChartInst.destroy();
  barChartInst = buildBar('barChart', last7.labels, last7.data, '#00ff8866', 'Spent');

  // Donut
  if (donutChartInst) donutChartInst.destroy();
  if (cats.length) {
    donutChartInst = buildDonut('donutChart', cats, amounts, colors);
  }
}

function getLast7Days() {
  const labels = [], data = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const str = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const sum = expenses.filter(e => e.date === str).reduce((s, e) => s + Number(e.amount), 0);
    labels.push(label);
    data.push(sum);
  }
  return { labels, data };
}

// ── ANALYTICS ────────────────────────────
function renderAnalytics() {
  const totals  = categoryTotals();
  const total   = getTotal();
  const cats    = Object.keys(totals);
  const amounts = cats.map(c => totals[c]);
  const colors  = cats.map(c => CATS[c]?.color || '#64748b');

  if (analyticsBarInst) analyticsBarInst.destroy();
  analyticsBarInst = buildBar('analyticsBar', cats, amounts, colors, 'Amount');

  // Timeline — group by date
  const byDate = {};
  expenses.forEach(e => { byDate[e.date] = (byDate[e.date] || 0) + Number(e.amount); });
  const sortedDates = Object.keys(byDate).sort();
  const dateLabels  = sortedDates.map(d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }));

  if (lineChartInst) lineChartInst.destroy();
  lineChartInst = buildLine('lineChart', dateLabels, sortedDates.map(d => byDate[d]));

  // Table
  const tbody = document.getElementById('summaryBody');
  tbody.innerHTML = cats.length ? cats.sort((a, b) => totals[b] - totals[a]).map(c => {
    const pct = total > 0 ? ((totals[c] / total) * 100).toFixed(1) : 0;
    const count = expenses.filter(e => e.category === c).length;
    return `<tr>
      <td>${CATS[c]?.icon || ''} ${c}</td>
      <td>${count}</td>
      <td style="font-weight:600;color:#00ff88">${fmt(totals[c])}</td>
      <td>${pct}%</td>
    </tr>`;
  }).join('') : '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:24px">No data yet</td></tr>';
}

// ── AI INSIGHT CARDS ─────────────────────
function renderInsightCards() {
  const total = getTotal();
  const top   = getTopCategory();
  const avg   = getDailyAvg();
  const count = expenses.length;

  const grid = document.getElementById('insightGrid');
  grid.innerHTML = `
    <div class="insight-card">
      <div class="insight-label">Total Spent</div>
      <div class="insight-value">${fmt(total)}</div>
      <div class="insight-desc">${count} transactions this month</div>
    </div>
    <div class="insight-card">
      <div class="insight-label">Biggest Category</div>
      <div class="insight-value">${top ? CATS[top.name]?.icon + ' ' + top.name : '—'}</div>
      <div class="insight-desc">${top ? fmt(top.amount) + ' spent' : 'No data yet'}</div>
    </div>
    <div class="insight-card">
      <div class="insight-label">Daily Average</div>
      <div class="insight-value">${fmt(avg)}</div>
      <div class="insight-desc">Based on current month</div>
    </div>
  `;
}

// ── AI ANALYSIS ──────────────────────────
document.getElementById('aiAnalyze').addEventListener('click', async () => {
  const userQ = document.getElementById('aiPrompt').value.trim();
  const responseBox = document.getElementById('aiResponse');

  if (!expenses.length) {
    responseBox.innerHTML = '<div class="ai-response-text">Add some expenses first, then I can analyze them! 💡</div>';
    return;
  }

  const totals = categoryTotals();
  const total  = getTotal();
  const top    = getTopCategory();

  const summary = `
Expense Summary:
- Total spent: ₹${total}
- Transactions: ${expenses.length}
- Category breakdown: ${Object.entries(totals).map(([k, v]) => `${k}: ₹${v}`).join(', ')}
- Top category: ${top ? top.name + ' (₹' + top.amount + ')' : 'None'}
- Recent 5: ${expenses.slice(0, 5).map(e => `${e.description} ₹${e.amount}`).join(', ')}
`;

  const prompt = userQ
    ? `${summary}\nUser question: ${userQ}\n\nGive a short, helpful financial answer in 3-5 bullet points.`
    : `${summary}\nAnalyze this spending data and give 4-5 short actionable insights and saving tips. Be direct and specific.`;

  responseBox.innerHTML = `
    <div class="ai-loading">
      <div class="dot-spin"><span></span><span></span><span></span></div>
      Analyzing your expenses...
    </div>`;

  try {
    const res = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
    responseBox.innerHTML = `<div class="ai-response-text">${text}</div>`;
  } catch (err) {
    // Fallback mock response if API key not set
    const mock = generateMockInsight(totals, total, top);
    responseBox.innerHTML = `<div class="ai-response-text">${mock}\n\n<small style="color:#64748b">⚠️ Add your Gemini API key in app.js for live AI responses.</small></div>`;
  }
});

function generateMockInsight(totals, total, top) {
  const lines = [];
  if (top) lines.push(`• Your highest spending is on **${top.name}** (₹${top.amount}). Consider setting a budget cap.`);
  if (totals['Food']) {
    const pct = ((totals['Food'] / total) * 100).toFixed(0);
    lines.push(`• Food takes ${pct}% of your total budget. Cooking at home can save 40-60%.`);
  }
  if (totals['Entertainment']) lines.push(`• Entertainment spending detected. Try the 24-hour rule before buying.`);
  lines.push(`• Total this month: ₹${total}. At this rate, monthly spend = ₹${Math.round(total * 30 / new Date().getDate())}.`);
  lines.push(`• Tip: Track daily. Even ₹50-100 small purchases add up to thousands monthly.`);
  return lines.join('\n');
}

// ── SET MONTH BADGE ──────────────────────
function setMonthBadge() {
  const now = new Date();
  document.getElementById('currentMonth').textContent =
    now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

// ── REFRESH ALL ──────────────────────────
function refreshAll() {
  renderStats();
  renderRecent();
  renderFull();
  renderCharts();
}

// ── INIT ─────────────────────────────────
setMonthBadge();
refreshAll();

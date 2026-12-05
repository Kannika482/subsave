<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SubSave — Subscription Manager</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
</head>
<body>
<div class="shell">
  <header class="topbar"><div><div class="brand"><span class="brand-mark">S</span><h1>SubSave</h1></div><p class="muted">Know what renews before it charges you.</p></div><div class="top-actions"><button id="themeBtn" class="btn ghost">◐ Theme</button><button id="exportBtn" class="btn ghost">↓ Export CSV</button></div></header>
  <section class="hero"><div><span class="eyebrow">YOUR SUBSCRIPTION SNAPSHOT</span><div class="hero-number" id="monthlyTotal">₹0</div><div class="hero-caption">estimated monthly recurring spend</div></div><div class="hero-side"><div class="hero-pill"><span class="pulse"></span><span id="renewalTotal">₹0 due in 30 days</span></div><div class="timeline" id="timeline"><span class="timeline-line"></span></div><div class="timeline-labels"><span>Today</span><span>15 days</span><span>30 days</span></div></div></section>
  <section class="stats"><article class="stat"><span class="stat-label">Annual spend</span><strong id="yearlyTotal">₹0</strong><small>projected across active plans</small></article><article class="stat"><span class="stat-label">Active subscriptions</span><strong id="activeCount">0</strong><small>currently running</small></article><article class="stat"><span class="stat-label">Potential annual savings</span><strong id="savingsTotal">₹0</strong><small>from cancelled plans</small></article></section>
  <main class="layout">
    <section class="left-col">
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">SUBSCRIPTION MANAGER</span><h2 id="formTitle">Add a subscription</h2></div><span class="panel-icon">＋</span></div>
        <form id="subscriptionForm">
          <input type="hidden" id="subscriptionId">
          <label class="field full">Subscription name<input id="name" required maxlength="120" placeholder="e.g. Netflix, Spotify, gym"></label>
          <label class="field">Cost (₹)<input id="cost" type="number" min="1" step="0.01" required placeholder="499"></label>
          <label class="field">Billing cycle<select id="cycle"><option value="monthly">Monthly</option><option value="yearly">Yearly</option><option value="weekly">Weekly</option></select></label>
          <label class="field">Next renewal<input id="renewalDate" type="date" required></label>
          <label class="field">Category<select id="category"><option>Entertainment</option><option>Music</option><option>Education</option><option>Productivity</option><option>Fitness</option><option>Cloud Storage</option><option>Other</option></select></label>
          <div class="form-actions full"><button class="btn primary" type="submit" id="submitBtn">Add subscription</button><button class="btn ghost" type="button" id="cancelEdit" hidden>Cancel edit</button></div>
        </form>
      </article>
      <article class="panel chart-panel"><div class="panel-head"><div><span class="eyebrow">SPENDING BREAKDOWN</span><h2>Spend by category</h2></div></div><div class="chart-wrap"><canvas id="spendChart"></canvas><p id="chartEmpty" class="empty" hidden>No active subscriptions to analyse yet.</p></div></article>
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">SMART INSIGHTS</span><h2>Reality check</h2></div></div><div id="realityCheck" class="insight">Add subscriptions to see what they really cost.</div></article>
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">DUPLICATE SPEND</span><h2>Overlap detector</h2></div></div><div id="overlaps" class="insight">No overlaps to show yet.</div></article>
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">MAKE A DECISION</span><h2>What-if simulator</h2></div></div><div id="simulator" class="insight">Add subscriptions to simulate cancellations.</div></article>
    </section>
    <section class="right-col">
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">DON'T GET CAUGHT OFF GUARD</span><h2>Renewing in 7 days</h2></div><span class="count-badge" id="dueCount">0</span></div><div id="upcomingList" class="subscription-list"><p class="empty">Nothing due soon.</p></div></article>
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">ALL YOUR PLANS</span><h2>Subscriptions</h2></div><span class="count-badge" id="allCount">0</span></div><div class="filters"><input id="search" type="search" placeholder="Search subscriptions…"><select id="sort"><option value="date">Renewal date</option><option value="cost">Highest cost</option><option value="name">Name A–Z</option></select><select id="status"><option value="all">All status</option><option value="active">Active</option><option value="cancelled">Cancelled</option></select></div><div id="subscriptionList" class="subscription-list"><p class="empty">Loading subscriptions…</p></div></article>
    </section>
  </main>
  <footer>SubSave · Subscription spending, made visible.</footer>
</div>
<div id="toast" role="status" aria-live="polite"></div>
<script src="assets/app.js"></script>
</body></html>

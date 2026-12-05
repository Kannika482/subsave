const API = 'api/subscriptions.php';
const $ = id => document.getElementById(id);
let subscriptions = [], spendChart = null;
const multiplier = { monthly: 1, yearly: 1 / 12, weekly: 52 / 12 };
const money = n => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const monthly = s => Number(s.cost) * multiplier[s.cycle];
const day = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const daysUntil = value => Math.round((new Date(value + 'T00:00:00') - day()) / 86400000);
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2300); }
async function request(url, options = {}) {
  const response = await fetch(url, { headers: {'Content-Type':'application/json'}, ...options });
  let data;
  try { data = await response.json(); } catch { throw new Error('The server returned an invalid response.'); }
  if (!response.ok || !data.success) throw new Error(data.message || 'Something went wrong.');
  return data;
}
async function loadSubscriptions() {
  try { const data = await request(API + '?action=list'); subscriptions = data.subscriptions || []; render(); }
  catch (err) { $('subscriptionList').innerHTML = '<p class="empty">' + safe(err.message) + ' Start Apache and MySQL in XAMPP, then import db.sql.</p>'; toast(err.message); }
}
function tag(date) {
  const d = daysUntil(date);
  if (d < 0) return '<span class="status over">Overdue ' + Math.abs(d) + 'd</span>';
  if (d === 0) return '<span class="status soon">Renews today</span>';
  if (d <= 7) return '<span class="status soon">In ' + d + ' day' + (d === 1 ? '' : 's') + '</span>';
  return '<span class="status">In ' + d + ' days</span>';
}
const groups = {
  'Video streaming':['netflix','prime video','amazon prime','hotstar','disney','zee5','sonyliv','youtube premium'],
  'Music streaming':['spotify','gaana','jiosaavn','apple music','wynk'],
  'Online courses':['coursera','udemy','skillshare','unacademy','linkedin learning'],
  'Cloud storage':['google one','icloud','dropbox']
};
function groupOf(s) { const name = s.name.toLowerCase(); return Object.entries(groups).find(([,keys]) => keys.some(k => name.includes(k)))?.[0] || null; }
function score(s) {
  const uses = Number(s.uses_this_cycle || 0), perUse = Number(s.cost) / Math.max(uses, 1);
  let n = !uses ? 10 : perUse < 100 ? 90 : perUse < 300 ? 65 : 35;
  if (subscriptions.some(x => Number(x.active) === 1 && x.id !== s.id && groupOf(x) && groupOf(x) === groupOf(s))) n -= 15;
  return Math.max(0, n);
}
function usageText(s) {
  const uses = Number(s.uses_this_cycle || 0);
  if (!uses) return '<div class="sub-detail bad">Not used this cycle — consider whether to keep it</div>';
  const per = Number(s.cost) / uses, cls = per < 100 ? 'good' : per < 300 ? 'warn' : 'bad';
  return '<div class="sub-detail ' + cls + '">Used ' + uses + ' time(s) this cycle · ' + money(per) + ' per use</div>';
}
function row(s) {
  const active = Number(s.active) === 1;
  return '<div class="sub-row ' + (active ? '' : 'cancelled') + '" data-id="' + s.id + '">' +
    '<div><div class="sub-name">' + safe(s.name) + '</div><div class="sub-meta">' + safe(s.category) + ' · ' + safe(s.cycle) + ' · ' + safe(s.renewal_date) + '</div>' +
    (active ? usageText(s) + '<div class="sub-detail">Keep score: <b>' + score(s) + '/100</b></div>' : '<span class="status">Cancelled</span>') + '</div>' +
    '<div><div class="sub-cost">' + money(s.cost) + '</div>' + (active ? tag(s.renewal_date) : '') + '</div>' +
    '<div class="sub-actions">' + (active ? '<button class="mini" data-action="use">+ Use</button><button class="mini" data-action="paid">Paid</button><button class="mini" data-action="edit">Edit</button><button class="mini" data-action="toggle">Cancel</button>' : '<button class="mini" data-action="toggle">Restore</button>') +
    '<button class="mini" data-action="delete" title="Delete permanently">✕</button></div></div>';
}
function render() {
  const active = subscriptions.filter(s => Number(s.active) === 1);
  const cancelled = subscriptions.filter(s => Number(s.active) !== 1);
  const total = active.reduce((sum,s) => sum + monthly(s), 0);
  $('monthlyTotal').textContent = money(total);
  $('yearlyTotal').textContent = money(total * 12);
  $('activeCount').textContent = active.length;
  $('savingsTotal').textContent = money(cancelled.reduce((sum,s) => sum + monthly(s) * 12, 0));
  const due = active.filter(s => daysUntil(s.renewal_date) >= 0 && daysUntil(s.renewal_date) <= 30);
  $('renewalTotal').textContent = money(due.reduce((sum,s) => sum + Number(s.cost), 0)) + ' due in 30 days';
  $('timeline').innerHTML = '<span class="timeline-line"></span>' + due.map(s => '<span class="dot ' + (daysUntil(s.renewal_date) <= 7 ? 'soon' : '') + '" style="left:' + Math.min(100, daysUntil(s.renewal_date) / 30 * 100) + '%" title="' + safe(s.name) + ' · ' + money(s.cost) + '"></span>').join('');
  const soon = active.filter(s => daysUntil(s.renewal_date) <= 7).sort((a,b) => a.renewal_date.localeCompare(b.renewal_date));
  $('dueCount').textContent = soon.length;
  $('upcomingList').innerHTML = soon.length ? soon.map(row).join('') : '<p class="empty">Nothing due in the next 7 days.</p>';
  const q = $('search').value.toLowerCase(), status = $('status').value, sort = $('sort').value;
  let list = subscriptions.filter(s => s.name.toLowerCase().includes(q));
  if (status === 'active') list = list.filter(s => Number(s.active) === 1);
  if (status === 'cancelled') list = list.filter(s => Number(s.active) !== 1);
  list.sort((a,b) => sort === 'cost' ? Number(b.cost)-Number(a.cost) : sort === 'name' ? a.name.localeCompare(b.name) : a.renewal_date.localeCompare(b.renewal_date));
  $('allCount').textContent = list.length;
  $('subscriptionList').innerHTML = list.length ? list.map(row).join('') : '<p class="empty">No subscriptions found. Add your first subscription above.</p>';
  renderInsights(active, total);
  renderChart(active);
}
function renderInsights(active, total) {
  if (!active.length) { $('realityCheck').textContent = 'Add subscriptions to see what they really cost.'; $('overlaps').textContent = 'No overlaps to show yet.'; $('simulator').textContent = 'Add subscriptions to simulate cancellations.'; return; }
  const unused = active.filter(s => Number(s.uses_this_cycle || 0) === 0);
  const idle = unused.reduce((sum,s) => sum + monthly(s) * 12, 0);
  $('realityCheck').innerHTML = '<p>Your subscriptions cost around <strong>' + money(total * 12 / 365) + '</strong> every day.</p><p>That is <strong>' + money(total * 12) + '</strong> over a year.</p>' +
    (unused.length ? '<p><b class="bad">' + unused.length + ' subscription(s)</b> have no recorded use this cycle. That could free up <strong>' + money(idle) + '</strong> annually.</p>' : '<b class="good">Every active subscription has been used this cycle. Nice!</b>');
  const found = {};
  active.forEach(s => { const g = groupOf(s); if (g) (found[g] ||= []).push(s); });
  const overlaps = Object.entries(found).filter(([,items]) => items.length > 1);
  $('overlaps').innerHTML = overlaps.length ? overlaps.map(([g,items]) => '<p><b>' + safe(g) + ':</b> ' + items.map(s => safe(s.name)).join(', ') + '</p>').join('') : 'No obvious overlapping services detected. Add services such as streaming, music or cloud plans to compare them.';
  $('simulator').innerHTML = '<p>Select plans to simulate cancelling them. This does not change your subscriptions.</p>' +
    active.map(s => '<label class="sim-row"><input type="checkbox" data-sim-id="' + s.id + '"><span>' + safe(s.name) + '</span><span>' + money(monthly(s)) + '/mo</span></label>').join('') +
    '<p id="simResult">Potential savings: ₹0/month · ₹0/year</p>';
  $('simulator').querySelectorAll('[data-sim-id]').forEach(el => el.addEventListener('change', updateSimulation));
}
function updateSimulation() {
  const ids = [...$('simulator').querySelectorAll('[data-sim-id]:checked')].map(el => Number(el.dataset.simId));
  const saving = subscriptions.filter(s => ids.includes(Number(s.id))).reduce((sum,s) => sum + monthly(s), 0);
  $('simResult').textContent = 'Potential savings: ' + money(saving) + '/month · ' + money(saving * 12) + '/year';
}
function renderChart(active) {
  if (typeof Chart === 'undefined') { $('chartEmpty').hidden = false; $('chartEmpty').textContent = 'Chart.js could not be loaded.'; return; }
  const totals = {};
  active.forEach(s => totals[s.category] = (totals[s.category] || 0) + monthly(s));
  const labels = Object.keys(totals), values = Object.values(totals);
  $('chartEmpty').hidden = labels.length > 0;
  if (spendChart) spendChart.destroy();
  if (labels.length) spendChart = new Chart($('spendChart'), {type:'doughnut', data:{labels, datasets:[{data:values, borderWidth:2}]}, options:{responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom'}}}});
}
function resetForm() {
  $('subscriptionForm').reset(); $('subscriptionId').value = ''; $('formTitle').textContent = 'Add a subscription';
  $('submitBtn').textContent = 'Add subscription'; $('cancelEdit').hidden = true;
}
$('subscriptionForm').addEventListener('submit', async e => {
  e.preventDefault();
  const id = $('subscriptionId').value;
  const payload = {name:$('name').value.trim(), cost:Number($('cost').value), cycle:$('cycle').value, renewal_date:$('renewalDate').value, category:$('category').value};
  try {
    await request(API + '?action=' + (id ? 'update' : 'create'), {method:id ? 'PUT' : 'POST', body:JSON.stringify(id ? {...payload,id:Number(id)} : payload)});
    toast(id ? 'Subscription updated.' : 'Subscription added.'); resetForm(); await loadSubscriptions();
  } catch (err) { toast(err.message); }
});
$('cancelEdit').addEventListener('click', resetForm);
$('search').addEventListener('input', render);
$('sort').addEventListener('change', render);
$('status').addEventListener('change', render);
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-action]'); if (!btn) return;
  const item = btn.closest('[data-id]'); if (!item) return;
  const id = Number(item.dataset.id), action = btn.dataset.action, s = subscriptions.find(x => Number(x.id) === id);
  if (!s) return;
  try {
    if (action === 'edit') {
      $('subscriptionId').value = s.id; $('name').value = s.name; $('cost').value = s.cost; $('cycle').value = s.cycle;
      $('renewalDate').value = s.renewal_date; $('category').value = s.category; $('formTitle').textContent = 'Edit subscription';
      $('submitBtn').textContent = 'Save changes'; $('cancelEdit').hidden = false; window.scrollTo({top:0,behavior:'smooth'}); return;
    }
    if (action === 'delete' && !confirm('Permanently delete ' + s.name + '?')) return;
    const methods = {use:['POST','use',{id}], paid:['POST','paid',{id}], toggle:['POST','toggle',{id}], delete:['DELETE','delete',null]};
    const [method, endpoint, body] = methods[action];
    await request(API + '?action=' + endpoint + (action === 'delete' ? '&id=' + id : ''), {method, ...(body ? {body:JSON.stringify(body)} : {})});
    toast(action === 'use' ? 'Usage recorded.' : action === 'paid' ? 'Renewal date advanced.' : action === 'toggle' ? 'Subscription status changed.' : 'Subscription deleted.');
    await loadSubscriptions();
  } catch (err) { toast(err.message); }
});
$('exportBtn').addEventListener('click', () => {
  const rows = [['Name','Cost','Cycle','Renewal date','Category','Status','Uses this cycle'], ...subscriptions.map(s => [s.name,s.cost,s.cycle,s.renewal_date,s.category,Number(s.active) === 1 ? 'Active' : 'Cancelled',s.uses_this_cycle])];
  const csv = rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g,'""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'}));
  const a = document.createElement('a'); a.href = url; a.download = 'subsave-subscriptions.csv'; a.click(); URL.revokeObjectURL(url); toast('CSV exported.');
});
$('themeBtn').addEventListener('click', () => { document.documentElement.classList.toggle('dark'); renderChart(subscriptions.filter(s => Number(s.active) === 1)); });
resetForm(); loadSubscriptions();

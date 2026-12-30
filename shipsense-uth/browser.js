// GitHub Pages adapter. The Streamlit app and this demo use the same view.
import renderConsole from './console.js';

const prefix = 'shipsense.uth.v1.';
const root = document.getElementById('shipsense');
const memory = new Map();
let disk = null;
try {
  const check = prefix + 'storage-test';
  localStorage.setItem(check, '1');
  localStorage.removeItem(check);
  disk = localStorage;
} catch {
  // Browsers can disable storage. Keep a fully usable in-memory session.
}

function exportDay(orders, fields) {
  const columns = [...fields, 'status', 'note', 'saved_utc'];
  const lines = [columns.join(',')];
  for (const row of orders) {
    lines.push(columns.map(key => {
      let cell = String(row[key] ?? '');
      if (key === 'note' && /^[\s\u0000-\u001f]*[=+@-]/u.test(cell)) cell = "'" + cell;
      return /[",\r\n]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
    }).join(','));
  }
  const bytes = new TextEncoder().encode('\uFEFF' + lines.join('\r\n') + '\r\n');
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

function mount({shared, fields, days, initial}) {
  let date = initial;
  const { statuses, budgets, calendar } = shared;
  const count = b => Math.floor(calendar[date] * b / 100);
  const batch = () => days[date].map(values =>
    Object.fromEntries(fields.map((name, i) => [name, values[i]])));

  function journal(id) {
    const records = disk ? JSON.parse(disk.getItem(prefix + id) || '[]') : memory.get(id) || [];
    if (!Array.isArray(records) || !records.every(e => e && statuses.includes(e.status)
        && typeof e.note === 'string' && typeof e.saved_utc === 'string' && Number.isSafeInteger(e.id))) {
      throw new Error('Hãy kiểm tra dữ liệu đã lưu trong trình duyệt.');
    }
    return records;
  }

  function save(event) {
    const { order_id: id, status, budget } = event;
    if (!budgets.includes(budget) || !batch().slice(0, count(budget)).some(r => r.order_id === id)
        || !statuses.includes(status) || typeof event.note !== 'string') {
      throw new Error('Đơn hoặc trạng thái không hợp lệ.');
    }
    const note = event.note.trim();
    if (note.length > 500) throw new Error('Ghi chú tối đa 500 ký tự.');
    if (status === statuses[2] && !note) throw new Error('Hãy nhập lý do chuyển trưởng ca.');
    const events = journal(id);
    if ((events[0]?.id ?? 0) !== event.id) {
      throw new Error('Đơn vừa thay đổi trên tab khác. Tải lại danh sách trước khi lưu.');
    }
    events.unshift({id: event.id + 1, status, note, saved_utc: new Date().toISOString()});
    if (disk) {
      try { disk.setItem(prefix + id, JSON.stringify(events)); }
      catch { throw new Error('Không thể lưu. Hãy kiểm tra dung lượng hoặc quyền lưu của trình duyệt.'); }
    } else memory.set(id, events);
  }

  async function dispatch(key, event) {
    let message = '', problem = '';
    try {
      if (event.action === 'save') {
        if (navigator.locks) await navigator.locks.request(prefix + event.order_id, () => save(event));
        else save(event);
        message = disk ? 'Đã lưu kết quả trong trình duyệt.' : 'Đã lưu tạm trong thẻ này.';
      } else if (event.action === 'date' && Object.hasOwn(days, event.date)) {
        date = event.date;
      } else if (event.action === 'refresh') message = 'Đã tải lại trạng thái.';
    } catch (e) { problem = e.message; }
    redraw(message, problem);
  }

  function redraw(message, problem) {
    const history = Object.create(null);
    const orders = batch().map(row => {
      try { history[row.order_id] = journal(row.order_id); }
      catch {
        problem = 'Không thể đọc một số ghi chú đã lưu trên trình duyệt.';
        history[row.order_id] = [];
      }
      const latest = history[row.order_id][0];
      return { ...row, status: latest?.status ?? statuses[0], note: latest?.note ?? '',
        saved_utc: latest?.saved_utc ?? '', id: latest?.id ?? 0 };
    });
    const exports = {};
    for (const budget of budgets) {
      Object.defineProperty(exports, budget, {get: () => exportDay(orders.slice(0, count(budget)), fields)});
    }
    const data = { ...shared, date, orders, history, exports, message, problem,
      web: true, persistent: Boolean(disk) };
    renderConsole({data, parentElement: root.parentElement, setTriggerValue: dispatch});
  }
  redraw('', disk ? '' : 'Trình duyệt đang chặn lưu trữ. Nhật ký chỉ giữ đến khi bạn tải lại trang.');
}

async function start() {
  const response = await fetch('./orders.json');
  if (!response.ok) throw new Error('HTTP ' + response.status);
  mount(await response.json());
}
start().catch(err => {
  console.error(err);
  document.getElementById('loading').textContent = 'Chưa tải được dữ liệu. Vui lòng kiểm tra kết nối và tải lại.';
});

/* ShipSense • Live queue and local analysis. No remote scripts, fonts or maps. */
const shapes = {
  orders: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
  grid: 'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
  trend: 'M3 3v18h18M7 16v-4m5 4V6m5 10V9',
  flag: 'M5 22V4c5-5 9 4 15-1v12c-5 5-10-4-15 1',
  search: 'M16.8 16.8 22 22M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0',
  target: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
  arrow: 'M4 12h16m-5-5 5 5-5 5',
  down: 'm6 9 6 6 6-6',
  back: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  plus: 'M5 12h14M12 5v14',
  check: 'm4 13 5 5L20 6',
  done: 'M22 12a10 10 0 1 1-6-9M8 11l4 4 9-10',
  clock: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 2',
  refresh: 'M3 11a9 9 0 0 1 15-6l3 3m0-5v5h-5M21 13a9 9 0 0 1-15 6l-3-3m0 5v-5h5',
  calendar:
    'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4m-8 7h.3m4 0h.3m4 0h.3M8 17h.3m4 0h.3',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  save: 'M5 3h12l4 4v12q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M8 3v6h8V3M8 21v-7h8v7',
  pin: 'M19.5 10Q19.5 15 12 22 4.5 15 4.5 10a7.5 7.5 0 0 1 15 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  close: 'M6 6l12 12M6 18 18 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sort: 'M12 3v17M7 15l5 5 5-5',
  filter: 'M3 5h18M6 12h12m-9 7h6',
  info: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11v6m0-10h.1',
  history: 'M3 12a9 9 0 1 1 2 6M3 6v6h6m3-5v5l3 2',
  book: 'M12 6c-4-3-7-2-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3 0-6-1-10 2v15',
  database: 'M3 6a9 3.5 0 1 1 18 0a9 3.5 0 1 1-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  location: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  alert: 'M10 4q2-3 4 0l8 14q1 3-2 3H4q-3 0-2-3zM12 9v4m0 3v.1',
  copy: 'M11 8h8q2 0 2 2v9q0 2-2 2h-8q-2 0-2-2v-9q0-2 2-2M5 16q-2 0-2-2V5q0-2 2-2h9q2 0 2 2',
  upRight: 'M6 18 18 6m-9 0h9v9',
};
const svg = (n, size = 18) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  shapes[n] +
  '"/></svg>';
const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  );
const num = (v, n = 0) =>
  Number(v).toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n });
const pc = (x) => num(x * 100, 2) + '%';
const simple = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
const full = (d) => simple(d) + '/' + d.slice(0, 4);
const days = (n) => num(n, n % 1 ? 1 : 0) + ' ngày';
const logo =
  '<svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="s" x2="0.9" y2="1"><stop stop-color="#4E89FF"/><stop offset="1" stop-color="#1F46DA"/></linearGradient></defs><rect width="40" height="40" rx="11" fill="url(#s)"/><path d="m20 6 12 6.5v5.2L20 24l-6.4-3.4 12.1-6.2-5.7-3-11.8 6.2v-5.1z" fill="white"/><path d="M8.2 20.6 20 27l12-6.4v5.9L8.2 26.5z" fill="#7df6eb"/></svg>';
const button = (a, text, icon, cls = '', tip = '', attr = '') =>
  '<button type="button" data-do="' +
  a +
  '" class="' +
  cls +
  '" ' +
  (tip ? 'title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' : '') +
  ' ' +
  attr +
  '>' +
  (icon ? svg(icon) : '') +
  text +
  '</button>';
const label = (s, content) => '<label><span>' + s + '</span>' + content + '</label>';
const dict = (k, v) => '<div><span>' + k + '</span><strong>' + v + '</strong></div>';


function routeMap(o, states) {
  const from = o.origin_state,
    to = o.destination_state,
    a = states[from],
    b = states[to];
  const [x, y] = a.point,
    [u, v] = b.point;
  const scale = Math.min(3.7, 194 / Math.max(54, Math.abs(u - x)), 94 / Math.max(32, Math.abs(v - y)));
  const [dx, dy] = [170 - ((x + u) / 2) * scale, 70 - ((y + v) / 2) * scale];
  const [ax, ay, bx, by] = [x * scale + dx, y * scale + dy, u * scale + dx, v * scale + dy];

  const curve =
    from === to
      ? 'M170 70c-75-60 75-60 0 0'
      : 'M' +
        ax +
        ' ' +
        ay +
        'Q' +
        ((ax + bx) / 2 + Math.abs(by - ay) * 0.38) +
        ' ' +
        ((ay + by) / 2 - Math.abs(bx - ax) * 0.32) +
        ' ' +
        bx +
        ' ' +
        by;
  const pin = (xx, yy, code, pos, col) =>
    '<g transform="translate(' +
    xx +
    ' ' +
    yy +
    ')"><circle r="11" fill="' +
    col +
    '" opacity=".18"/><circle r="6" stroke="#fff" stroke-width="2" fill="' +
    col +
    '"/><rect rx="5" x="' +
    (pos === 1 ? 12 : -43) +
    '" y="-10" width="31" height="20" fill="' +
    col +
    '"/><text fill="#fff" font-size="10.5" font-weight="750" x="' +
    (pos === 1 ? 27.5 : -27.5) +
    '" y="4" text-anchor="middle">' +
    esc(code) +
    '</text></g>';
  return (
    '<svg class="map" role="img" aria-label="Sơ đồ tuyến ' +
    esc(a.name) +
    ' đến ' +
    esc(b.name) +
    '" viewBox="0 0 340 140" preserveAspectRatio="xMidYMid slice"><defs><pattern id="tiles" patternUnits="userSpaceOnUse" width="9" height="9"><circle r=".75" cx="4.5" cy="4.5" fill="#A0BFF4" opacity=".42"/></pattern></defs><g transform="translate(' +
    dx +
    ' ' +
    dy +
    ') scale(' +
    scale +
    ')">' +
    Object.entries(states)
      .map(
        ([id, f]) =>
          '<path d="' +
          f.path +
          '" stroke="white" stroke-width="' +
          1.7 / scale +
          '" fill="' +
          (id === from ? '#bdd1fd' : id === to ? '#9ae6d5' : '#e1eafa') +
          '"/>',
      )
      .join('') +
    '</g><rect width="340" height="140" fill="url(#tiles)"/><path d="' +
    curve +
    '" stroke="white" stroke-width="4.5" fill="none"/><path class="arc" d="' +
    curve +
    '" stroke="#2c66eb" stroke-linecap="round" stroke-width="2.6" stroke-dasharray="4 5" fill="none"/>' +
    pin(ax, ay, from, ax > bx ? 1 : -1, '#2858df') +
    (from !== to ? pin(bx, by, to, ax > bx ? -1 : 1, '#038577') : '') +
    '</svg>'
  );
}

function graph(rows) {
  const peak = Math.max(...rows.map((d) => Math.max(d.risk, d.due)), 1),
    // Round the tick step to an easy-to-read interval for every policy.
    step = peak > 180 ? 25 : peak > 80 ? 10 : peak > 16 ? 5 : 1,
    max = Math.ceil(peak / (4 * step)) * 4 * step;
  const xy = (i, v) => [34 + (i / (rows.length - 1)) * 626, 187 - (v / max) * 163];
  const line = (k) => rows.map((d, i) => xy(i, d[k]).join(',')).join(' ');
  const grid = [0, 1, 2, 3, 4]
    .map((j) => {
      const y = xy(0, (max * j) / 4)[1];
      return (
        '<path d="M34 ' +
        y +
        'H660" stroke="#e3e9f2" stroke-dasharray="4 4"/><text x="24" y="' +
        (y + 4) +
        '" text-anchor="end">' +
        (max * j) / 4 +
        '</text>'
      );
    })
    .join('');
  const dates = Array.from({ length: 7 }, (_, i) => Math.round((i * (rows.length - 1)) / 6))
    .map(
      (i) => '<text x="' + xy(i, 0)[0] + '" y="209" text-anchor="middle">' + simple(rows[i].date) + '</text>',
    )
    .join('');
  return (
    '<svg class="graph" viewBox="0 0 691 220" role="img" aria-label="Đường lũy kế số đơn trễ phát hiện"><defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#628ffc" stop-opacity=".24"/><stop offset="1" stop-color="#628ffc" stop-opacity=".02"/></linearGradient></defs>' +
    grid +
    dates +
    '<polygon points="34,187 ' +
    line('risk') +
    ' 660,187" fill="url(#mist)"/><polyline points="' +
    line('risk') +
    '" stroke="#2c60e8" stroke-width="3" fill="none" stroke-linejoin="round"/><polyline points="' +
    line('due') +
    '" stroke="#04a38a" stroke-width="2.8" fill="none" stroke-linejoin="round"/><line id="cursor" stroke="#8396b5" y1="12" y2="187" visibility="hidden"/></svg>'
  );
}

export default function (component) {
  const { data: d, parentElement, setTriggerValue } = component;
  const root = parentElement.querySelector('#shipsense');
  if (!root || !d) return;
  const $ = (s) => root.querySelector(s);
  const initial = () => ({
    view: 'queue',
    budget: 10,
    br: 10,
    vn: 10,
    mode: 'daily',
    open: false,
    overlay: '',
    day: d.date,
    query: '',
    filter: '',
    active: '',
    page: 0,
    month: d.date.slice(0, 7),
    dirty: false,
    draft: null,
  });
  const s = root._state ?? (root._state = initial());
  const allDates = Object.keys(d.calendar)
    .filter((k) => k !== d.demo)
    .sort();
  const reset = () =>
    Object.assign(s, { query: '', filter: '', active: '', page: 0, open: false, dirty: false, draft: null });
  if (s.day !== d.date) {
    reset();
    s.day = d.date;
    s.month = d.date.slice(0, 7);
  }
  if (d.message) {
    s.dirty = false;
    s.draft = null;
  }
  s.busy = false;
  // The backend ranks once at 20%. Lower quotas are prefixes of that exact order.
  const priority = () => d.orders.slice(0, Math.floor((d.calendar[d.date] * s.budget) / 100));
  const active = () => priority().find((r) => r.order_id === s.active);
  const status = (p) => d.statuses.indexOf(p);
  const rows = () =>
    priority().filter(
      (r) =>
        (!s.filter || r.status === s.filter) &&
        [
          r.order_id,
          r.origin_state,
          r.destination_state,
          d.states[r.origin_state].name,
          d.states[r.destination_state].name,
        ]
          .join(' ')
          .toLowerCase()
          .includes(s.query.trim().toLowerCase()),
    );
  const mobile = () => matchMedia('(max-width: 1119px)').matches;
  const count = () => 8;
  const emit = (action, params = {}) => {
    if (s.busy) return;
    s.busy = true;
    root.classList.add('working');
    setTriggerValue('event', { action, ...params });
  };
  const notify = (text, fail = false) => {
    const t = $('.toast');
    if (!t || !text) return;
    t.innerHTML = svg(fail ? 'alert' : 'done') + esc(text);
    t.className = 'toast show' + (fail ? ' error' : '');
    clearTimeout(s.timer);
    s.timer = setTimeout(() => t.classList.remove('show'), fail ? 7000 : 3000);
  };
  const canLeave = () => !s.dirty || confirm('Bạn có thay đổi chưa lưu. Bỏ thay đổi và tiếp tục?');
  const segment = (opts, val, key, suffix = '') =>
    '<div class="segment">' +
    opts
      .map(([v, l]) =>
        button(
          key + ':' + v,
          l + suffix,
          null,
          v === val ? 'on' : '',
          '',
          'aria-pressed="' + (v === val) + '"',
        ),
      )
      .join('') +
    '</div>';
  const quota = (key = 'budget') =>
    segment(
      d.budgets.map((b) => [b, b]),
      s[key],
      key,
      '%',
    );
  const pickDate = () =>
    button('calendar', full(d.date) + svg('down', 15), 'calendar', 'date-btn', 'Chọn ngày đặt hàng');
  const statusBadge = (p) =>
    '<span class="badge stat' +
    status(p) +
    '">' +
    ['Chưa xử lý', 'Đã kiểm tra', 'Đã chuyển'][status(p)] +
    '</span>';
  function nav() {
    const link = (v, k, l) =>
      button('nav:' + v, l, k, s.view === v ? 'current' : '', '', s.view === v ? 'aria-current="page"' : '');
    return (
      '<aside class="' +
      (s.overlay === 'nav' ? 'visible' : '') +
      '"><div class="brand">' +
      logo +
      '<b>Ship<span>Sense</span></b></div><nav><small>Vận hành</small>' +
      link('queue', 'orders', 'Kiểm tra đơn') +
      link('log', 'history', 'Nhật ký kiểm tra') +
      '<small>Phân tích</small>' +
      link('br', 'trend', 'Olist · Brazil') +
      link('vn', 'location', 'Xe dù · TP.HCM') +
      '</nav><div class="bottom">' +
      button('guide', 'Hướng dẫn', 'book', 'support') +
      '<div class="local">' +
      svg('database', 18) +
      (d.web ? '<div><b>Bản dùng thử</b><small>' +
        (d.persistent ? 'Lưu trên trình duyệt' : 'Chỉ lưu trong thẻ này') + '</small></div>'
        : '<div><b>Dữ liệu cục bộ</b><small>Mô phỏng ngoại tuyến</small></div>') +
      '</div></div></aside>'
    );
  }
  const heading = (title, sub, controls) =>
    '<div class="heading"><div><h1>' +
    title +
    '</h1><p>' +
    sub +
    '</p></div><div class="controls">' +
    controls +
    '</div></div>';
  const metric = (icon, title, value, sub, color) =>
    '<article class="' +
    color +
    '"><i>' +
    svg(icon, 21) +
    '</i><div><span>' +
    title +
    '</span><b>' +
    value +
    '</b><small>' +
    sub +
    '</small></div></article>';
  function queueHeader() {
    const orders = priority(),
      n = orders.length,
      N = d.calendar[d.date],
      done = orders.filter((r) => status(r.status) === 1).length,
      escalated = orders.filter((r) => status(r.status) === 2).length;
    return (
      heading(
        s.view === 'queue' ? 'Kiểm tra đơn hàng' : 'Nhật ký kiểm tra',
        'Olist, Brazil · Mô phỏng cuối ngày',
        pickDate() +
          quota() +
          button('csv', 'Xuất CSV', 'download', 'primary', 'Xuất toàn bộ danh sách ưu tiên dưới dạng CSV'),
      ) +
      (d.date === d.demo
        ? '<div class="callout">' +
          svg('info') +
          'Ngày minh họa thuộc tập huấn luyện. Chỉ dùng để kiểm tra chức năng.</div>'
        : '') +
      '<div class="stats">' +
      metric('orders', 'Đơn trong ngày', num(N), 'Đơn đủ điều kiện', 'blue') +
      metric('target', 'Ưu tiên kiểm tra', num(n), 'Hạn mức ' + s.budget + '%', 'indigo') +
      metric('done', 'Đã kiểm tra', num(done), num(n - done - escalated) + ' đơn chưa xử lý', 'mint') +
      metric('flag', 'Chuyển trưởng ca', num(escalated), 'Chờ xem xét', 'orange') +
      '</div>'
    );
  }
  function toolbar() {
    return (
      '<div class="toolbar"><h2>Danh sách ưu tiên</h2><div class="filters"><div class="search">' +
      svg('search', 16) +
      '<input type="search" id="find" aria-label="Tìm mã đơn hoặc tuyến" placeholder="Mã đơn, tuyến..." value="' +
      esc(s.query) +
      '"></div><div class="select-filter">' +
      svg('filter', 17) +
      '<select aria-label="Lọc trạng thái" id="status-filter"><option value="">Tất cả trạng thái</option>' +
      d.statuses
        .map((p) => '<option ' + (p === s.filter ? 'selected' : '') + '>' + esc(p) + '</option>')
        .join('') +
      '</select>' +
      svg('down', 14) +
      '</div>' +
      button('refresh', '', 'refresh', 'square', 'Tải lại trạng thái từ máy') +
      '</div></div>'
    );
  }
  function table() {
    const rs = rows(),
      size = count(),
      pages = Math.max(1, Math.ceil(rs.length / size));
    s.page = Math.min(pages - 1, s.page);
    const from = s.page * size,
      part = rs.slice(from, from + size);
    if (!part.some((r) => r.order_id === s.active)) s.active = part[0]?.order_id || '';
    const high = d.orders[0]?.risk_score || 1;
    const body = part
      .map(
        (r) =>
          '<tr tabindex="0" role="button" aria-pressed="' +
          (r.order_id === s.active) +
          '" data-do="select:' +
          esc(r.order_id) +
          '"><td>' +
          r.risk_rank +
          '</td><td class="code">' +
          esc(r.order_id.slice(0, 8)) +
          '</td><td><div class="score" title="Điểm trên thang 100. Thanh so với điểm cao nhất trong ngày."><b>' +
          num(r.risk_score * 100, 2) +
          '</b><span><i style="width:' +
          (100 * r.risk_score) / high +
          '%"></i></span></div></td><td><div class="path">' +
          esc(r.origin_state) +
          svg('arrow', 14) +
          esc(r.destination_state) +
          '</div></td><td>' +
          simple(r.due_date) +
          '</td><td class="slack ' +
          (r.slack_days < 0 ? 'warn' : '') +
          '">' +
          days(r.slack_days) +
          '</td><td>' +
          statusBadge(r.status) +
          '</td><td>' +
          svg('next', 14) +
          '</td></tr>',
      )
      .join('');
    const foot =
      '<div class="pagination"><span>' +
      (rs.length
        ? 'Hiển thị ' + (from + 1) + '–' + (from + part.length) + ' trong ' + rs.length + ' đơn'
        : 'Không có đơn phù hợp') +
      '</span><div>' +
      button('page:-1', '', 'back', 'square', 'Trang trước', s.page ? '' : 'disabled') +
      '<b>' +
      (s.page + 1) +
      ' / ' +
      pages +
      '</b>' +
      button('page:1', '', 'next', 'square', 'Trang sau', s.page < pages - 1 ? '' : 'disabled') +
      '</div></div>';
    return (
      '<div class="scroller"><table class="queue"><thead><tr><th>#</th><th>Mã đơn</th><th>Điểm ' +
      svg('sort', 13) +
      '</th><th>Tuyến</th><th>Hẹn giao</th><th class="slack">Dự phòng</th><th>Trạng thái</th><th></th></tr></thead><tbody>' +
      body +
      '</tbody></table></div>' +
      (!body
        ? '<div class="empty">Không có kết quả cho bộ lọc này.' +
          button('clear', 'Xóa bộ lọc', null, 'subtle') +
          '</div>'
        : '') +
      foot
    );
  }
  function log() {
    const entries = priority()
      .flatMap((r) => (d.history[r.order_id] || []).map((e) => ({ ...e, row: r })))
      .sort((a, b) => b.saved_utc.localeCompare(a.saved_utc));
    return (
      '<section class="card log"><div class="toolbar"><h2>Lịch sử của ' +
      priority().length +
      ' đơn ưu tiên</h2>' +
      button('refresh', 'Tải lại', 'refresh') +
      '</div>' +
      (entries.length
        ? entries
            .map(
              (e) =>
                '<button class="entry" data-do="jump:' +
                esc(e.row.order_id) +
                '"><span><b>' +
                esc(e.row.order_id.slice(0, 8)) +
                '</b><small>' +
                esc(e.saved_utc.slice(0, 19).replace('T', ' ')) +
                ' UTC</small></span>' +
                statusBadge(e.status) +
                '<span>' +
                esc(e.note || 'Không có ghi chú') +
                '</span>' +
                svg('next') +
                '</button>',
            )
            .join('')
        : '<div class="empty">' +
          svg('history', 29) +
          '<b>Chưa có lượt cập nhật</b><p>Chọn một đơn và lưu kết quả để ghi vào nhật ký của ngày này.</p>' +
          button('nav:queue', 'Kiểm tra đơn', 'orders', 'primary') +
          '</div>') +
      '</section>'
    );
  }
  function detail() {
    const o = active();
    if (!o) return '<div class="empty">' + svg('orders', 32) + '<p>Chọn một đơn để xem chi tiết.</p></div>';
    const entries = d.history[o.order_id] || [],
      sel = s.draft?.status ?? o.status,
      note = s.draft?.note ?? o.note;
    const title =
      '<div class="sheet-head"><h2>Chi tiết đơn hàng</h2><div><span>Hạng ' +
      o.risk_rank +
      '</span>' +
      button('close', '', 'close', 'square close-sheet', 'Đóng chi tiết') +
      '</div></div>';
    const summary =
      '<div class="id-line"><code>' +
      esc(o.order_id) +
      '</code>' +
      button('copy', '', 'copy', 'bare', 'Sao chép mã đơn') +
      '</div>';
    const route =
      '<div class="route-box" title="Tuyến minh họa giữa hai bang. Không phản ánh vị trí giao hàng thực tế.">' +
      routeMap(o, d.states) +
      '<div class="route-text"><b>' +
      esc(d.states[o.origin_state].name) +
      '</b>' +
      svg('arrow', 17) +
      '<b>' +
      esc(d.states[o.destination_state].name) +
      '</b></div></div>';
    const facts =
      '<div class="facts">' +
      dict('Đặt hàng', simple(o.purchase_at) + ' · ' + o.purchase_at.slice(11, 16)) +
      dict('Hẹn giao', full(o.due_date)) +
      dict('Điểm rủi ro', num(o.risk_score * 100, 2) + ' / 100') +
      dict('Dự phòng', days(o.slack_days)) +
      '</div>';
    const more =
      '<details class="more"><summary>' +
      svg('list', 15) +
      'Thông tin vận chuyển' +
      svg('down', 14) +
      '</summary><div class="facts">' +
      dict('Mặt hàng', o.item_count) +
      dict('Phí vận chuyển', num(o.freight_value, 2) + ' BRL') +
      dict('Đơn cùng tuyến', num(o.route_count)) +
      dict('Trung vị giao', days(o.route_median_days)) +
      '</div>' +
      (!o.route_count ? '<p>Chưa có lịch sử tuyến, dùng trung vị toàn mạng.</p>' : '') +
      '</details>';
    const form =
      '<form id="decision">' +
      label(
        'Kết quả kiểm tra',
        '<div class="select-wrap"><select id="result">' +
          d.statuses
            .map((p) => '<option ' + (p === sel ? 'selected' : '') + '>' + esc(p) + '</option>')
            .join('') +
          '</select>' +
          svg('down', 15) +
          '</div>',
      ) +
      label(
        'Ghi chú',
        '<textarea id="note" maxlength="500" placeholder="' +
          (d.web ? 'Ghi chú mô phỏng, chỉ lưu trên trình duyệt' : 'Nhập ghi chú hoặc lý do chuyển...') + '">' +
          esc(note) +
          '</textarea>',
      ) +
      '<div role="alert" id="error"></div><button class="primary save" type="submit">' +
      svg('save', 16) +
      'Lưu kết quả</button></form>';
    const hist = entries.length
      ? '<details class="more history"><summary>' +
        svg('history', 15) +
        'Lịch sử kiểm tra (' +
        entries.length +
        ')' +
        svg('down', 14) +
        '</summary>' +
        entries
          .map(
            (e) =>
              '<div><b>' +
              esc(e.status) +
              '</b><small>' +
              esc(e.saved_utc.slice(0, 19).replace('T', ' ')) +
              ' UTC</small><p>' +
              esc(e.note) +
              '</p></div>',
          )
          .join('') +
        '</details>'
      : '';
    return title + summary + route + facts + more + form + hist;
  }
  let trend = [];
  function report() {
    const vn = s.view === 'vn',
      mode = vn ? s.mode : 'daily',
      rolling = mode === 'rolling',
      b = rolling ? 10 : s[s.view];
    const data = d.metrics[s.view].filter((m) => m.mode === mode && m.budget === b);
    const methods = ['risk', 'due', 'random'].map((k) => data.find((r) => r.policy === k));
    const [r, u, n] = methods,
      peak = Math.max(...methods.map((m) => m.n_found)),
      labels = ['ShipSense', 'Gần hạn', 'Ngẫu nhiên*'];
    let ar = 0,
      au = 0;
    trend = d.trends[s.view][rolling ? mode : String(b)].map((item) => ({
      date: item.date,
      risk: (ar += item.risk),
      due: (au += item.due),
    }));
    const top = heading(
      vn ? 'Thử nghiệm tại TP.HCM' : 'Hiệu quả trên Olist',
      vn ? 'Xe dù · 01/07 – 23/08/2024' : 'Brazil · Quý II/2018 · 91 ngày kiểm thử',
      (vn
        ? segment(
            [
              ['daily', 'Cuối ngày'],
              ['rolling', 'Trong ngày'],
            ],
            mode,
            'mode',
          )
        : '') + (rolling ? '<span class="fixed">1 lượt / 10 đơn</span>' : quota(s.view)),
    );
    const stats =
      '<div class="stats">' +
      metric('orders', 'Đơn kiểm thử', num(r.n_orders), num(r.n_late) + ' đơn giao trễ', 'blue') +
      metric('target', 'Lượt kiểm tra', num(r.n_selected), 'Hạn mức ' + b + '%', 'indigo') +
      metric('done', 'Trễ phát hiện', num(r.n_found), 'Recall ' + pc(r.recall), 'mint') +
      metric('trend', 'Precision', pc(r.precision), 'Trong nhóm ưu tiên', 'orange') +
      '</div>';
    const chart =
      '<section class="card line-chart"><h2>Đơn trễ phát hiện lũy kế</h2><div class="legend"><span>ShipSense</span><span>Gần hạn</span></div><div class="plot">' +
      graph(trend) +
      '<div class="tooltip"></div></div></section>';
    const compare =
      '<section class="card compare"><h2>Số đơn trễ phát hiện</h2>' +
      methods
        .map(
          (m, i) =>
            '<div class="bar b' +
            i +
            '"><div>' +
            labels[i] +
            '<b>' +
            num(m.n_found, i === 2 ? 2 : 0) +
            '</b></div><span><i style="width:' +
            (m.n_found * 100) / peak +
            '%"></i></span></div>',
        )
        .join('') +
      '<small>* Số đơn kỳ vọng khi chọn ngẫu nhiên.</small></section>';
    const gap = r.n_found - u.n_found;
    const table =
      '<section class="card overview"><div class="toolbar"><h2>So sánh phương án</h2><b class="result">' +
      (gap > 0 ? 'ShipSense' : 'Gần hạn') +
      ' tìm thêm ' +
      num(Math.abs(gap)) +
      ' đơn trễ</b></div><div class="scroller"><table><thead><tr><th>Phương án</th><th>Lượt kiểm tra</th><th>Đơn trễ tìm được</th><th>Recall</th><th>Precision</th></tr></thead><tbody>' +
      methods
        .map(
          (m, i) =>
            '<tr><td><b>' +
            labels[i] +
            '</b></td><td>' +
            num(m.n_selected) +
            '</td><td>' +
            num(m.n_found, i === 2 ? 2 : 0) +
            '</td><td>' +
            pc(m.recall) +
            '</td><td>' +
            pc(m.precision) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table></div></section>';
    const note = vn
      ? (rolling
          ? 'Mỗi 10 đơn mới có một lượt. Chỉ xét đơn chưa giao, chưa đến hạn và chưa được chọn trong ngày. '
          : 'Có 771/860 đơn đã giao ngay ngày đặt. Chọn “Trong ngày” để xem mô phỏng kiểm tra trong ca. ') +
        'Xe dù xét trễ theo giờ hẹn. Mẫu chỉ phản ánh một đơn vị tại TP.HCM.'
      : 'Olist xét trễ theo ngày. Rừng ngẫu nhiên có dự phòng được chọn trên quý I/2018. Kết quả đo khả năng nhận diện, chưa đo số đơn có thể giao đúng hạn nhờ can thiệp.';
    return (
      top +
      stats +
      '<div class="charts">' +
      chart +
      compare +
      '</div>' +
      table +
      '<div class="note">' +
      svg('info') +
      '<span>' +
      note +
      '</span></div>'
    );
  }
  function webGuide() {
    if (!d.web) return '';
    return `<h3>Dùng thử trên GitHub Pages</h3>
      <p>92 ngày đơn hàng đã được chấm điểm trước. Nhật ký chỉ có trên trình duyệt này.
      Hãy dùng ghi chú giả lập. Để chia sẻ với nhóm, chọn Xuất CSV.</p>
      <h3>Dữ liệu và mã nguồn</h3>
      <p><a href="https://github.com/HAHA03092006/Dehan-Portfolio/tree/shipsense-uth" target="_blank" rel="noopener">Mã nguồn và hướng dẫn chạy</a></p>
      <p><a href="https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce" target="_blank" rel="noopener">Olist</a> · Mã rút gọn, dữ liệu đã lọc và xếp hạng theo
      <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.</p>
      <p>Xe dù · Huỳnh Quang Lộc · <a href="./NOTICE.txt" target="_blank" rel="noopener">Nguồn và thay đổi</a> ·
      <a href="./LICENSE-XE-DU.txt" target="_blank" rel="noopener">Apache 2.0</a>.</p>
      <p>Bản đồ Natural Earth · Phông Inter <a href="./assets/OFL.txt" target="_blank" rel="noopener">OFL 1.1</a>.</p>`;
  }
  function popup() {
    if (s.overlay === 'guide')
      return (
        '<div class="modal"><div class="dialog guide"><div class="sheet-head"><h2>Hướng dẫn ShipSense</h2>' +
        button('close', '', 'close', 'square', 'Đóng') +
        '</div><h3>Lập danh sách</h3><p>Chọn ngày và tỷ lệ kiểm tra tối đa. Số lượt được làm tròn xuống mỗi ngày. Mức 10% của ngày 20/03/2017 cho 11 trên 113 đơn. Khi bằng điểm, ưu tiên hạn sớm, giờ đặt sớm rồi mã tăng dần.</p><h3>Đọc điểm và dự phòng</h3><p>Điểm rủi ro trên thang 100 chỉ dùng để xếp hạng. Thanh bên cạnh thể hiện tỷ lệ so với điểm cao nhất trong ngày. Dự phòng là số ngày tới hạn trừ trung vị thời gian giao tuyến. Bản đồ nối vùng gửi với vùng nhận, không phải lộ trình GPS.</p><h3>Xử lý từng đơn</h3><p>Chọn một dòng để mở phiếu. Chuyển trưởng ca cần có lý do. Nhật ký lưu tại máy, không gửi thông báo ra ngoài. Xuất CSV luôn lấy trọn danh sách ưu tiên dù đang bật bộ lọc.</p><h3>Đối chiếu kết quả</h3><p>Recall tính số đơn trễ phát hiện trên tổng số đơn trễ. Precision chia số đơn trễ phát hiện cho tổng lượt kiểm tra. Mỗi mô hình được huấn luyện riêng cho từng bộ dữ liệu.</p>' + webGuide() + '</div></div>'
      );
    if (s.overlay !== 'calendar') return '';
    const months = [...new Set(allDates.map((i) => i.slice(0, 7)))],
      m = months.includes(s.month) ? s.month : months[0];
    const offset = (new Date(m + '-01T12:00:00').getDay() + 6) % 7;
    return (
      '<div class="modal"><div class="dialog calendar"><div class="sheet-head"><h2>Ngày đặt hàng</h2>' +
      button('close', '', 'close', 'square', 'Đóng') +
      '</div><div class="months">' +
      months
        .map((k) => button('month:' + k, 'Tháng ' + k.slice(5) + '/2018', null, m === k ? 'chosen' : ''))
        .join('') +
      '</div><div class="calendar-grid">' +
      ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => '<b>' + w + '</b>').join('') +
      '<i></i>'.repeat(offset) +
      allDates
        .filter((date) => date.startsWith(m))
        .map((date) =>
          button('date:' + date, date.slice(8), null, date === d.date ? 'chosen' : '', full(date)),
        )
        .join('') +
      '</div>' +
      button('date:' + d.demo, '20/03/2017 · Minh họa', 'calendar', 'demo') +
      '</div></div>'
    );
  }
  function paint() {
    const title =
      '<div class="mobile-header">' +
      button('menu', '', 'menu', 'bare', 'Mở menu') +
      '<div class="brand">' +
      logo.replace('id="s"', 'id="sMobile"').replace('#s)', '#sMobile)') +
      '<b>Ship<span>Sense</span></b></div>' +
      button('guide', '', 'book', 'bare', 'Hướng dẫn') +
      '</div>';
    const queue =
      '<div class="workspace"><section class="card board">' +
      toolbar() +
      '<div class="list-area">' +
      (s.view === 'queue' ? table() : '') +
      '</div></section><section class="card detail ' +
      (s.open ? 'open' : '') +
      '">' +
      (s.view === 'queue' ? detail() : '') +
      '</section></div>';
    const content =
      s.view === 'queue' ? queueHeader() + queue : s.view === 'log' ? queueHeader() + log() : report();
    root.innerHTML =
      '<div class="layout">' +
      nav() +
      '<div class="main">' +
      title +
      '<div class="inner">' +
      content +
      '</div></div></div>' +
      (s.open || s.overlay === 'nav' ? '<div class="veil" data-do="close"></div>' : '') +
      popup() +
      '<div class="toast" role="status"></div>';
    root.classList.remove('working');
    if ($('.graph')) {
      $('.graph').onpointermove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect(),
          f = Math.min(1, Math.max(0, (((e.clientX - rect.x) / rect.width) * 691 - 34) / 626)),
          i = Math.round(f * (trend.length - 1)),
          r = trend[i];
        const x = 34 + (i / (trend.length - 1)) * 626;
        $('#cursor').setAttribute('visibility', 'visible');
        $('#cursor').setAttribute('x1', x);
        $('#cursor').setAttribute('x2', x);
        const tip = $('.tooltip');
        tip.innerHTML = '<b>' + full(r.date) + '</b><br>ShipSense · ' + r.risk + '<br>Gần hạn · ' + r.due;
        tip.style.left = Math.max(0, Math.min(rect.width - 145, (x / 691) * rect.width + 10)) + 'px';
        tip.style.display = 'block';
      };
      $('.graph').onpointerleave = () => {
        $('.tooltip').style.display = 'none';
        $('#cursor').setAttribute('visibility', 'hidden');
      };
    }
  }
  function filter() {
    s.page = 0;
    s.draft = null;
    s.dirty = false;
    s.active = '';
    $('.list-area').innerHTML = table();
    $('.detail').innerHTML = detail();
  }
  root.oninput = (e) => {
    const t = e.target;
    if (t.id === 'find') {
      if (!canLeave()) {
        t.value = s.query;
        return;
      }
      s.query = t.value;
      filter();
    } else if (t.id === 'result' || t.id === 'note') {
      s.dirty = true;
      s.draft = { status: $('#result').value, note: $('#note').value };
      $('#error').textContent = '';
    }
  };
  root.onchange = (e) => {
    if (e.target.id === 'status-filter') {
      if (!canLeave()) {
        e.target.value = s.filter;
        return;
      }
      s.filter = e.target.value;
      filter();
    }
  };
  root.onsubmit = (e) => {
    e.preventDefault();
    const o = active(),
      note = $('#note').value.trim(),
      p = $('#result').value;
    if (p === d.statuses[2] && !note) {
      $('#error').textContent = 'Hãy nhập lý do trước khi chuyển trưởng ca.';
      $('#note').focus();
      return;
    }
    if (o) emit('save', { id: o.id, order_id: o.order_id, note, status: p, budget: s.budget });
  };
  root.onkeydown = (e) => {
    if (e.key === 'Escape' && (s.open || s.overlay)) {
      e.preventDefault();
      s.overlay = '';
      s.open = false;
      paint();
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-do]')) {
      e.preventDefault();
      e.target.click();
    }
  };
  root.onclick = (e) => {
    const el = e.target.closest('[data-do]');
    if ((!el && !e.target.classList.contains('modal')) || s.busy) return;
    const [cmd, v] = (el?.dataset.do || 'close').split(':');
    if (['select', 'jump', 'nav', 'budget', 'page', 'date', 'clear', 'refresh'].includes(cmd) && !canLeave())
      return;
    switch (cmd) {
      case 'select':
      case 'jump':
        if (cmd === 'jump') {
          reset();
          s.view = 'queue';
          s.page = Math.floor(priority().findIndex((r) => r.order_id === v) / count());
        }
        s.active = v;
        s.open = mobile();
        s.dirty = false;
        s.draft = null;
        break;
      case 'nav':
        s.view = v;
        s.overlay = '';
        reset();
        break;
      case 'budget':
        s.budget = +v;
        reset();
        break;
      case 'br':
      case 'vn':
        s[cmd] = +v;
        break;
      case 'mode':
        s.mode = v;
        break;
      case 'calendar':
        s.overlay = 'calendar';
        s.month = d.date.slice(0, 7);
        break;
      case 'menu':
        s.overlay = 'nav';
        break;
      case 'guide':
        s.overlay = 'guide';
        break;
      case 'month':
        s.month = v;
        break;
      case 'date':
        s.overlay = '';
        reset();
        if (v !== d.date) {
          emit('date', { date: v });
          return;
        }
        break;
      case 'refresh':
        s.dirty = false;
        s.draft = null;
        emit('refresh');
        return;
      case 'close':
        s.overlay = '';
        s.open = false;
        break;
      case 'clear':
        reset();
        break;
      case 'page':
        s.page += +v;
        s.draft = null;
        s.dirty = false;
        break;
      case 'copy':
        navigator.clipboard
          ?.writeText(active().order_id)
          .then(() => notify('Đã sao chép mã đơn.'))
          .catch(() => notify('Hãy chọn mã đơn và sao chép thủ công.', true));
        return;
      case 'csv': {
        const a = document.createElement('a');
        a.href = 'data:text/csv;charset=utf-8;base64,' + d.exports[s.budget];
        a.download = 'ShipSense_' + d.date + '_' + s.budget + 'pct.csv';
        a.click();
        return;
      }
    }
    paint();
    if (s.overlay) $('.dialog button,aside.visible button')?.focus({ preventScroll: true });
    if (cmd === 'select')
      $(s.open ? '.close-sheet' : 'tr[aria-pressed=true]')?.focus({ preventScroll: true });
    if (cmd === 'nav') root.scrollIntoView({ block: 'start' });
  };
  paint();
  if (d.problem || d.message) notify(d.problem || d.message, !!d.problem);
}

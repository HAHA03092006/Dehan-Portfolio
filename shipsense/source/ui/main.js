// The browser only receives the fields needed by the active view.
const paths = {
  box:'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5V14',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  inbox:'M3 14 6 4h12l3 10v6H3zM3 14h5l2 3h4l2-3h5',
  chart:'M4 3v17h17M9 15v-4m5 4V5m5 10V9',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.8 2.4q-1.8 1-1.8 2.6M12 17h.01',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1M7 17h1m3 0h1',
  prev:'m14 6-6 6 6 6', next:'m10 6 6 6-6 6', arrow:'M3 12h18m-6-6 6 6-6 6',
  focus:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5L22 2m-5 5V3m0 4h4',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  check:'m4 12 5 5L20 6', done:'M22 12a10 10 0 1 1-6-9M8 11l4 4L22 4',
  flag:'M5 22V4c6-6 8 5 15 0v11c-7 5-9-6-15 0',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  truck:'M2 17V6h12v11H8m6-8h4l4 5v3h-2m-6 0h2M6 15a2 2 0 1 1 0 4 2 2 0 1 1 0-4Zm12 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z',
  close:'M6 6l12 12m0-12L6 18', reload:'M20 10a8 8 0 1 0 0 5m0-11v6h-6',
  list:'M4 6h.1m4.9 0h11M4 12h.1m4.9 0h11M4 18h.1m4.9 0h11',
};
const icon = (id,w=18) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${paths[id]}"/></svg>`;
const esc = a=>String(a).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const num = (a,p=0)=>Number(a).toLocaleString('vi-VN',{minimumFractionDigits:p, maximumFractionDigits:p});
const dec = a=>num(a, Number.isInteger(+a)?0:1);
const dt = a=>a.slice(0,10).split('-').reverse().join('/');
const shortId = a=>a.slice(0,8).toUpperCase();
const pct = (a,b)=>b?num(100*a/b,2)+'%':'—';
const status = {open:'Đợi kiểm tra',checked:'Đã kiểm tra',escalated:'Chuyển trưởng ca',resolved:'Đã xử lý'};
const tab = {shift:['Ca kiểm tra','grid'],lead:['Bàn giao','inbox'],history:['Đối chiếu lịch sử','chart']};
const state = r=>r.events?.at(-1)?.action||'open';
const badge = r=>`<span class="badge ${state(r)}">${status[state(r)]}</span>`;
const labels = {AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',
ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};

export default function(component){
  const {parentElement, data:d, setTriggerValue} = component;
  const root = parentElement.querySelector('#ship');
  const $ = selector=>root.querySelector(selector);
  const lead = d.page==='lead', past=d.page==='history';
  const today = d.days.indexOf(d.day);
  const rows = d.rows;
  const key = [d.page,d.day,d.rate].join('/');
  const ui = root.ui?.key===key ? root.ui : {key, search:'', filter:'all', offset:0, id:null};
  root.ui=ui;
  const size=8;
  const send = request=>{
    root.inert=true;
    setTriggerValue('event',request);
  };
  root.inert=false;
  const move = change=>send({type:'navigate',day:d.day,rate:d.rate,page:d.page,...change});
  const button=(id,img,title,disabled=false)=>`<button data-do="${id}" aria-label="${title}" title="${title}" ${disabled?'disabled':''}>${icon(img)}</button>`;
  const kpi=(img,label,value,hint,theme)=>`<div class="kpi"><div class="bubble ${theme}">${icon(img,22)}</div><div><div class="label">${label}</div><b>${value}</b> <small>${hint}</small></div></div>`;
  function metrics(){
    if(lead) return '';
    if(past){
      const h=rows.reduce((s,r)=>s+r.late,0);
      return kpi('box','Đơn trễ trong ngày',d.late,'/ '+d.n+' đơn','orange')+
        kpi('focus','Phát hiện',h,'/ '+d.k+' lượt','green')+
        kpi('chart','Recall trong ngày',pct(h,d.late),'','violet')+
        kpi('done','Precision trong ngày',pct(h,d.k),'','blue');
    }
    const n=rows.filter(r=>state(r)==='open').length;
    const count=rows.filter(r=>state(r)==='escalated').length;
    return kpi('box','Đơn trong ngày',d.n,'đơn','blue')+
      kpi('focus','Ưu tiên kiểm tra',d.k,'đơn','violet')+
      kpi('done','Đã ghi nhận',d.k-n,'/ '+d.k+' đơn','green')+
      kpi('flag','Chờ trưởng ca',count,'đơn','orange');
  }
  function comparison(){
    const h=rows.reduce((s,r)=>s+r.late,0);
    const pick=m=>d.period.find(r=>r.method===m||m==='model'&&Number(r.selected)===1);
    const items=[['model','ShipSense',h],['nearest','Gần hạn nhất',d.near],['random','Ngẫu nhiên (kỳ vọng)',d.late*d.k/d.n]];
    const total=pick('model');
    const max=Math.max(...d.period.map(r=>r.hits),1);
    return `<section class="panel compare">
      <h2>Hiệu quả xếp hạng <span class="muted">· ${d.rate}% mỗi ngày</span></h2>
      <p>Quý II/2018 có ${num(total.late)} đơn trễ trong ${num(total.n)} đơn đủ điều kiện. Mỗi phương án dùng ${num(total.k)} lượt kiểm tra.</p>
      <div class="scroll"><table><thead><tr><th>Phương án</th><th>Ca tìm thấy ngày ${dt(d.day).slice(0,5)}</th><th>Ca tìm thấy cả quý</th><th>Recall quý</th><th>Precision quý</th></tr></thead><tbody>
      ${items.map(([m,name,x])=>{const r=pick(m);return `<tr><td><strong>${name}</strong></td><td>${dec(x)}</td><td><div class="bar"><i style="width:${100*r.hits/max}%"></i></div> ${dec(r.hits)}</td><td>${pct(r.hits,r.late)}</td><td>${pct(r.hits,r.k)}</td></tr>`}).join('')}
      </tbody></table></div>
      <p>Recall đo tỷ lệ ca trễ tìm thấy. Precision đo tỷ lệ trễ trong danh sách. Dấu “—” ứng với mẫu số bằng 0. Số kỳ vọng được làm tròn khi hiển thị.</p>
      </section><section class="panel compare"><h2>Đối chiếu ${d.k} đơn ưu tiên ngày ${dt(d.day)}</h2>
      <div class="scroll"><table><thead><tr><th>Hạng</th><th>Mã đơn</th><th>Hạn giao</th><th>Ngày nhận</th><th>Trong nhóm gần hạn</th><th>Thực tế</th></tr></thead><tbody>
      ${rows.map((r,i)=>`<tr><td>${i+1}</td><td title="${r.order_id}">${shortId(r.order_id)}</td><td>${dt(r.due_date)}</td><td>${dt(r.delivered_at)}</td><td>${r.nearest?'Có':'Không'}</td><td><span class="badge ${r.late?'escalated':'checked'}">${r.late?'Giao trễ':'Đúng hạn'}</span></td></tr>`).join('')}
      </tbody></table></div></section>`;
  }
  const summary=lead?'Tất cả đơn chuyển trưởng ca trong quý II/2018, kể cả đơn ngoài danh sách hiện tại.':past?
    'Kết quả giao thực tế chỉ dùng để đánh giá khả năng phát hiện đơn trễ.':'Ưu tiên đơn có nguy cơ giao trễ theo năng lực kiểm tra cuối ngày.';
  const title=lead?'Bàn giao trưởng ca':past?'Đối chiếu lịch sử':'Ca kiểm tra';
  const titleList=lead?'Đơn bàn giao':'Danh sách ưu tiên';
  root.innerHTML=`<div class="mast"><div class="wrap top">
    <div class="brand">${icon('box',31)}ShipSense</div>
    <nav>${Object.entries(tab).map(([k,[label,img]])=>`<button data-page="${k}" class="${k===d.page?'active':''}">${icon(img)}${label}${k==='lead'&&d.waiting?`<span>${d.waiting}</span>`:''}</button>`).join('')}</nav>
    <div class="extra"><span>Mô phỏng</span>${button('help','help','Hướng dẫn')}</div>
    </div></div><main class="wrap">
    <div class="intro"><div><h1>${title}</h1><p>${summary}</p></div>
    ${lead?`<button class="outline" data-do="refresh">${icon('reload')} Làm mới</button>`:`<div class="tools"><div class="date">${button('prev','prev','Ngày trước',!today)}
    <label>${icon('calendar')}${dt(d.day)}<input aria-label="Ngày đặt" type="date" value="${d.day}" min="${d.days[0]}" max="${d.days.at(-1)}"></label>
    ${button('next','next','Ngày sau',today===d.days.length-1)}</div>
    <div class="rates" role="group" aria-label="Tỷ lệ kiểm tra">${[5,10,20].map(p=>`<button data-rate="${p}" aria-pressed="${p===d.rate}">${p}%</button>`).join('')}</div></div>`}</div>
    ${d.error||d.success?`<div role="alert" class="message ${d.error?'error':''}">${esc(d.error||d.success)}${button('dismiss','close','Đóng thông báo')}</div>`:''}
    ${lead?'':`<div class="metrics">${metrics()}</div>`}
    ${past?comparison():`<div class="layout"><section class="panel queue">
      <div class="barhead"><h2>${titleList} <span>${rows.length}</span></h2>
      <div class="filters"><label>${icon('search',16)}<input type="search" aria-label="Tìm mã đơn" placeholder="Tìm mã đơn" value="${esc(ui.search)}"></label>
      <select aria-label="Trạng thái"><option value="all">Mọi trạng thái</option>${Object.keys(status).filter(k=>!lead||['escalated','resolved'].includes(k)).map(k=>`<option value="${k}" ${ui.filter===k?'selected':''}>${status[k]}</option>`).join('')}</select>
      ${button('csv','download','Xuất CSV',!rows.length)}</div></div>
      <div id="list"></div></section><aside class="panel"></aside></div>`}
    <div class="foot">Olist · Brazil · Quý II/2018 <span>${d.model} · Mô phỏng trên đơn đã giao đủ dữ liệu</span></div>
    </main><dialog><div class="barhead"><h2>Hướng dẫn nhanh</h2>${button('close','close','Đóng')}</div>
    <p>Chọn ngày đặt từ 01/04 đến 30/06/2018 và tỷ lệ kiểm tra. Hệ thống lấy phần nguyên của số đơn nhân với tỷ lệ. Tỷ lệ thay đổi danh sách mô phỏng, không xóa lịch sử.</p>
    <p>Điểm rủi ro nằm trong khoảng 0 đến 100, dùng để xếp hạng. Khi bằng điểm gốc, ưu tiên hạn gần hơn, sau đó thời điểm đặt sớm hơn và cuối cùng mã đơn tăng dần.</p>
    <p>Chọn một đơn để ghi nhận hoặc chuyển trưởng ca kèm lý do. Vào Bàn giao để xử lý các đơn đã chuyển. Đây là vai trò mô phỏng, chưa có đăng nhập. Dữ liệu lưu cục bộ. Không nhập thông tin cá nhân.</p>
    <p>Đối chiếu lịch sử so sánh ba cách chọn với cùng hạn mức. Các con số đo khả năng phát hiện, chưa cho biết việc can thiệp có làm giảm giao trễ hay không.</p></dialog>`;


  const index=new Map(rows.map((r,i)=>[r.order_id,i]));
  const filtered=()=>rows.filter(r=>(ui.filter==='all'||state(r)===ui.filter)&&r.order_id.includes(ui.search.toLowerCase().trim()));
  function details(r){
    if(!r) return '<div class="empty">Chọn đơn trong danh sách để xem chi tiết.</div>';
    const edit=lead?state(r)==='escalated':state(r)==='open';
    const source=r.median_source==='route'?r.history_origin+' → '+r.destination:'toàn mạng';
    const f = (k,v)=>`<div><span>${k}</span><b>${v}</b></div>`;
    return `<div class="barhead"><h2>Chi tiết đơn</h2>${badge(r)}</div>
      <div class="detail">
      <div class="order"><strong title="${r.order_id}">#${shortId(r.order_id)}</strong><span>${r.purchase_at.slice(11,16)} · ${dt(r.purchase_at)}</span></div>
      <div class="route">
        <div><b>${r.origin}</b><small>${r.origin.split('+').map(c=>labels[c]||c).join(', ')}</small></div>
        <div class="track">${icon('truck',24)}</div>
        <div><b>${r.destination}</b><small>${labels[r.destination]}</small></div>
      </div>
      <div class="facts">
        ${f('Điểm rủi ro',num(r.score*100,2)+' / 100')}
        ${f('Hạn giao',dt(r.due_date))}
        ${f('Mặt hàng · Phí vận chuyển',r.item_count+' · R$ '+num(r.freight,2))}
        ${f('Dự phòng',`<span class="${r.slack<=0?'warn':'good'}">${dec(r.slack)} ngày</span>`)}
      </div>
      <details><summary>Cách tính dự phòng</summary><p>${r.promise_days} ngày đến hạn trừ ${dec(r.route_median)} ngày giao trung vị từ ${num(r.history_n)} đơn trước trên ${source}. Nếu có nhiều bang gửi, chọn tuyến có trung vị dài nhất. Tuyến mới dùng lịch sử chung.</p>
      <p>Mã đầy đủ<br>${r.order_id}</p></details>
      ${r.events.map(e=>`<div class="event"><b>${status[e.action]}</b><small>${e.role==='lead'?'Trưởng ca':'Nhân viên'} · ${new Date(e.created_at).toLocaleString('vi-VN')}</small><div>${esc(e.note||'Không có ghi chú')}</div></div>`).join('')}
      ${edit?`<label for="note">${lead?'Kết luận xử lý *':'Ghi chú kiểm tra'}</label>
        <textarea id="note" rows="2" placeholder="${lead?'Nhập kết luận của trưởng ca':'Bắt buộc nêu lý do nếu chuyển trưởng ca'}"></textarea>
        <div class="validation" role="alert"></div>
        <div class="actions">${lead?`<button class="primary" data-save="resolved">${icon('done')} Xác nhận đã xử lý</button>`:`<button class="primary" data-save="checked">${icon('check',16)} Đã kiểm tra</button>
        <button class="outline" data-save="escalated">${icon('flag',16)} Chuyển trưởng ca</button>`}</div>`:''}
      </div>`;
  }
  function render(){
    const list=filtered();
    if(ui.offset>=list.length)ui.offset=0;
    const current=list.slice(ui.offset,ui.offset+size);
    const chosen=current.find(r=>r.order_id===ui.id)||current[0];
    ui.id=chosen?.order_id;
    const table=`<div class="scroll"><table><thead><tr><th>${lead?'Ngày đặt':'Hạng'}</th><th>Mã đơn</th><th>Tuyến</th><th>Hạn giao</th><th title="Thang 0 đến 100. Xếp hạng trước khi làm tròn.">Điểm ${lead?'':'↓'}</th><th>Trạng thái</th></tr></thead>
    <tbody>${current.map(r=>`<tr data-order="${r.order_id}" class="${r===chosen?'chosen':''}">
      <td>${lead?dt(r.purchase_at).slice(0,5):index.get(r.order_id)+1}</td>
      <td><button title="${r.order_id}">${shortId(r.order_id)}</button></td>
      <td>${r.origin} <i>→</i> ${r.destination}</td><td>${dt(r.due_date).slice(0,5)}</td>
      <td class="score">${num(r.score*100,2)}</td><td>${badge(r)}</td></tr>`).join('')}</tbody></table></div>
      <div class="pagination"><span>${ui.offset+1}–${ui.offset+current.length} trong ${list.length} đơn</span><div>${button('back','prev','Trang trước',!ui.offset)} ${Math.floor(ui.offset/size)+1} / ${Math.ceil(list.length/size)} ${button('forward','next','Trang sau',ui.offset+size>=list.length)}</div></div>`;
    $('#list').innerHTML=current.length?table:`<div class="empty">${lead&&!rows.length?'Chưa có đơn bàn giao. Khi nhân viên chuyển đơn, lý do sẽ xuất hiện ở đây.':'Không có đơn phù hợp.'}</div>`;
    $('aside').innerHTML=details(chosen);
    if($('#note')) $('#note').value=ui.drafts?.[ui.id]||'';
  }
  if(!past)render();
  function download(){
    const cols=['order_id','purchase_at','due_date','origin','destination','score','slack'];
    const lines=[cols.concat('status').join(','),...filtered().map(r=>cols.map(col=>r[col]).concat(status[state(r)]).join(','))];
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.download=lead?'ban-giao.csv':`shipsense-${d.day}-${d.rate}.csv`;
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  root.oninput=e=>{
    if(e.target.id==='note'){ui.drafts||={};ui.drafts[ui.id]=e.target.value}
    if(e.target.type==='search'){ui.search=e.target.value;ui.offset=0;render()}
  };
  root.onchange=e=>{
    if(e.target.type==='date'){
      if(d.days.includes(e.target.value))move({day:e.target.value});
      else e.target.value=d.day;
    }
    if(e.target.tagName==='SELECT'){ui.filter=e.target.value;ui.offset=0;render()}
  };
  root.onclick=e=>{
    const el=e.target.closest('button,[data-order],input[type="date"]');
    if(!el||el.disabled)return;
    const {page,rate,save}=el.dataset;
    if(el.type==='date'){try{el.showPicker()}catch{};return}
    if(page)return move({page});
    if(rate)return move({rate:+rate});
    if(save){
      const note=$('#note').value.trim();
      if(save!=='checked'&&!note||[...note].length>500){
        $('.validation').textContent=!note?(lead?'Hãy nhập kết luận xử lý.':'Hãy nhập lý do chuyển trưởng ca.'):'Nội dung tối đa 500 ký tự.';
        $('#note').focus();return;
      }
      return send({type:'save',id:ui.id,action:save,note});
    }
    const row=el.closest('[data-order]');
    if(row){
      ui.id=row.dataset.order;render();
      if(innerWidth<1000)$('aside').scrollIntoView({block:'start',behavior:'smooth'});
      return;
    }
    switch(el.dataset.do){
      case 'help': $('dialog').showModal();break;
      case 'close': $('dialog').close();break;
      case 'dismiss': $('.message').remove();break;
      case 'csv': download();break;
      case 'prev': move({day:d.days[today-1]});break;
      case 'next': move({day:d.days[today+1]});break;
      case 'refresh': move({});break;
      case 'forward': ui.offset+=size;render();break;
      case 'back': ui.offset-=size;render();break;
    }
  };
}

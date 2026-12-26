const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
let en = new URLSearchParams(location.search).get('lang') === 'en'
let filter = 'all'
let current = -1
const t = text => text.split('|')[Number(en)] || text.split('|')[0]
const dialog = $('#project')
const nav = $('#nav')
const paths = {
  up:'M12 21V4m7 7-7-7-7 7',
  out:'M5 19 19 5M6 5h13v13',
  left:'m15 5-7 7 7 7',
  right:'m9 5 7 7-7 7',
  orbit:'M6 7C3.4 8.1 2 9.9 2 12c0 3.1 4.5 5.5 10 5.5s10-2.4 10-5.5c0-2.1-1.6-4-5-5m-1 3-1-4 4-1M9 12h6',
  down:'M12 3v17m-7-7 7 7 7-7',
  arrow:'M3 12h18m-7-7 7 7-7 7',
  download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
  mail:'M2 5h20v14H2ZM2 6l10 7L22 6',
  menu:'M2 5h20M2 12h20M2 19h20',
  close:'M5 5l14 14M5 19 19 5',
  chevron:'M6 9l6 6 6-6',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2'
}
function icon(name) {
  return `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
}
all('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon))

function evidence(slug, index) {
  if (slug === 'mekong-shrimp-foods' && index === 0) {
    const parts = [
      ['Thành phẩm|Product', '20 t', 80],
      ['Phụ phẩm|By-products', '4,5 t|4.5 t', 18],
      ['Hao hụt|Loss', '0,5 t|0.5 t', 2]
    ]
    return `<figure class="evidence">
      <figcaption>${t('Cân bằng khối lượng · 25 tấn|Mass balance · 25 tonnes')}</figcaption>
      <div class="mass" aria-hidden="true">${parts.map(([, , value]) => `<span style="width:${value}%"></span>`).join('')}</div>
      <ul>${parts.map(([key, value]) => `<li>${t(key)} <b>${t(value)}</b></li>`).join('')}</ul>
    </figure>`
  }
  if (slug === 'coffee-pos' && index === 1) {
    const rows = [
      ['Bán tuần tự|Sequential sales','6.825|6,825','0'],
      ['B ghi sau|B writes last','6.895|6,895','+70'],
      ['A ghi sau|A writes last','6.930|6,930','+105']
    ]
    return `<figure class="evidence"><table>
      <caption>${t('Đối soát kho giả lập (ml)|Simulated stock reconciliation (ml)')}</caption>
      <thead><tr><th>${t('Kịch bản|Scenario')}</th><th>${t('Tồn cuối|Balance')}</th><th>${t('Báo dư|Excess')}</th></tr></thead>
      <tbody>${rows.map(([name,value,delta]) => `<tr><th scope="row">${t(name)}</th><td>${t(value)}</td><td>${delta}</td></tr>`).join('')}</tbody>
    </table></figure>`
  }
  if (slug === 'eta-dong' && index === 0) {
    const rows = [['ETA tĩnh|Static ETA',3.57], ['ETA động|Dynamic ETA',1.72]]
    return `<figure class="evidence">
      <figcaption>${t('Sai số tuyệt đối trung bình (phút/chặng)|Mean absolute error (minutes per leg)')}</figcaption>
      ${rows.map(([key,value]) => `<div class="bar"><span>${t(key)}</span>
        <div><span style="width:${100*value/4}%"></span></div>
        <b>${value.toLocaleString(en ? 'en-US' : 'vi-VN')}</b></div>`).join('')}
    </figure>`
  }
  return ''
}

const coverUrl = p => p.slug === 'shipsense' ? 'shipsense/assets/parcel.webp' : `assets/${p.cover}.svg`
const pdfUrl = p => p.slug === 'shipsense' ? `shipsense/business/${p.pdf}` : `case-studies/${p.pdf}`
const shipUrl = () => 'shipsense/index.html' + (en ? '?lang=en' : '')

function detail(i, print = false) {
  const { title, question, overview, heading, examples, conclusion, repository, diagrams, metrics, pdf } = projects[i]
  const results = metrics
    ? `<dl class="results">${metrics.map(([value, label]) =>
        `<div><dt>${t(label)}</dt><dd>${t(value)}</dd></div>`
      ).join('')}</dl>`
    : ''
  const documentLink = pdf && !print
    ? `<div class="case-actions">${projects[i].slug==='shipsense' ? `<a class="button primary" href="${shipUrl()}">${t('Khám phá ShipSense|Explore ShipSense')} ${icon('arrow')}</a>` : ''}<a class="button primary pdf-link" href="${pdfUrl(projects[i])}" target="_blank" rel="noopener" hreflang="vi">${t('Xem PDF · 2 trang|Open PDF · 2 pages in Vietnamese')} ↗</a>
      <button type="button" class="copy-link" data-copy="url">${icon('link')}${t('Sao chép liên kết|Copy link')}</button></div>`
    : ''
  const rows = examples.map(([label, value], index) => print
    ? `<p><b>${t(label)}</b> — ${t(value)}</p>`
    : `<details${pdf && !index ? ' open' : ''}><summary>${t(label)}${icon('chevron')}</summary><p>${t(value)}</p>${evidence(projects[i].slug, index)}</details>`
  ).join('')
  const link = repository
    ? `<a href="${gh}${repository}" target="_blank" rel="noopener">${t('Xem dự án trên GitHub|See project on GitHub')} ↗</a>`
    : ''
  const images = print ? '' : diagrams.map(name => {
    const label = name === 'bpmn' ? 'BPMN 2.0' : t('Kiến trúc hệ thống|System architecture')
    const src = 'assets/' + name + '.webp'
    return `<h3>${label}</h3><a target="_blank" rel="noopener" href="${src}"><img loading="lazy" alt="${label}" src="${src}"></a>`
  }).join('')
  const art = !print && pdf ? `<img width="166" height="88" class="detail-art" src="${coverUrl(projects[i])}" alt="">` : ''
  return `<div class="detail-heading"><div><h2 id="${print ? 'p' + i : 'detail-title'}">${t(title)}</h2>
    <p class="question">${t(question)}</p></div>${art}</div>${results}
    ${pdf ? `<h3 class="role">${t('Phần tôi phụ trách|My contribution')}</h3>` : ''}
    <p>${t(overview)}</p>${documentLink}<h3>${t(heading)}</h3>${rows}
    ${pdf ? `<h3>${t('Kết luận và đề xuất|Findings and recommendations')}</h3>` : ''}
    <p>${t(conclusion)}</p>
    ${print && projects[i].slug === 'shipsense' ? '<p><a href="https://haha03092006.github.io/Dehan-Portfolio/shipsense/">haha03092006.github.io/Dehan-Portfolio/shipsense/</a></p>' : ''}
    ${link}${images}`
}

const pages = ['projects','mekong','coffee','eta']
const cards = ['shipsense','mekong','coffee','eta']
const skillSet = [
  ['Phân tích yêu cầu|Requirements', 'Tác nhân, quyền hạn và phạm vi dữ liệu của Cổng một cửa quốc gia.|Actors, permissions and data boundaries for the Vietnam National Single Window.',6],
  ['Mô hình hóa BPMN|BPMN modelling','Quy trình chuyển sự cố chuỗi lạnh từ điều phối sang QA.|Cold-chain incident escalation from dispatch to QA.',1],
  ['Thiết kế giao tác|SQL transactions','Gộp lập đơn, trừ kho và thanh toán vào một giao tác MySQL.|Order, stock and payment updates in one MySQL transaction.',2],
  ['Kiểm thử nghiệm thu|Acceptance testing','10 ca UAT mô phỏng cho quy trình chọn đơn và bàn giao.|10 simulated acceptance tests for order review and handoff.',0],
  ['Phân tích dữ liệu|Data analysis','Đối chiếu dự báo ETA trên 1.434 chặng mô phỏng bằng Python.|Python evaluation of travel time on 1,434 simulated legs.',3]
]
function item(p,i) {
  if(filter!=='all' && p.category!==filter) return ''
  const pdf=p.pdf ? `<a class="download-case icon-button" href="${pdfUrl(p)}" download hreflang="vi" aria-label="${t('Tải PDF tiếng Việt|Download Vietnamese PDF')} · ${t(p.title)}">${icon('download')}</a>` : ''
  return `<div class="project-item">
    <button type="button" class="card" data-id="${i}" aria-haspopup="dialog">
      <span class="num">0${i+1}</span><img width="62" height="50" alt="" src="${coverUrl(p)}">
      <span class="label"><strong>${t(p.title)}</strong><small>${t(p.tags)}</small></span>${icon('out')}
    </button>${pdf}</div>`
}
function spread(p,i) {
  const headline = ['ShipSense','Mekong Shrimp Foods','Coffee POS',t('ETA động cho chặng cuối|Dynamic last-mile ETA')][i]
  const result = [
    'Với 1.925 lượt kiểm tra mô phỏng, ShipSense tìm thấy 250 đơn giao trễ. Ưu tiên đơn gần hạn chỉ tìm thấy 63.|In 1,925 simulated reviews, ShipSense found 250 late orders. Earliest due date found 63.',
    'Tôi đối soát 25 tấn nguyên liệu và truy được cả hai bên nhận hàng trong mô phỏng thu hồi.|I reconciled 25 tonnes of inputs and traced both recipients in a simulated recall.',
    'Tôi tái hiện lỗi báo dư 70 hoặc 105 ml sữa khi hai quầy cùng ghi vào kho giả lập.|I reproduced a 70 or 105 ml stock overstatement when two tills updated a simulated inventory.',
    'Mô hình giảm 51,8% sai số dự báo so với ETA tĩnh trên 1.434 chặng mô phỏng.|My model reduced prediction error by 51.8% against static ETA on 1,434 simulated legs.'
  ]
  return `<span class="watermark" aria-hidden="true">PROJECT 0${i+1}</span>
    <div class="scene-body spread">
      <div class="spread-head">
        <div class="work-nav">${pages.map((s,j)=>`<a href="#${s}" aria-label="${t(projects[j].title)}" ${i===j?'aria-current="true"':''}>0${j+1}</a>`).join('')}</div>
        <h2>${headline}</h2><a class="index-link" href="#library">${t('Cả 7 dự án|All 7 projects')} ${icon('out')}</a>
      </div>
      <button type="button" data-id="${i}" class="gallery open-case" aria-haspopup="dialog" aria-label="${t('Mở case study|Open case study')} · ${headline}">
        <img src="${coverUrl(p)}" width="960" height="510" alt="">
        <img src="${i === 0 ? 'shipsense/assets/shift.webp' : `assets/proof-${cards[i]}.svg`}" width="960" height="510" alt="">
      </button>
      <div class="project-note"><p>${t(result[i])}</p>
        <div class="project-actions"><button type="button" class="read-case" data-id="${i}">${t('Xem case study|View case study')} ${icon('arrow')}</button>
        <a href="${pdfUrl(p)}" class="download" download hreflang="vi">${icon('download')}${en?'PDF (VI)':'PDF'}</a></div>
      </div>
    </div>
    <div class="signature metal" data-metal="work" aria-hidden="true"></div>`
}
const portraits = [...all('.portrait img')]
let portraitIndex = 0
function showPortrait() {
  const label = ['Chí Cường','Euréka · IT',t('TP. Hồ Chí Minh|Ho Chi Minh City')]
  const alt = ['Nguyễn Chí Cường',t('Chí Cường tại sự kiện Euréka|Chí Cường at the Euréka event'),t('Chí Cường tại TP. Hồ Chí Minh|Chí Cường in Ho Chi Minh City')]
  portraits.forEach((img,i)=>{
    img.classList.toggle('shown',i===portraitIndex)
    img.setAttribute('aria-hidden',i!==portraitIndex)
    img.alt=alt[i]
  })
  $('.portrait').ariaLabel=t('Xem ảnh tiếp theo|Next photo')+' · '+alt[portraitIndex]
  $('#portrait-caption b').textContent=label[portraitIndex]
  $('#portrait-index').textContent=(portraitIndex+1)+' / '+portraits.length
}
$('.polaroid').addEventListener('click',()=>{
  portraitIndex=(portraitIndex+1)%portraits.length
  showPortrait()
})
function render() {
  document.documentElement.lang = en?'en':'vi'
  showPortrait()
  all('[data-en]').forEach(el=>{
    el.dataset.vi ??= el.textContent
    el.textContent = en ? el.dataset.en : el.dataset.vi
  })
  $('#language').ariaLabel = en?'Chuyển sang tiếng Việt':'Switch to English'
  $('#close-project').ariaLabel = t('Đóng dự án|Close project')
  $('#detail-language').textContent = en?'VI':'EN'
  $('#detail-language').ariaLabel = en?'Chuyển sang tiếng Việt':'Switch to English'
  $('#menu').ariaLabel=t('Điều hướng|Navigation')
  $('#previous').ariaLabel=t('Cảnh trước|Previous scene')
  $('#next').ariaLabel=t('Cảnh tiếp theo|Next scene')
  $('.filters').ariaLabel=t('Lọc dự án|Filter projects')
  $('#grid').innerHTML=projects.map(item).join('')
  $('#matches').textContent=all('.card').length+t(' dự án| projects')
  $('#skill-list').innerHTML=skillSet.map(([title,desc,id])=>`<button type="button" aria-haspopup="dialog" data-id="${id}"><span class="metal" data-metal="star" aria-hidden="true"></span><b>${t(title)} ${icon('out')}</b><span>${t(desc)}</span></button>`).join('')
  pages.forEach((slug,i)=>$('#'+slug).innerHTML=spread(projects[i],i))
  $('.print').innerHTML=`<h1>Nguyễn Chí Cường</h1><p>IT Business Analyst · Smart Logistics · UTH · ${email}</p>`+projects.map((_,i)=>'<article>'+detail(i,true)+'</article>').join('')
  $('#contact-links').innerHTML=`<a href="mailto:${email}">${icon('mail')} ${email}</a><button data-copy="mail" class="icon-button" aria-label="${t('Sao chép email|Copy email')}">${icon('copy')}</button>`
  document.dispatchEvent(new Event('portfoliochange'))
}
let opener=null
function openProject(i) {
  current=i
  $('#detail').innerHTML=detail(i)
  $('#detail-type').textContent=t(projects[i].tags)
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  document.documentElement.classList.add('reading')
}
function syncProject() {
  const i=projects.findIndex(p=>p.slug && p.slug===location.hash.slice(1))
  if(i>=0){
    if(!dialog.open) {
      const origin=history.state?.backTo || pages[i]
      $('#'+origin)?.scrollIntoView({behavior:'instant'})
      openProject(i)
    } else if(current!==i) openProject(i)
  } else if(dialog.open) dialog.close()
}
function setLanguage() {
  en=!en
  const u=new URL(location.href)
  if(en)u.searchParams.set('lang','en')
  else u.searchParams.delete('lang')
  history.replaceState(history.state,'',u.href)
  render()
  if(dialog.open)openProject(current)
}
window.addEventListener('hashchange',syncProject)
window.addEventListener('popstate',()=>{
  const english=new URLSearchParams(location.search).get('lang')==='en'
  if(en!==english) {en=english;render()}
  syncProject()
})
dialog.addEventListener('close',()=>{
  if(dialog.open)return
  document.documentElement.classList.remove('reading')
  const i=current
  current=-1
  if(projects.some(p=>p.slug && p.slug===location.hash.slice(1))){
    const dest=history.state?.backTo || pages[i] || 'library'
    history.replaceState(null,'','#'+dest)
    $('#'+dest).scrollIntoView({behavior:'instant'})
  }
  if(opener?.isConnected)opener.focus({preventScroll:true})
  else $('.scene.active button[data-id="'+i+'"]')?.focus({preventScroll:true})
  opener=null
})
function setMenu(open) {
  nav.classList.toggle('open',open)
  $('#menu').ariaExpanded=String(open)
  if(open)nav.querySelector('a').focus()
}
document.addEventListener('keydown',e=>{
  if(dialog.open)return
  if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);$('#menu').focus()}
})
document.addEventListener('focusin',e=>{if(!e.target.closest('#nav,#menu'))setMenu(false)})
async function copyValue(button) {
  if (button.dataset.busy) return
  button.dataset.busy = 'true'
  const shareUrl = location.protocol === 'file:'
    ? 'https://haha03092006.github.io/Dehan-Portfolio/' + location.search + location.hash
    : location.href
  const value = button.dataset.copy === 'mail' ? email : shareUrl
  const old = button.innerHTML
  try {
    await navigator.clipboard.writeText(value)
    button.innerHTML = button.dataset.copy === 'mail' ? '✓' : t('Đã sao chép ✓|Copied ✓')
    setTimeout(() => { button.innerHTML = old; delete button.dataset.busy }, 1800)
  } catch {
    delete button.dataset.busy
    window.prompt(t('Sao chép nội dung sau|Copy the following'), value)
  }
}

document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  setMenu(btn===$('#menu')&&!nav.classList.contains('open'))
  if(btn===$('#language')||btn===$('#detail-language'))setLanguage()
  if(btn?.closest('.filters')){
    filter=btn.value
    all('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===btn))
    $('#grid').innerHTML=projects.map(item).join('')
    $('#matches').textContent=all('.card').length+t(' dự án| projects')
  }
  if(btn?.dataset.id!=null) {
    opener=btn
    const i=Number(btn.dataset.id)
    if(projects[i].slug) history.pushState({backTo:btn.closest('section').id},'','#'+projects[i].slug)
    openProject(i)
  }
  if(btn?.dataset.copy)copyValue(btn)
  if(btn===$('#close-project')||e.target===dialog)dialog.close()
  if(e.target.closest('.resume'))window.print()
})
render()
syncProject()

const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
let en = new URLSearchParams(location.search).get('lang') === 'en'
let filter = 'all'
let current = -1
let returningToGrid = false
const t = text => text.split('|')[Number(en)] || text.split('|')[0]
const dialog = $('#project')
const nav = $('#nav')
const languages = $('#languages')
const tilt = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
const paths = {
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
$('#projects .wrap').insertAdjacentHTML('beforeend', '<div class="print"></div>')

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

function detail(i, print = false) {
  const { title, question, overview, heading, examples, conclusion, repository, diagrams, metrics, pdf } = projects[i]
  const results = metrics
    ? `<dl class="results">${metrics.map(([value, label]) =>
        `<div><dt>${t(label)}</dt><dd>${t(value)}</dd></div>`
      ).join('')}</dl>`
    : ''
  const documentLink = pdf && !print
    ? `<div class="case-actions"><a class="button primary pdf-link" href="case-studies/${pdf}" target="_blank" rel="noopener" hreflang="vi">${t('Xem PDF · 2 trang|Open PDF · 2 pages in Vietnamese')} ↗</a>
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
  const art = !print && pdf ? `<img width="166" height="88" class="detail-art" src="assets/${projects[i].cover}.svg" alt="">` : ''
  return `<div class="detail-heading"><div><h2 id="${print ? 'p' + i : 'detail-title'}">${t(title)}</h2>
    <p class="question">${t(question)}</p></div>${art}</div>${results}
    ${pdf ? `<h3 class="role">${t('Phần tôi phụ trách|My contribution')}</h3>` : ''}
    <p>${t(overview)}</p>${documentLink}<h3>${t(heading)}</h3>${rows}
    ${pdf ? `<h3>${t('Kết luận và đề xuất|Findings and recommendations')}</h3>` : ''}
    <p>${t(conclusion)}</p>${link}${images}`
}

function card(project, i) {
  const {category, cover, tags, title, highlight, question, pdf} = project
  if (filter !== 'all' && category !== filter) return ''
  const download = pdf
    ? `<a class="download-case" href="case-studies/${pdf}" download hreflang="vi"
         aria-label="${t('Tải PDF tiếng Việt|Download Vietnamese PDF')} · ${t(title)}">${icon('download')} PDF${en ? ' (VI)' : ''}</a>`
    : ''
  const cta = pdf ? t('Xem case study|View case study') : t('Xem dự án|View project')
  const layers = tilt.matches ? ['#base-layer', '#object-layer'] : ['']
  const art = pdf
    ? `<span class="photo ${cover}">${layers.map(hash => `<img src="assets/${cover}.svg${hash}" alt="" width="960" height="510" decoding="async">`).join('')}</span>`
    : `<span class="mini-icon"><img src="assets/${cover}.svg" alt="" width="64" height="64" loading="lazy"></span>`
  return `<div class="project-item ${pdf ? 'feature' : 'compact'}">
    <button class="card" data-id="${i}" aria-haspopup="dialog">
      ${art}
      <small>${t(tags)}</small><h3>${t(title)}</h3><p>${t(highlight || question)}</p>
      <span class="case-label">${cta} ${icon('arrow')}</span>
    </button>${download}
  </div>`
}

function openProject(i) {
  current = i
  $('#detail').innerHTML = detail(i)
  $('#detail-type').textContent = t(projects[i].tags)
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  document.documentElement.classList.add('reading')
}

function syncProject() {
  const url = new URL(location.href)
  if (returningToGrid) {
    returningToGrid = false
    if (en) url.searchParams.set('lang', 'en')
    else url.searchParams.delete('lang')
    history.replaceState(history.state, '', url.href)
  } else if (en !== (url.searchParams.get('lang') === 'en')) {
    en = !en
    render()
  }
  const i = projects.findIndex(project => project.slug === location.hash.slice(1))
  if (i >= 0) {
    if (!dialog.open || current !== i) openProject(i)
  } else if (dialog.open) dialog.close()
}
window.addEventListener('popstate', syncProject)
window.addEventListener('hashchange', syncProject)
dialog.addEventListener('close', () => {
  if (dialog.open) return
  document.documentElement.classList.remove('reading')
  const id = current
  current = -1
  if (projects.some(project => project.slug === location.hash.slice(1))) {
    if (history.state?.fromGrid) {
      returningToGrid = true
      history.back()
    }
    else {
      history.replaceState(null, '', '#projects')
      $('#projects').scrollIntoView()
    }
  }
  $('.card[data-id="' + id + '"]')?.focus({preventScroll:true})
})

function render() {
  const lang = en ? 'en' : 'vi'
  document.documentElement.lang = lang
  all('[data-en]').forEach(el => {
    el.dataset.vi ??= el.textContent
    el.textContent = en ? el.dataset.en : el.dataset.vi
  })
  $('#language-code').textContent = lang.toUpperCase()
  $('#language').ariaLabel = t('Chọn ngôn ngữ, Tiếng Việt|Select language, English')
  $('#detail-language').textContent = en ? 'VI' : 'EN'
  $('#detail-language').ariaLabel = t('Switch to English|Chuyển sang tiếng Việt')
  $('#close-project').ariaLabel = t('Đóng dự án|Close project')
  $('#menu').ariaLabel = t('Điều hướng|Navigation')
  $('.spin-left').ariaLabel = t('Xoay mô hình sang trái|Rotate model left')
  $('.spin-right').ariaLabel = t('Xoay mô hình sang phải|Rotate model right')
  $('.spin-home').ariaLabel = t('Đặt lại góc nhìn 3D|Reset 3D view')
  $('.spin-home').title = $('.spin-home').ariaLabel
  $('.model-stage').ariaLabel = t('Mô hình xe container. Kéo ngang hoặc dùng phím mũi tên để xoay.|Container truck. Drag horizontally or use arrow keys to turn.')
  $('.filters').ariaLabel = t('Lọc dự án|Filter projects')
  $('#grid').innerHTML = projects.map(card).join('')
  $('#matches').textContent = all('.card').length + t(' dự án| projects')
  $('.print').innerHTML = projects.map((_, i) => '<article>' + detail(i, true) + '</article>').join('')
  $('#skill-list').innerHTML = skills.map(([a,b]) =>
    `<div><strong>${t(a)}</strong>${t(b)}</div>`
  ).join('')
  $('#contact-links').innerHTML = `<a href="mailto:${email}">${email}</a><button class="icon-button" data-copy="mail" aria-label="${t('Sao chép email|Copy email')}">${icon('copy')}</button>`
}

function setLanguage(english) {
  en = english
  const url = new URL(location.href)
  if (en) url.searchParams.set('lang', 'en')
  else url.searchParams.delete('lang')
  history.replaceState(history.state, '', url.href)
  render()
  if (dialog.open) openProject(current)
}
function setMenu(open) {
  nav.classList.toggle('open', open)
  $('#menu').ariaExpanded = String(open)
  if (open) nav.querySelector('a').focus()
}
function setLanguages(open) {
  languages.hidden = !open
  $('#language').ariaExpanded = String(open)
  if (open) languages.querySelector('button').focus()
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || dialog.open) return
  if (!languages.hidden) {
    setLanguages(false)
    $('#language').focus()
  }
  if (nav.classList.contains('open')) {
    setMenu(false)
    $('#menu').focus()
  }
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('#languages,#language')) setLanguages(false)
  if (!event.target.closest('#nav,#menu')) setMenu(false)
})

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

document.addEventListener('click', event => {
  const button = event.target.closest('button')
  setLanguages(button === $('#language') && languages.hidden)
  setMenu(button === $('#menu') && !nav.classList.contains('open'))
  if (button?.parentElement === languages) {
    setLanguage(button.value === 'en')
    $('#language').focus()
  }
  if (button === $('#detail-language')) setLanguage(!en)
  if (button?.closest('.filters')) {
    filter = button.value
    all('.filters button').forEach(x => x.setAttribute('aria-pressed', x === button))
    render()
  }
  if (button?.matches('.card')) {
    const i = Number(button.dataset.id)
    if (projects[i].slug) history.pushState({fromGrid:true}, '', '#' + projects[i].slug)
    openProject(i)
  }
  if (button?.dataset.copy) copyValue(button)
  if (button === $('#close-project') || event.target === dialog) dialog.close()
  if (event.target.closest('.resume')) {
    event.preventDefault()
    window.print()
  }
  if (event.target.closest('.buttons a[href="#projects"]') && filter !== 'all') $('.filters button[value="all"]').click()
})

function indicateSection() {
  const links = [...nav.querySelectorAll('a')]
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3
  const active = atEnd ? links.at(-1) : links.filter(a => $(a.hash).getBoundingClientRect().top <= 110).pop() || links[0]
  links.forEach(a => {
    if (a === active) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', indicateSection, {passive:true})
window.addEventListener('resize', indicateSection)
render()
syncProject()
indicateSection()

// Keep the text on a steady plane. Only the artwork follows the pointer.
$('#grid').addEventListener('pointermove', e => {
  const item = e.target.closest('.project-item')
  if (!tilt.matches || !item || e.pointerType !== 'mouse') return
  const rect = item.getBoundingClientRect()
  const x = (e.clientX-rect.left)/rect.width - .5
  const y = (e.clientY-rect.top)/rect.height - .5
  item.style.setProperty('--tiltX', (-y*7).toFixed(2)+'deg')
  item.style.setProperty('--tiltY', (x*9).toFixed(2)+'deg')
  item.style.setProperty('--slideX', (x*13).toFixed(2)+'px')
  item.style.setProperty('--slideY', (y*9).toFixed(2)+'px')
})

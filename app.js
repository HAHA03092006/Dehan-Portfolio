const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
let en = false
let filter = 'all'
const t = text => text.split('|')[Number(en)] || text.split('|')[0]

const paths={folder:'M2 6h8l2 2h10v12H2Z',
  download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
  mail:'M2 5h20v14H2ZM2 6l10 7L22 6',
  menu:'M2 5h20M2 12h20M2 19h20',
  close:'M5 5l14 14M5 19 19 5',
  chevron:'M6 9l6 6 6-6',
  globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2'}
all('[data-icon]').forEach(x=>x.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[x.dataset.icon]+'"/></svg>')
$('#contact-links').innerHTML='<a href="mailto:'+email+'">'+email+'</a>'
$('#projects').insertAdjacentHTML('beforeend',
  '<div class="print"></div>')

function detail(i, print = false) {
  const { title, overview, heading, examples, conclusion, repository, diagrams } = projects[i]
  const rows = examples.map(([label, value]) => print
    ? `<p><b>${t(label)}</b> — ${t(value)}</p>`
    : `<details><summary>${t(label)}</summary><p>${t(value)}</p></details>`
  ).join('')
  const link = repository
    ? `<a href="${gh}${repository}" target="_blank" rel="noopener">${t('Xem dự án trên GitHub|See project on GitHub')}</a>`
    : ''
  const images = print ? '' : diagrams.map(name => {
    const label = name === 'bpmn' ? 'BPMN 2.0' : t('Kiến trúc hệ thống|System architecture')
    const src = 'assets/' + name + '.webp'
    return `<h3>${label}</h3><a target="_blank" rel="noopener" href="${src}"><img alt="${label}" src="${src}"></a>`
  }).join('')
  return `<h2 id="${print ? 'p' + i : 'detail-title'}">${t(title)}</h2>
    <p>${t(overview)}</p><h3>${t(heading)}</h3>${rows}
    <p>${t(conclusion)}</p>${link}${images}`
}

function card(project, i) {
  const { category, cover, position, coverSize, tags, title, question } = project
  if (filter !== 'all' && category !== filter) return ''
  return `<button class="card" data-id="${i}">
    <span class="photo" style="background-image:url(assets/${cover}.webp);background-position:${position};background-size:${coverSize}"></span>
    <small>${t(tags)}</small><h3>${t(title)}</h3><p>${t(question)}</p>
  </button>`
}

function render() {
  document.documentElement.lang = en ? 'en' : 'vi'
  all('[data-en]').forEach(x => {
    x.dataset.vi ??= x.textContent
    x.textContent = en ? x.dataset.en : x.dataset.vi
  })
  $('#language-code').textContent = en ? 'EN' : 'VI'
  $('#close-project').ariaLabel = t('Đóng|Close')
  $('#menu').ariaLabel = 'Menu'
  $('#grid').innerHTML = projects.map(card).join('')
  $('.print').innerHTML = projects.map((_, i) => '<article>' + detail(i, true) + '</article>').join('')
  $('#skill-list').innerHTML = skills.map(([a,b]) =>
    `<div><strong>${t(a)}</strong>${t(b)}</div>`
  ).join('')
}

document.onclick = event => {
  const button = event.target.closest('button')
  const languages = $('.language-list')
  languages.hidden = button !== $('#language') || !languages.hidden
  if (button?.parentElement === languages) {
    en = button.value === 'en'
    render()
  }
  const menuOpen = button === $('#menu') && !$('nav').classList.contains('open')
  $('nav').classList.toggle('open', menuOpen)
  $('#menu').ariaExpanded = menuOpen
  if (button?.closest('.filters')) {
    filter = button.value
    all('.filters button').forEach(x => x.setAttribute('aria-pressed', x === button))
    render()
  }
  if (button?.matches('.card')) {
    const i = Number(button.dataset.id)
    $('#detail').innerHTML = detail(i)
    $('#detail-type').textContent = t(projects[i].tags)
    $('#project').showModal()
    $('#project').scrollTop = 0
  }
  if (button === $('#close-project') || event.target === $('#project')) $('#project').close()
  if (event.target.closest('.resume')) {
    event.preventDefault()
    window.print()
  }
}
render()

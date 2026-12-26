const english = new URLSearchParams(location.search).get('lang') === 'en'
const $ = id => document.getElementById(id)
const lang = $('lang')
if (english) {
  document.documentElement.lang = 'en'
  document.querySelectorAll('[data-en]').forEach(el => el.textContent = el.dataset.en)
  lang.textContent = 'VI'
  lang.setAttribute('aria-label','Chuyển sang tiếng Việt')
  lang.lang = 'vi'
  $('author').href = 'https://haha03092006.github.io/Dehan-Portfolio/?lang=en#projects'
  document.querySelector('figure img').alt = 'Review queue and order detail in the Vietnamese demo'
}
// Derived from insights/data/summary.csv, no state reservation. Each day uses floor(n × rate).
const evidence = {
  5: [938,151,35,39.28497801616479],
  10: [1925,250,63,80.52396901707105],
  20: [3889,373,96,162.49987625043326]
}
const num = (n,digits=0) => n.toLocaleString(english ? 'en-US' : 'vi-VN', {minimumFractionDigits:digits,maximumFractionDigits:digits})
const buttons = [...$('rates').children]
function update(rate) {
  const [slots,found,near,random] = evidence[rate]
  for (const button of buttons) button.setAttribute('aria-pressed',parseInt(button.textContent)===rate)
  $('found').textContent=found
  $('slots').textContent=num(slots)
  $('recall').textContent=num(100*found/820,2)+'%'
  $('precision').textContent=num(100*found/slots,2)+'%'
  $('delta').textContent=english
    ? `At ${rate}%, ShipSense found ${found-near} more late orders with the same ${num(slots)} reviews. It still missed ${820-found}.`
    : `Ở mức ${rate}%, với cùng ${num(slots)} lượt, ShipSense tìm thêm ${found-near} đơn trễ và vẫn bỏ sót ${820-found} đơn trễ.`
  const bars=[['ShipSense',found,0],[english?'Random selection':'Chọn ngẫu nhiên',random,1],[english?'Earliest due date':'Hạn gần nhất',near,0]]
  $('graph').innerHTML=bars.map(([key,n,d])=>`<div class="row"><div>${key} <b>${num(n,d)}</b></div><div class="track"><span style="width:${100*n/400}%"></span></div></div>`).join('')
}
const rate=Number(new URLSearchParams(location.search).get('rate'))
update(Object.hasOwn(evidence,rate) ? rate : 10)
function syncLink() {
  const p=new URLSearchParams()
  if(!english) p.set('lang','en')
  p.set('rate',parseInt(buttons.find(b=>b.getAttribute('aria-pressed')==='true').textContent))
  lang.href='?'+p.toString()+location.hash
}
for(const b of buttons)b.addEventListener('click',()=>{update(parseInt(b.textContent));syncLink()})
window.addEventListener('hashchange',syncLink)
syncLink()

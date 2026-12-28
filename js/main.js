const farm = document.getElementById('farm');

// 拉桿：一條線，頂部是小屋、底部是信箱，中間一個節點是一個作品
function showStops(text) {
  const stop = (kind, target, name, picture) => `
    <a class="${kind}" href="#${target}" aria-label="${name}">${picture ? `<span class="art" data-art="${picture}"></span>` : ''}</a>`;
  const nav = document.getElementById('stops');
  nav.setAttribute('aria-label', text.stopsLabel);
  nav.innerHTML = [
    stop('house', 'top', text.top, 'house'),
    ...text.works.map(work => stop('node', `work-${work.image}`, work.name)),
    stop('letter', 'contact', text.bottom, 'mailbox'),
    '<div id="walker" data-art="walkers"></div>',
    '<svg id="mail" viewBox="0 0 24 17" aria-hidden="true"><path fill="#fffdf6" stroke="#c99660" d="M1 1h22v15H1z"/><path fill="none" stroke="#c99660" d="M1 1l11 9L23 1"/><path fill="#d5533f" d="M10 7h4v4h-4z"/></svg>',
  ].join('');
  dressStops();
  document.dispatchEvent(new Event('stops-shown'));
}

function showPage(text) {
  document.title = text.title;
  document.getElementById('intro').innerHTML = text.intro.map(line => `<span>${line.replaceAll('，', '，<wbr>')}</span>`).join('');
  document.getElementById('about-text').innerHTML = text.about.map(p => `<p>${p}</p>`).join('');
  document.getElementById('work-list').innerHTML = text.works.map(work => card(work, text)).join('');
  // 最後一個作品下面接「看更多作品」
  document.querySelector('.work:last-child').insertAdjacentHTML('beforeend', `<a class="button more" href="more.html">${text.seeMore}</a>`);
  showStops(text);
  farm.setAttribute('aria-label', text.farmLabel);
}

function showNight(night) {
  dressStops(drawFarm(farm, night));
}

showLanguage();
showMode();

const page = document.documentElement;
const farm = document.getElementById('farm');
const languageButton = document.getElementById('language');
const modeButton = document.getElementById('mode');

// 會動的畫面另有一張靜止圖，給系統設定「減少動態效果」的人看
const picture = (work, text) => `
    <picture>
      ${work.animated ? `<source media="(prefers-reduced-motion: reduce)" srcset="images/${work.image}-still.webp">` : ''}
      <img src="images/${work.image}.webp" width="960" height="540" loading="lazy" alt="${work.name} ${text.imageLabel}">
    </picture>`;

// 外層的 .work 在手機上佔一整個畫面
const card = (work, text) => `
  <div class="work" id="work-${work.image}">
    <article>
      ${picture(work, text)}
      <div class="work-text">
        <p class="made ${work.made}">${text[work.made]}</p>
        <h3>${work.name}</h3>
        <p>${work.text}</p>
        <p class="work-links">
          ${['online', 'download', 'video', 'source'].filter(key => work[key]).map(key => `<a href="${work[key]}">${text[key]}</a>`).join('')}
          ${work.soon ? `<span>${text.soon}</span>` : ''}
        </p>
        <ul class="tags">${work.tech.map(name => `<li>${name}</li>`).join('')}</ul>
      </div>
    </article>
  </div>`;

// 拉桿：電腦上一朵花是一版（兩個作品），手機上一朵花是一個作品
function showStops(text, pairs) {
  const stop = (kind, target, picture, names) => `
    <a class="${kind}" href="#${target}" aria-label="${names.join('、')}">
      <span class="names">${names.map(name => `<span>${name}</span>`).join('')}</span>
      <span class="art" data-art="${picture}"></span>
    </a>`;
  const short = work => work.short ?? work.name;
  const nav = document.getElementById('stops');
  nav.setAttribute('aria-label', text.stopsLabel);
  nav.innerHTML = [
    '<div class="road down" data-art="roadDown"></div><div class="road across" data-art="roadAcross"></div>',
    stop('house', 'top', 'house', [text.top]),
    ...pairs.map((pair, i) => stop('pair', `works-${i + 1}`, `flower${i % 3}`, pair.map(short))),
    ...text.works.map((work, i) => stop('one', `work-${work.image}`, `flower${i % 3}`, [short(work)])),
    stop('letter', 'contact', 'mailbox', [text.bottom]),
    '<div id="walker" data-art="walkers"></div>',
    '<svg id="mail" viewBox="0 0 24 17" aria-hidden="true"><path fill="#fffdf6" stroke="#c99660" d="M1 1h22v15H1z"/><path fill="none" stroke="#c99660" d="M1 1l11 9L23 1"/><path fill="#d5533f" d="M10 7h4v4h-4z"/></svg>',
  ].join('');
  dressStops();
  document.dispatchEvent(new Event('stops-shown'));
}

function showLanguage() {
  const text = CONTENT[page.dataset.language];
  page.lang = text.htmlLang;
  document.title = text.title;
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = text[el.dataset.text];
  document.getElementById('intro').innerHTML = text.intro.map(line => `<span>${line}</span>`).join('');
  document.getElementById('about-text').innerHTML = text.about.map(p => `<p>${p}</p>`).join('');
  // 兩個作品一版
  const pairs = text.works.flatMap((work, i) => i % 2 ? [] : [text.works.slice(i, i + 2)]);
  document.getElementById('work-list').innerHTML = pairs.map((pair, i) => `
    <div class="panel" id="works-${i + 1}">${pair.map(work => card(work, text)).join('')}</div>`).join('');
  showStops(text, pairs);
  farm.setAttribute('aria-label', text.farmLabel);
  languageButton.setAttribute('aria-label', text.switchLanguage);
  languageButton.title = text.switchLanguage;
  modeButton.setAttribute('aria-label', text.modeLabel);
  modeButton.title = text.modeLabel;
}

function showMode() {
  const night = page.dataset.mode === 'night';
  modeButton.setAttribute('aria-checked', night);
  dressStops(drawFarm(farm, night));
}

languageButton.addEventListener('click', () => {
  page.dataset.language = page.dataset.language === 'zh' ? 'en' : 'zh';
  settings.save('language', page.dataset.language);
  showLanguage();
});

modeButton.addEventListener('click', () => {
  page.dataset.mode = page.dataset.mode === 'night' ? 'day' : 'night';
  settings.save('mode', page.dataset.mode);
  showMode();
});

showLanguage();
showMode();

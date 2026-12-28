// 首頁和「更多作品」共用：作品的樣子，以及語言和日夜兩個按鈕。
// 每個頁面自己的內容寫在 showPage(text) 和 showNight(night)
const page = document.documentElement;
const languageButton = document.getElementById('language');
const modeButton = document.getElementById('mode');

// 會動的畫面另有一張靜止圖，給系統設定「減少動態效果」的人看
const picture = (work, text) => `
    <picture>
      ${work.animated ? `<source media="(prefers-reduced-motion: reduce)" srcset="images/${work.image}-still.webp">` : ''}
      <img src="images/${work.image}.webp" width="960" height="540" loading="lazy" alt="${work.name} ${text.imageLabel}">
    </picture>`;

// 外層的 .work 佔一整個畫面
const card = (work, text) => `
  <div class="work" id="work-${work.image}">
    <article>
      ${picture(work, text)}
      <div class="work-text">
        <h3>${work.name.split(' ').map(word => `<span>${word}</span>`).join(' ')}</h3>
        <p>${work.text}</p>
        <p class="work-links">
          ${['online', 'download', 'video', 'source'].filter(key => work[key]).map(key => `<a href="${work[key]}">${text[key]}</a>`).join('')}
          ${work.soon ? `<span>${text.soon}</span>` : ''}
        </p>
        <ul class="tags">${work.tech.map(name => `<li>${name}</li>`).join('')}</ul>
      </div>
    </article>
  </div>`;

function showLanguage() {
  const text = CONTENT[page.dataset.language];
  page.lang = text.htmlLang;
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = text[el.dataset.text];
  languageButton.setAttribute('aria-label', text.switchLanguage);
  languageButton.title = text.switchLanguage;
  modeButton.setAttribute('aria-label', text.modeLabel);
  modeButton.title = text.modeLabel;
  showPage(text);
}

function showMode() {
  const night = page.dataset.mode === 'night';
  modeButton.setAttribute('aria-checked', night);
  showNight(night);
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

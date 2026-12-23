const text = CONTENT.zh;

for (const el of document.querySelectorAll('[data-text]')) el.textContent = text[el.dataset.text];

document.getElementById('about-text').innerHTML = text.about.map(p => `<p>${p}</p>`).join('');

// 會動的畫面另有一張靜止圖，給系統設定「減少動態效果」的人看
const picture = work => `
    <picture>
      ${work.animated ? `<source media="(prefers-reduced-motion: reduce)" srcset="images/${work.image}-still.webp">` : ''}
      <img src="images/${work.image}.webp" width="960" height="540" loading="lazy" alt="${work.name} ${text.imageLabel}">
    </picture>`;

document.getElementById('work-list').innerHTML = text.works.map(work => `
  <article>
    ${picture(work)}
    <h3>${work.name}</h3>
    <p>${work.text}</p>
    <p class="work-links">
      ${['download', 'video', 'source'].filter(key => work[key]).map(key => `<a href="${work[key]}">${text[key]}</a>`).join('')}
    </p>
    <ul class="tags">${work.tech.map(name => `<li>${name}</li>`).join('')}</ul>
  </article>`).join('');

drawFarm(document.getElementById('farm'), text.farmLabel);

// 柔順地捲到指定區塊：像彈簧一樣稍微超過，再彈回來
const main = document.querySelector('main');
let frame;

function stopScroll() {
  cancelAnimationFrame(frame);
  main.style.transform = '';
}

function springTo(section) {
  stopScroll();
  const bottom = document.documentElement.scrollHeight - innerHeight;
  const start = scrollY;
  const box = section.getBoundingClientRect();
  // 作品停在畫面中間，其他區塊對齊最上面
  const space = section.matches('article') ? Math.max(16, (innerHeight - box.height) / 2) : 0;
  const end = Math.min(start + box.top - space, bottom);
  const distance = end - start;
  if (Math.abs(distance) < 1) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scrollTo(0, end);

  // 不管捲多遠，都只超過約 32px
  const overshoot = Math.log(Math.min(.15, 32 / Math.abs(distance)));
  const damping = -overshoot / Math.hypot(Math.PI, overshoot);
  const speed = 6.5;
  const wave = speed * Math.sqrt(1 - damping ** 2);
  let began;

  frame = requestAnimationFrame(function step(now) {
    began ??= now;
    const t = (now - began) / 1000;
    const left = Math.exp(-damping * speed * t) * (Math.cos(wave * t) + damping * speed / wave * Math.sin(wave * t));
    if (t > 1.6) {
      main.style.transform = '';
      return scrollTo(0, end);
    }
    const y = end - distance * left;
    scrollTo(0, y);
    // 頁面已經到頂或到底、不能再捲時，改成移動內容來做出回彈
    const beyond = y - Math.max(0, Math.min(y, bottom));
    main.style.transform = beyond ? `translateY(${-beyond}px)` : '';
    frame = requestAnimationFrame(step);
  });
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  event.preventDefault();
  springTo(document.querySelector(link.hash));
});
// 點選桿上標出現在看到哪個作品
function markWork() {
  const middle = innerHeight / 2;
  const away = article => {
    const box = article.getBoundingClientRect();
    return Math.abs((box.top + box.bottom) / 2 - middle);
  };
  const now = [...document.querySelectorAll('article')].reduce((a, b) => away(b) < away(a) ? b : a);
  for (const link of document.querySelectorAll('#work-nav a')) {
    if (link.hash === `#${now.id}`) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', markWork, { passive: true });
addEventListener('resize', markWork);
document.addEventListener('works-shown', markWork);
markWork();
// 離開最上面以後才出現返回頂部的按鈕；手機上往下讀時先收起來，不擋到內容
let lastY = scrollY;
function showTopButton() {
  const atBottom = scrollY > document.documentElement.scrollHeight - innerHeight - 20;
  const reading = matchMedia('(max-width: 640px)').matches && scrollY >= lastY && !atBottom;
  document.getElementById('back-to-top').classList.toggle('show', scrollY > 300 && !reading);
  lastY = scrollY;
}
addEventListener('scroll', showTopButton, { passive: true });
showTopButton();
// 捲到一半時，使用者自己捲動就停下來
for (const type of ['wheel', 'touchstart', 'keydown']) addEventListener(type, stopScroll, { passive: true });

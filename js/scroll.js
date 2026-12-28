// 柔順地捲到指定區塊：像彈簧一樣稍微超過，再彈回來
const main = document.querySelector('main');
let frame;

function stopScroll() {
  cancelAnimationFrame(frame);
  main.style.transform = '';
  document.documentElement.classList.remove('gliding');
}

function springTo(section, speed = 6.5) {
  stopScroll();
  const bottom = document.documentElement.scrollHeight - innerHeight;
  const start = scrollY;
  const end = Math.min(start + section.getBoundingClientRect().top, bottom);
  const distance = end - start;
  if (Math.abs(distance) < 1) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scrollTo(0, end);

  // 不管捲多遠，都只超過約 32px
  const overshoot = Math.log(Math.min(.15, 32 / Math.abs(distance)));
  const damping = -overshoot / Math.hypot(Math.PI, overshoot);
  const wave = speed * Math.sqrt(1 - damping ** 2);
  let began;
  document.documentElement.classList.add('gliding');

  frame = requestAnimationFrame(function step(now) {
    began ??= now;
    const t = (now - began) / 1000;
    const left = Math.exp(-damping * speed * t) * (Math.cos(wave * t) + damping * speed / wave * Math.sin(wave * t));
    if (t * speed > 10.4) {
      scrollTo(0, end);
      return stopScroll();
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
// 在拉桿上標出現在看到哪一版；手機和電腦顯示的按鈕不同，只看有顯示的
function markStop(event) {
  const links = [...document.querySelectorAll('#stops a')].filter(link => link.offsetParent);
  // 信件連到聯絡木牌，但整個「關於我」都算到底了
  const area = link => document.querySelector(link.hash === '#contact' ? '#about' : link.hash);
  const now = links.findLast(link => area(link).getBoundingClientRect().top <= innerHeight / 2) ?? links[0];
  if (!now.hasAttribute('aria-current')) walkTo(now, event?.type !== 'scroll');
  for (const link of document.querySelectorAll('#stops a')) {
    if (link === now) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', markStop, { passive: true });
addEventListener('resize', () => {
  markStop();
  walkTo(document.querySelector('#stops [aria-current]'), true);
});
document.addEventListener('stops-shown', markStop);
markStop();
// 電腦上滾輪滾一次、按一次上下鍵，就跳到上一版或下一版
let quietUntil = 0, lastWheel = 0;
function turnPage(way) {
  const links = [...document.querySelectorAll('#stops a')].filter(link => link.offsetParent);
  const next = links[links.findIndex(link => link.hasAttribute('aria-current')) + way];
  if (next) springTo(document.querySelector(next.hash), 15);
  quietUntil = performance.now() + 650;
}
// 有一版比畫面高時（視窗很矮），照平常的方式捲，才不會看不到
const byPage = () => matchMedia('(min-width: 1201px)').matches
  && [...document.querySelectorAll('.hero, .panel, #about')].every(page => page.offsetHeight < innerHeight + 40);

addEventListener('wheel', event => {
  if (event.ctrlKey || !event.deltaY) return;
  if (!byPage()) return stopScroll();
  event.preventDefault();
  const now = performance.now(), idle = now - lastWheel > 150;
  lastWheel = now;
  // 觸控板放手後還會送出一串越來越小的滾動，不能算成下一次
  if (now > quietUntil && (idle || Math.abs(event.deltaY) >= 100)) turnPage(Math.sign(event.deltaY));
}, { passive: false });
addEventListener('keydown', event => {
  const way = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key];
  if (!way || !byPage()) return stopScroll();
  event.preventDefault();
  if (performance.now() > quietUntil) turnPage(way);
});
addEventListener('touchstart', stopScroll, { passive: true });

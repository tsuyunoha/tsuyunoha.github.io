// 柔順地捲到指定區塊：像彈簧一樣稍微超過，再彈回來
const main = document.querySelector('main');
let frame;

function stopScroll() {
  cancelAnimationFrame(frame);
  main.style.transform = '';
  document.documentElement.classList.remove('gliding');
}

function springTo(section) {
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
  const speed = 6.5;
  const wave = speed * Math.sqrt(1 - damping ** 2);
  let began;
  document.documentElement.classList.add('gliding');

  frame = requestAnimationFrame(function step(now) {
    began ??= now;
    const t = (now - began) / 1000;
    const left = Math.exp(-damping * speed * t) * (Math.cos(wave * t) + damping * speed / wave * Math.sin(wave * t));
    if (t > 1.6) {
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
function markStop() {
  const links = [...document.querySelectorAll('#stops a')].filter(link => link.offsetParent);
  // 信件連到聯絡木牌，但整個「關於我」都算到底了
  const area = link => document.querySelector(link.hash === '#contact' ? '#about' : link.hash);
  const now = links.findLast(link => area(link).getBoundingClientRect().top <= innerHeight / 2) ?? links[0];
  for (const link of document.querySelectorAll('#stops a')) {
    if (link === now) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', markStop, { passive: true });
addEventListener('resize', markStop);
document.addEventListener('stops-shown', markStop);
markStop();
// 捲到一半時，使用者自己捲動就停下來
for (const type of ['wheel', 'touchstart', 'keydown']) addEventListener(type, stopScroll, { passive: true });

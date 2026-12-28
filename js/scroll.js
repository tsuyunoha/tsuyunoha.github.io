// 捲到指定區塊：稍微超過，彈回來一次就停好
const main = document.querySelector('main');
const GLIDE = 520, BACK = 280; // 滑過去和彈回來的時間（毫秒）
let frame, landing;

function stopScroll() {
  cancelAnimationFrame(frame);
  clearTimeout(landing);
  landing = 0;
  main.style.transform = '';
  document.documentElement.classList.remove('gliding');
}

// 瀏覽器自己滑的時候，停下來一小段時間就算到了
function landAfter(time) {
  clearTimeout(landing);
  landing = setTimeout(() => {
    stopScroll();
    markStop();
  }, time);
}

function springTo(section) {
  stopScroll();
  const bottom = document.documentElement.scrollHeight - innerHeight;
  const start = scrollY;
  const end = Math.min(start + section.getBoundingClientRect().top, bottom);
  const distance = end - start;
  if (Math.abs(distance) < 1) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scrollTo(0, end);

  // 先滑過頭最多 32px，再回到定位
  const past = Math.sign(distance) * Math.min(32, Math.abs(distance) * .15);
  const ease = t => (1 - Math.cos(Math.PI * t)) / 2;
  let began;
  markStop(null, distance); // 小雞和畫面同時出發
  document.documentElement.classList.add('gliding');

  // 手機和平板會自動對齊每一版，自己一格一格捲會被拉回去，所以交給瀏覽器滑
  if (matchMedia('(max-width: 1200px)').matches) {
    landAfter(1000);
    return scrollTo({ top: end, behavior: 'smooth' });
  }

  frame = requestAnimationFrame(function step(now) {
    began ??= now;
    const t = now - began;
    if (t >= GLIDE + BACK) {
      scrollTo(0, end);
      return stopScroll();
    }
    const y = t < GLIDE ? start + (distance + past) * ease(t / GLIDE) : end + past * (1 - ease((t - GLIDE) / BACK));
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
// 信件連到聯絡木牌，但整個「關於我」都算到底了
const area = link => document.querySelector(link.hash === '#contact' ? '#about' : link.hash);

// 在拉桿上標出現在看到哪一版；手機和電腦顯示的按鈕不同，只看有顯示的
// ahead 是正要捲過去的距離，讓小雞先知道目的地
function markStop(event, ahead = 0) {
  if (document.documentElement.classList.contains('gliding')) return;
  const links = [...document.querySelectorAll('#stops a')].filter(link => link.offsetParent);
  const now = links.findLast(link => area(link).getBoundingClientRect().top - ahead <= innerHeight / 2) ?? links[0];
  if (!now.hasAttribute('aria-current')) walkTo(now, !ahead && event?.type !== 'scroll');
  for (const link of document.querySelectorAll('#stops a')) {
    if (link === now) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', event => {
  if (landing && document.documentElement.classList.contains('gliding')) landAfter(150);
  markStop(event);
}, { passive: true });
addEventListener('resize', () => {
  markStop();
  walkTo(document.querySelector('#stops [aria-current]'), true);
});
document.addEventListener('stops-shown', markStop);
// 從「更多作品」回來時，直接到網址指定的地方
document.getElementById(location.hash.slice(1))?.scrollIntoView();
markStop();
// 滾輪滾一次、按一次上下鍵，就和點拉桿一樣換到上一版或下一版
let quietUntil = 0, lastWheel = 0;
function turnPage(way) {
  const links = [...document.querySelectorAll('#stops a')].filter(link => link.offsetParent);
  const i = links.findIndex(link => link.hasAttribute('aria-current'));
  const { top, bottom } = area(links[i]).getBoundingClientRect();
  // 這一版比畫面高、還沒看完時，照平常的方式捲
  if (way > 0 ? top <= 40 && bottom > innerHeight + 40 : top < -40 && bottom - top > innerHeight + 40) return false;
  const next = (way > 0 ? top > 40 : top < -40) ? links[i] : links[i + way];
  if (next) springTo(area(next));
  quietUntil = performance.now() + GLIDE + 80;
  return true;
}

addEventListener('wheel', event => {
  if (event.ctrlKey || !event.deltaY) return;
  const now = performance.now(), idle = now - lastWheel > 150;
  lastWheel = now;
  // 觸控板放手後還會送出一串越來越小的滾動，不能算成下一次
  if (now < quietUntil || !(idle || Math.abs(event.deltaY) >= 100)) return event.preventDefault();
  if (turnPage(Math.sign(event.deltaY))) event.preventDefault();
  else stopScroll();
}, { passive: false });
addEventListener('keydown', event => {
  const way = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key];
  if (way && (performance.now() < quietUntil || turnPage(way))) event.preventDefault();
  else stopScroll();
});
addEventListener('touchstart', stopScroll, { passive: true });

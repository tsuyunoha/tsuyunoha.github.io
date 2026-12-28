// 拉桿上的小雞：沿著線走到現在看的地方，到頂部就回家，到底部就寄信
const stops = document.getElementById('stops');
let art;      // 牧場風格的小圖，日夜各一套，由 drawFarm 畫好
let trip = 0; // 每次出發加一，舊的行程看到數字變了就停下來

function dressStops(newArt = art) {
  art = newArt;
  if (!art) return;
  for (const spot of stops.querySelectorAll('[data-art]')) spot.innerHTML = art[spot.dataset.art];
}

function walkTo(link, atOnce) {
  const mine = ++trip;
  const walker = document.getElementById('walker');
  const still = atOnce || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const base = stops.getBoundingClientRect();
  const wide = base.height > base.width;
  const now = () => new DOMMatrix(getComputedStyle(walker).transform);
  const wait = time => new Promise(done => setTimeout(done, still ? 0 : time));
  // 小圖上某一點的位置，例如門口、投信口
  const spot = (box, name) => {
    const svg = box.querySelector('svg'), at = svg.getBoundingClientRect(), [x, y] = svg.dataset[name].split(',');
    return [at.left - base.left + at.width * x, at.top - base.top + at.height * y];
  };
  // 小雞在線上停的位置：小屋的門前、節點上、信箱的前面，不擋住圖
  const road = to => {
    const box = to.getBoundingClientRect(), x = box.left - base.left, y = box.top - base.top;
    if (!wide) return [to.matches('.letter') ? x - 8 : x + box.width / 2, y + box.height / 2 + 16];
    return [base.width / 2, to.matches('.house') ? y + box.height + 16 : to.matches('.letter') ? y : y + box.height / 2 + 16];
  };
  const go = async ([x, y], size = 1) => {
    const from = now(), far = Math.hypot(x - from.e, y - from.f);
    for (const old of walker.getAnimations()) old.cancel();
    walker.dataset.face = wide ? (y < from.f - 1 ? 'back' : 'front') : (x < from.e - 1 ? 'left' : 'front');
    walker.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    if (still || far < 1) return;
    walker.classList.add('walking');
    await walker.animate([{ transform: from.toString() }, {}], { duration: Math.min(1100, 200 + far * 6) }).finished.catch(() => {});
    if (mine === trip) walker.classList.remove('walking');
  };
  const late = () => mine !== trip;

  return (async () => {
    const house = stops.querySelector('.house'), letter = stops.querySelector('.letter');
    stops.classList.remove('posted', 'posting');
    walker.classList.remove('happy');
    if (stops.classList.contains('home') && link !== house) {
      stops.classList.remove('home');
      stops.classList.add('open');
      await wait(150);
      if (late()) return;
    }
    if (link !== house || !stops.classList.contains('home')) {
      await go(road(link));
      if (late()) return;
    }
    stops.classList.toggle('open', link === house);
    if (link === house) {
      await go(spot(house, 'door'), .55);
      if (late()) return;
      stops.classList.add('home');
      stops.classList.remove('open');
    } else if (link === letter) {
      const mail = document.getElementById('mail'), [x, y] = road(link), [a, b] = spot(letter, 'slot');
      stops.classList.add('posting');
      if (!still) await mail.animate([
        { transform: `translate(${x}px, ${y - 24}px) scale(.4)`, opacity: 0 },
        { transform: `translate(${wide ? x + 34 : (x + a) / 2}px, ${Math.min(y, b) - 44}px) rotate(200deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${a}px, ${b}px) rotate(360deg) scale(.5)`, opacity: 1 },
      ], { duration: 800, easing: 'ease-in-out' }).finished;
      if (late()) return;
      stops.classList.replace('posting', 'posted');
      walker.classList.add('happy');
    } else {
      walker.classList.add('happy');
    }
  })();
}

// 方塊牧場：所有東西都由方塊組成，用等角投影畫成 SVG。
function drawFarm(svg, night) {
  const W = 24, H = 12, Z = 26; // 一格方塊的半寬、半高、高度
  const point = (x, y, z) => `${((x - y) * W).toFixed(1)},${((x + y) * H - z * Z).toFixed(1)}`;

  // 把顏色調亮或調暗
  const shade = (hex, k) => '#' + [1, 3, 5].map(i =>
    Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

  // 晚上把顏色染上一層深藍
  const tint = hex => night ? '#' + [[1, 30], [3, 44], [5, 84]].map(([i, blue]) =>
    Math.round(parseInt(hex.slice(i, i + 2), 16) * .62 + blue * .38).toString(16).padStart(2, '0')).join('') : hex;

  const face = (points, color) => `<path d="M${points.join('L')}z" fill="${color}" stroke="${color}" stroke-width=".6"/>`;

  // 方塊：[x, y, z, 寬, 深, 高, 顏色, 是否發光]
  const cube = ([x, y, z, w, d, h, c, glow]) => {
    const side = k => glow ? c : tint(shade(c, k));
    return face([point(x, y + d, z), point(x + w, y + d, z), point(x + w, y + d, z + h), point(x, y + d, z + h)], side(.87))
    + face([point(x + w, y, z), point(x + w, y + d, z), point(x + w, y + d, z + h), point(x + w, y, z + h)], side(.72))
    + face([point(x, y, z + h), point(x + w, y, z + h), point(x + w, y + d, z + h), point(x, y + d, z + h)], side(1));
  };

  // 由後往前排序，前面的才會蓋住後面的
  const behind = (a, b) => {
    const e = .001;
    return a[0] + a[3] <= b[0] + e || a[1] + a[4] <= b[1] + e || a[2] + a[5] <= b[2] + e;
  };
  const sort = (items, get) => {
    const rest = [...items], out = [];
    while (rest.length) {
      let i = rest.findIndex(a => rest.every(b => a === b || behind(get(a), get(b))));
      out.push(rest.splice(Math.max(i, 0), 1)[0]);
    }
    return out;
  };
  const move = (cubes, x, y, z = 0) => cubes.map(([a, b, c, ...rest]) => [a + x, b + y, c + z, ...rest]);
  const turn = cubes => cubes.map(([x, y, z, w, d, h, c]) => [y, x, z, d, w, h, c]);
  const bounds = cubes => {
    const low = i => Math.min(...cubes.map(c => c[i])), high = i => Math.max(...cubes.map(c => c[i] + c[i + 3]));
    return [low(0), low(1), low(2), high(0) - low(0), high(1) - low(1), high(2) - low(2)];
  };

  // 動物都面向 +x，turn 之後面向 +y
  const DARK = '#3d2b1f';
  const legs = (x1, x2, y1, y2, s, h, c) => [[x1, y1, 0, s, s, h, c], [x1, y2, 0, s, s, h, c], [x2, y1, 0, s, s, h, c], [x2, y2, 0, s, s, h, c]];
  const eyes = (x, y1, y2, z, s = .12) => [[x, y1, z, .03, s, s * 1.5, DARK], [x, y2, z, .03, s, s * 1.5, DARK]];

  const cow = [
    ...legs(.1, 1.3, .05, .7, .3, .5, '#f3ead9'),
    [0, 0, .5, .55, 1.05, .95, '#fffaf0'], [.55, 0, .5, .6, 1.05, .95, '#6b4a35'], [1.15, 0, .5, .55, 1.05, .95, '#fffaf0'],
    [1.7, .12, .85, .62, .81, .8, '#fffaf0'], [2.32, .2, .85, .16, .65, .34, '#f0b3a4'],
    [1.8, -.12, 1.35, .2, .24, .18, '#6b4a35'], [1.8, .93, 1.35, .2, .24, .18, '#6b4a35'],
    [1.9, .18, 1.65, .16, .16, .2, '#d9c08c'], [1.9, .71, 1.65, .16, .16, .2, '#d9c08c'],
    ...eyes(2.32, .2, .73, 1.3),
  ];
  const sheep = [
    ...legs(.15, .95, .1, .6, .22, .4, '#5a4636'),
    [0, 0, .4, 1.3, .95, .85, '#fdf4e2'], [.15, .12, 1.25, .95, .71, .14, '#fffaf0'],
    [1.3, .2, .7, .42, .55, .6, '#5a4636'], [1.25, .2, 1.3, .4, .55, .16, '#fffaf0'],
    [1.72, .28, 1, .03, .1, .15, '#fffaf0'], [1.72, .57, 1, .03, .1, .15, '#fffaf0'],
  ];
  const pig = [
    ...legs(.1, .9, .05, .55, .24, .28, '#dd8f86'),
    [0, 0, .28, 1.2, .85, .72, '#f2ada2'], [1.2, .08, .4, .45, .69, .62, '#f2ada2'],
    [1.65, .25, .48, .12, .35, .24, '#dd8f86'], [1.28, .1, 1.02, .18, .18, .15, '#dd8f86'], [1.28, .57, 1.02, .18, .18, .15, '#dd8f86'],
    ...eyes(1.65, .13, .62, .78, .1), [-.12, .37, .7, .12, .12, .12, '#dd8f86'],
  ];
  const chicken = [
    [.25, .12, 0, .09, .09, .22, '#e59a35'], [.25, .39, 0, .09, .09, .22, '#e59a35'],
    [0, 0, .22, .65, .6, .5, '#fffaf0'], [-.14, .15, .5, .14, .3, .3, '#fffaf0'],
    [.4, .1, .72, .38, .4, .38, '#fffaf0'], [.78, .21, .82, .15, .18, .12, '#e59a35'],
    [.46, .22, 1.1, .26, .16, .14, '#d5533f'], ...eyes(.78, .11, .42, .94, .07),
  ];
  const chick = [
    [0, 0, .06, .36, .34, .3, '#f7cf55'], [.2, .04, .36, .24, .26, .22, '#f7cf55'], [.44, .12, .42, .08, .1, .07, '#e59a35'],
    ...eyes(.44, .05, .24, .47, .05),
  ];

  // 牧場裡的東西
  const RED = '#c4573f', ROOF = '#8a5a3b', TRIM = '#fff4dc', LAMP = '#ffd977';
  const barn = [
    [0, 0, 0, 3, 2.6, 1.9, RED],
    ...[0, 1, 2, 3].map(i => [i * .38 - .15, -.15, 1.9 + i * .34, 3.3 - i * .76, 2.9, .34, i % 2 ? ROOF : '#96643f']),
    [1, 2.6, 0, 1, .06, 1.35, TRIM], [1.12, 2.66, 0, .76, .03, 1.22, '#8f3d2c'],
    [3, .8, .7, .06, .9, .75, TRIM], [3.06, .9, .8, .03, .7, .55, night ? LAMP : '#5b4636', night],
    [2.3, 2.62, .95, .2, .18, .3, night ? LAMP : '#d9c08c', night],
  ];
  const tree = (h, c) => [
    [.6, .6, 0, .4, .4, h, '#8a5f3e'], [0, 0, h, 1.6, 1.6, .9, c], [.2, .2, h + .9, 1.2, 1.2, .6, shade(c, 1.07)], [.5, .5, h + 1.5, .6, .6, .35, shade(c, 1.13)],
  ];
  const apples = [[1.6, .3, 1.7, .08, .2, .2, '#d5533f'], [.4, 1.6, 2, .2, .08, .2, '#d5533f'], [1.1, 1.6, 1.6, .2, .08, .2, '#d5533f']];
  const hay = [[0, 0, 0, 1.1, .8, .65, '#e8c063'], [.3, -.01, 0, .1, .82, .67, '#c99a42'], [.75, -.01, 0, .1, .82, .67, '#c99a42']];
  const flower = c => [[.12, .12, 0, .06, .06, .25, '#5f8f45'], [0, 0, .25, .3, .3, .12, c], [.09, .09, .37, .12, .12, .05, '#f7cf55']];
  // 沾著露水的葉子
  const DEW = '#d9f1f6';
  const leaf = [
    [.55, .55, 0, .12, .12, .4, '#5f8f45'], [0, .3, .4, .62, .62, .12, '#86b34f'], [.62, .3, .5, .62, .62, .12, '#a3cb66'],
    [.18, .48, .52, .24, .24, .2, DEW], [.88, .44, .62, .18, .18, .15, DEW],
  ];
  const post = [[0, 0, 0, .2, .2, .95, '#b98556']];
  const railX = [[.2, .06, .3, .8, .08, .16, '#cf9d6c'], [.2, .06, .65, .8, .08, .16, '#cf9d6c']];

  // 地面：x、y 都是 0 到 SIZE，池塘挖低一點
  const SIZE = 11;
  const pond = (x, y) => (x >= 7 && x <= 9 && y >= 1 && y <= 2) || (x === 8 && y === 3);
  const path = (x, y) => (x === 2 && y >= 4 && y <= 10) || (x === 3 && y === 4);
  let ground = cube([0, 0, -1.5, SIZE, SIZE, 1.05, '#b98459']);
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) {
    const alt = (x + y) % 2;
    ground += pond(x, y) ? cube([x, y, -.45, 1, 1, .25, alt ? '#86c5d3' : '#92cedb'])
      : cube([x, y, -.45, 1, 1, .45, path(x, y) ? (alt ? '#e5cb98' : '#dfc38d') : (alt ? '#a3cb66' : '#9bc45e')]);
  }

  const things = [
    move(barn, 1, 1), move(tree(1.2, '#79a946'), 4.9, .6), move([...tree(1.2, '#86b34f'), ...apples], .5, 6.7),
    move(hay, 4.5, 3.3), move(hay, 4.6, 3.3, .65), move(leaf, 9.4, 6.2), move(leaf, 1, 8.7),
    ...[[4.3, 9.9, '#f2ada2'], [10.2, 4.5, '#fffaf0'], [6.2, 1.5, '#e98a6b'], [9.8, 8.8, '#e98a6b'], [1.2, 9.9, '#fffaf0'], [7.2, 10.1, '#fffaf0'], [6.3, 4.3, '#f2ada2']]
      .map(([x, y, c]) => move(flower(c), x, y)),
  ];
  // 柵欄在最後面，所以先畫
  const fence = [];
  for (let i = 0; i < SIZE; i++) {
    fence.push(move([...post, ...railX], i, 0), move([...post, ...turn(railX)], 0, i));
  }
  fence.push(move(post, SIZE - .2, 0), move(post, 0, SIZE - .2));

  const animals = [
    move(cow, 6.8, 5.2), move(turn(sheep), 4.2, 5.6), move(sheep, 8.3, 8.6),
    move(turn(pig), 6, 8), move(chicken, 3.7, 9), move(chick, 4.9, 9.2), move(turn(chick), 3.3, 8.2),
  ];

  const draw = cubes => sort(cubes, c => c).map(cube).join('');
  const drawAnimal = cubes => {
    const [x, y, , w, d, h] = bounds(cubes);
    const shadow = face([point(x, y, 0), point(x + w, y, 0), point(x + w, y + d, 0), point(x, y + d, 0)], tint('#7da545'));
    const area = [point(x, y, h), point(x + w, y, h), point(x + w, y, 0), point(x + w, y + d, 0), point(x, y + d, 0), point(x, y + d, h)];
    // 透明的感應區不會跟著跳，滑鼠停在邊緣才不會一直閃
    return `<g class="animal">${shadow}<g class="body">${draw(cubes)}</g>
      <path class="area" d="M${area.join('L')}z" fill="transparent"/></g>`;
  };

  // 晚上從窗戶和門燈照到草地上的光
  const light = night ? [[4.1, 1.8, 2, 1.3], [2.3, 3.7, 1.7, 1.5]].map(([x, y, w, d]) =>
    `<path d="M${[point(x, y, 0), point(x + w, y, 0), point(x + w, y + d, 0), point(x, y + d, 0)].join('L')}z" fill="${LAMP}" opacity=".3"/>`).join('') : '';

  const all = sort([...things.map(c => [c, draw]), ...animals.map(c => [c, drawAnimal])].map(([c, fn]) => ({ c, fn, b: bounds(c) })), t => t.b);
  svg.setAttribute('viewBox', '-275 -84 550 420');
  svg.innerHTML = `<path d="M-264 171L0 303l264-132-24 26L0 329l-240-132z" class="shadow"/>` + ground + light + fence.map(draw).join('') + all.map(t => t.fn(t.c)).join('');

  for (const animal of svg.querySelectorAll('.animal')) {
    const body = animal.querySelector('.body');
    const jump = () => body.classList.add('jump');
    animal.addEventListener('pointerenter', jump);
    animal.addEventListener('click', jump);
    body.addEventListener('animationend', () => body.classList.remove('jump'));
  }

  // 拉桿用的小圖，和牧場是同一套方塊。每一層是 [名稱, 方塊]，marks 是要讓小雞找得到的位置
  const sketch = (layers, marks = {}, extra = '') => {
    const cubes = layers.flatMap(([, part]) => part);
    const left = Math.min(...cubes.map(([x, y, , , d]) => (x - y - d) * W));
    const top = Math.min(...cubes.map(([x, y, z, , , h]) => (x + y) * H - (z + h) * Z));
    const wide = Math.max(...cubes.map(([x, y, , w]) => (x + w - y) * W)) - left;
    const high = Math.max(...cubes.map(([x, y, z, w, d]) => (x + w + y + d) * H - z * Z)) - top;
    const data = Object.entries(marks).map(([name, at]) => {
      const [px, py] = point(...at).split(',');
      return ` data-${name}="${(px - left) / wide},${(py - top) / high}"`;
    }).join('');
    return `<svg viewBox="${left - 1} ${top - 1} ${wide + 2} ${high + 2}" aria-hidden="true"${data}>${
      layers.map(([name, cubes]) => `<g class="${name}">${draw(cubes)}</g>`).join('')}${extra}</svg>`;
  };
  const around = cubes => cubes.map(([x, y, z, w, d, h, c]) => [-x - w, -y - d, z, w, d, h, c]);
  const walker = cubes => sketch([['foot', [cubes[0]]], ['foot', [cubes[1]]], ['bird', cubes.slice(2)]]);
  const [smokeX, smokeY] = point(2.3, .7, 4.2).split(',');
  const tiles = (count, at) => sketch([['', Array.from({ length: count }, (_, i) => at(i)).flat()]]);
  const tile = (x, y, c) => [x, y, -.3, 1, 1, .3, c];
  const dirt = i => i % 2 ? '#e5cb98' : '#dfc38d', grass = i => i % 2 ? '#a3cb66' : '#9bc45e';
  return {
    house: sketch([
      ['', [...barn.filter((_, i) => i !== 6 && i !== 8), [2.1, .5, 2.4, .4, .4, 1.5, '#8f3d2c']]],
      ['', [[1.12, 2.66, 0, .76, .02, 1.22, '#2b1d16']]],
      ['gate', [barn[6]]],
      ['', [[3.06, .9, .8, .03, .7, .55, '#5b4636']]],
      ['lit', [[3.06, .9, .8, .03, .7, .55, LAMP, true]]],
    ], { door: [1.5, 2.9, 0] }, `<g class="smoke"><rect x="${smokeX - 9}" y="${smokeY}" width="18" height="18"/><rect x="${smokeX - 7}" y="${smokeY}" width="14" height="14"/></g>`),
    mailbox: sketch([
      ['', [[.35, .3, 0, .25, .25, 1, '#8a5f3e'], [0, 0, 1, 1, .85, .75, RED], [.12, 0, 1.75, .76, .85, .18, shade(RED, 1.1)], [.15, .85, 1.35, .7, .03, .14, DARK]]],
      ['flag', [[1, .15, 1.3, .06, .12, .7, '#f7cf55'], [1, .15, 1.8, .06, .45, .25, '#f7cf55']]],
    ], { slot: [.5, .9, 1.4] }),
    ...Object.fromEntries(['#f2ada2', '#fffaf0', '#e98a6b'].map((c, i) => [`flower${i}`, sketch([['', flower(c)]])])),
    walkers: [['front', chicken], ['left', turn(chicken)], ['back', around(chicken)]].map(([face, cubes]) => `<div class="${face}">${walker(cubes)}</div>`).join(''),
    roadDown: tiles(48, i => [tile(i, i, dirt(i)), tile(i + 1, i, grass(i)), tile(i, i + 1, grass(i))]),
    roadAcross: tiles(46, i => [tile(i, -i, dirt(i)), tile(i + 1, -i, grass(i)), tile(i, -i - 1, grass(i))]),
  };
}

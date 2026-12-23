// 記住訪客選的語言和日夜；放在 <head> 先執行，畫面才不會先閃一下白天
const settings = {
  read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* 瀏覽器不允許儲存時，只在這次有效 */ }
  },
};

document.documentElement.dataset.mode = settings.read('mode')
  ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
document.documentElement.dataset.language = settings.read('language') ?? 'zh';

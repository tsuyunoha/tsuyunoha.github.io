function showPage(text) {
  document.title = `${text.moreTitle} | tsuyunoha`;
  document.getElementById('work-list').innerHTML = text.more.map(work => card(work, text)).join('');
}

function showNight() {} // 這一頁只需要換顏色，由 CSS 處理

showLanguage();
showMode();

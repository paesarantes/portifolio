// Relógio vivo sobre o relógio do wallpaper, menu Iniciar e posição dos widgets.
(() => {
  const font = { 0:'01110100011001110101110011000101110', 1:'00100011000010000100001000010001110', 2:'01110100010000100010001000100011111', 3:'11111000100010000010000011000101110', 4:'00010001100101010010111110001000010', 5:'11111100001111000001000011000101110', 6:'00110010001000011110100011000101110', 7:'11111000010001000100010000100001000', 8:'01110100011000101110100011000101110', 9:'01110100011000101111000010001001100' };
  const make = cls => { const n = document.createElement('div'); n.className = cls; desktop.append(n); return n; };
  const time = make('aero-clock'), day = make('aero-day');
  time.setAttribute('role', 'img');
  day.textContent = '★ Tenha um ótimo dia!';
  let shown;
  function tick() {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    if (now === shown) return;
    shown = now; let x = 0, dots = '';
    for (const c of now) {
      if (c === ':') { dots += `<circle cx="${x}" cy="2" r=".48"/><circle cx="${x}" cy="4" r=".48"/>`; x += 2; continue; }
      [...font[c]].forEach((on, i) => { if (on === '1') dots += `<circle cx="${x + i % 5}" cy="${Math.floor(i / 5)}" r=".48"/>`; });
      x += 6;
    }
    time.innerHTML = `<svg viewBox="-1 -1 ${x + 1} 8">${dots}</svg>`;
    time.setAttribute('aria-label', 'Agora são ' + now);
  }
  const widget = document.querySelector('.desktop-widget'), music = document.querySelector('#music');
  // Converte um ponto da imagem (3840×2016) para a tela, seguindo background-size: cover.
  function place() {
    const W = desktop.clientWidth, H = desktop.clientHeight, s = Math.max(W / 3840, H / 2016);
    const onPicture = desktop.dataset.wallpaper === 'oceano' && W >= 900;
    const put = (el, x, y, w, hh) => Object.assign(el.style, onPicture
      ? { left: (W - 3840 * s) / 2 + x * s + 'px', top: (H - 2016 * s) / 2 + y * s + 'px', width: w * s + 'px', height: hh * s + 'px', fontSize: 44 * s + 'px' }
      : { left: '', top: '', width: '', height: '', fontSize: '' });
    put(time, 2835, 150, 520, 250); put(day, 2970, 430, 560, 125);
    if (W < 900) { widget.style.top = ''; music.style.top = ''; return; }
    const top = Math.max(105, onPicture ? day.getBoundingClientRect().bottom - desktop.getBoundingClientRect().top + 8 : 200);
    widget.style.top = top + 'px';
    if (!music.style.left) {
      const mt = top + widget.offsetHeight + 10;
      music.style.top = mt + 'px';
      music.querySelector('.music-body').style.maxHeight = Math.max(150, H - mt - 100) + 'px';
    }
  }
  new MutationObserver(place).observe(desktop, { attributes: true, attributeFilter: ['data-wallpaper'] });
  addEventListener('resize', place);
  tick(); setInterval(tick, 1000); place(); setTimeout(place, 600);

  const search = document.querySelector('#sm-search');
  search.oninput = () => document.querySelectorAll('.sm-list button').forEach(b =>
    b.hidden = !b.textContent.toLowerCase().includes(search.value.trim().toLowerCase()));
  search.onkeydown = e => { if (e.key === 'Enter') document.querySelector('.sm-list button:not([hidden])')?.click(); };
  document.querySelector('#sm-off').onclick = () => location.reload();
})();

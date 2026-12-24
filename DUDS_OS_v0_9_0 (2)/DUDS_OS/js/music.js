// Player da playlist. O YouTube só é carregado quando a pessoa usa um botão.
(() => {
  const LIST = 'PLfeJ46EnYlZ0';
  const box = document.querySelector('#music'), body = box.querySelector('.music-body');
  const bar = box.querySelector('.music-bar'), play = box.querySelector('.music-play');
  const embed = box.querySelector('.music-embed'), seek = box.querySelector('.music-seek');
  const volume = box.querySelector('.music-vol input'), cover = box.querySelector('.music-cover img');
  const title = box.querySelector('#music-title'), author = box.querySelector('#music-author');
  const button = a => box.querySelector(`[data-a=${a}]`);
  let player, ready = false, loading = false;
  const playing = on => {
    box.classList.toggle('playing', on);
    play.textContent = on ? '❚❚' : '▶';
    play.setAttribute('aria-label', on ? 'Pausar playlist' : 'Tocar playlist');
  };
  function info() {
    const d = player.getVideoData();
    if (!d.video_id) return;
    title.textContent = d.title; author.textContent = d.author;
    cover.src = 'https://i.ytimg.com/vi/' + d.video_id + '/hqdefault.jpg';
  }
  function load() {
    if (loading) return;
    loading = true; embed.hidden = false;
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player('yt-player', {
        width: '100%', height: 200, host: 'https://www.youtube-nocookie.com',
        playerVars: { listType: 'playlist', list: LIST, playsinline: 1, controls: 0, rel: 0, iv_load_policy: 3, fs: 0 },
        events: {
          onReady: () => { ready = true; player.setVolume(+volume.value); player.playVideo(); body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); },
          onStateChange: e => { playing(e.data === YT.PlayerState.PLAYING); info(); },
          onError: () => { playing(false); author.textContent = 'faixa indisponível: use próxima'; }
        }
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { loading = false; s.remove(); author.textContent = 'não foi possível carregar o YouTube'; };
    document.head.append(s);
  }
  function bubbles() {
    for (let i = 0; i < 6; i++) {
      const b = document.createElement('em');
      b.style.setProperty('--x', (Math.random() * 90 - 45) + 'px'); b.style.animationDelay = i * 60 + 'ms';
      play.parentElement.append(b); setTimeout(() => b.remove(), 1600);
    }
  }
  play.onclick = () => {
    bubbles();
    if (!ready) return load();
    box.classList.contains('playing') ? player.pauseVideo() : player.playVideo();
  };
  button('prev').onclick = () => ready ? player.previousVideo() : load();
  button('next').onclick = () => ready ? player.nextVideo() : load();
  for (const [name, method] of [['shuffle', 'setShuffle'], ['loop', 'setLoop']]) button(name).onclick = e => {
    if (!ready) return load();
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', on); player[method](on);
  };
  seek.oninput = () => ready && player.seekTo(player.getDuration() * seek.value / 100, true);
  volume.oninput = () => ready && player.setVolume(+volume.value);
  setInterval(() => {
    const t = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    if (ready) { box.querySelector('#music-now').textContent = t(player.getCurrentTime()); box.querySelector('#music-total').textContent = t(player.getDuration()); }
    if (ready && document.activeElement !== seek) seek.value = 100 * player.getCurrentTime() / (player.getDuration() || 1);
  }, 500);

  // Arrastar pela barra de título, como as outras janelas.
  let drag;
  bar.onpointerdown = e => {
    if (e.target.closest('button') || innerWidth < 900) return;
    drag = { x: e.clientX - box.offsetLeft, y: e.clientY - box.offsetTop };
    bar.setPointerCapture(e.pointerId);
  };
  bar.onpointermove = e => {
    if (!drag) return;
    const area = box.offsetParent;
    box.style.right = 'auto';
    box.style.left = Math.max(0, Math.min(area.clientWidth - box.offsetWidth, e.clientX - drag.x)) + 'px';
    box.style.top = Math.max(0, Math.min(area.clientHeight - 90, e.clientY - drag.y)) + 'px';
    box.style.maxHeight = (area.clientHeight - box.offsetTop - 55) + 'px';
  };
  bar.onpointerup = bar.onpointercancel = () => drag = null;

  box.querySelector('[data-m=min]').onclick = () => body.hidden = !body.hidden;
  box.querySelector('[data-m=close]').onclick = () => { if (ready) player.pauseVideo(); box.classList.add('closed'); box.classList.remove('open'); };
  document.querySelectorAll('[data-music]').forEach(b => b.onclick = () => {
    box.classList.remove('closed'); box.classList.add('open'); body.hidden = false;
    document.querySelector('#start-menu').hidden = true;
  });
})();

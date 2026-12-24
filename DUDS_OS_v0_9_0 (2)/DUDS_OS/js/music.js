// Player da playlist. O player do YouTube só é carregado quando a pessoa aperta o play.
(() => {
  const LIST = 'PLfeJ46EnYlZ0';
  const box = document.querySelector('#music'), body = box.querySelector('.music-body');
  const play = box.querySelector('.music-play'), embed = box.querySelector('.music-embed');
  const title = box.querySelector('#music-title'), author = box.querySelector('#music-author');
  const cover = box.querySelector('.music-cover img');
  let player, ready = false, loading = false;
  const playing = on => {
    box.classList.toggle('playing', on);
    play.textContent = on ? '❚❚' : '▶';
    play.setAttribute('aria-label', on ? 'Pausar playlist' : 'Tocar playlist');
  };
  // Título, canal e capa acompanham a faixa atual.
  function info() {
    const d = player.getVideoData();
    if (!d.video_id) return;
    title.textContent = d.title; author.textContent = d.author;
    if (cover) cover.src = 'https://i.ytimg.com/vi/' + d.video_id + '/hqdefault.jpg';
  }
  function load() {
    loading = true; embed.hidden = false;
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player('yt-player', {
        width: '100%', height: 200, host: 'https://www.youtube-nocookie.com',
        playerVars: { listType: 'playlist', list: LIST, playsinline: 1 },
        events: {
          onReady: () => { ready = true; player.playVideo(); },
          onStateChange: e => { playing(e.data === YT.PlayerState.PLAYING); info(); },
          onError: () => { playing(false); author.textContent = 'faixa indisponível: toque em próxima'; }
        }
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { loading = false; author.textContent = 'não foi possível carregar o YouTube'; };
    document.head.append(s);
  }
  box.querySelectorAll('[data-skip]').forEach(b => b.onclick = () => ready && player[b.dataset.skip]());
  play.onclick = () => {
    // bolhas que sobem do botão
    for (let i = 0; i < 7; i++) {
      const b = document.createElement('em');
      b.style.setProperty('--x', (Math.random() * 90 - 45) + 'px'); b.style.animationDelay = i * 60 + 'ms';
      play.parentElement.append(b); setTimeout(() => b.remove(), 1600);
    }
    if (ready) box.classList.contains('playing') ? player.pauseVideo() : player.playVideo(); else if (!loading) load();
  };
  box.querySelector('[data-m=min]').onclick = () => body.hidden = !body.hidden;
  box.querySelector('[data-m=close]').onclick = () => { if (ready) player.pauseVideo(); playing(false); box.classList.add('closed'); box.classList.remove('open'); };
  document.querySelectorAll('[data-music]').forEach(b => b.onclick = () => {
    box.classList.remove('closed'); box.classList.add('open'); body.hidden = false;
    document.querySelector('#start-menu').hidden = true;
  });
})();

// Player da playlist. O Spotify só é carregado quando a pessoa aperta o play.
(() => {
  const URI = 'spotify:playlist:7MqLXp8SiaNrRinIQ6F7eC';
  const box = document.querySelector('#music'), body = box.querySelector('.music-body');
  const play = box.querySelector('.music-play'), embed = box.querySelector('.music-embed');
  let controller, loading = false;
  const playing = on => {
    box.classList.toggle('playing', on);
    play.textContent = on ? '❚❚' : '▶';
    play.setAttribute('aria-label', on ? 'Pausar playlist' : 'Tocar playlist');
  };
  function load() {
    loading = true; embed.hidden = false;
    // Se a API não responder, mostra o player simples do Spotify.
    const fallback = () => {
      if (controller) return;
      const f = document.createElement('iframe');
      f.src = 'https://open.spotify.com/embed/playlist/' + URI.split(':')[2];
      f.title = 'Playlist no Spotify'; f.allow = 'autoplay; encrypted-media'; f.height = 232;
      embed.replaceChildren(f);
    };
    window.onSpotifyIframeApiReady = api => api.createController(document.querySelector('#spotify-player'), { uri: URI, width: '100%', height: 232 }, c => {
      controller = c;
      c.addListener('ready', () => c.play());
      c.addListener('playback_update', e => playing(!e.data.isPaused));
    });
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.onerror = fallback;
    document.head.append(s); setTimeout(fallback, 6000);
  }
  play.onclick = () => {
    // bolhas que sobem do botão
    for (let i = 0; i < 7; i++) {
      const b = document.createElement('em');
      b.style.setProperty('--x', (Math.random() * 90 - 45) + 'px'); b.style.animationDelay = i * 60 + 'ms';
      play.parentElement.append(b); setTimeout(() => b.remove(), 1600);
    }
    if (controller) controller.togglePlay(); else if (!loading) load();
  };
  box.querySelector('[data-m=min]').onclick = () => body.hidden = !body.hidden;
  box.querySelector('[data-m=close]').onclick = () => { controller?.pause(); playing(false); box.classList.add('closed'); box.classList.remove('open'); };
  document.querySelectorAll('[data-music]').forEach(b => b.onclick = () => {
    box.classList.remove('closed'); box.classList.add('open'); body.hidden = false;
    document.querySelector('#start-menu').hidden = true;
  });
})();

// Abertura: carregamento → entrar → "bem-vindo" digitado → widgets.
(() => {
  const star = '<svg class="in-star" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fbff"/><stop offset=".48" stop-color="#4fc3f7"/><stop offset=".52" stop-color="#0a6fd0"/><stop offset="1" stop-color="#5ee0ff"/></linearGradient></defs><path d="M50 5l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 37l31-4z" fill="url(#st)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !prefs.motion;
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const root = document.body, intro = document.createElement('div');
  root.classList.add('intro-on');
  desktop.inert = true;
  intro.className = 'intro';
  root.append(intro);

  async function type(target, text, speed) {
    for (const c of text) {
      target.textContent += c;
      if (c.trim()) Sound.play('type');
      await wait(c === '\n' ? speed * 4 : speed);
    }
  }
  function loading() {
    intro.innerHTML = `<div class="in-load">${star}<div class="in-box"><strong>DUDS.OS</strong><span>loading...</span><div class="in-bar"><i></i></div></div></div>`;
    wait(3200).then(login);
  }
  async function login() {
    const icons = ['links', 'contact', 'music', 'readme', 'settings'].map(n => `<img src="assets/icons/${n}.png" alt="">`).join('');
    intro.innerHTML = `<form class="in-card"><div class="in-orbit">${icons}</div>${star}<h1>Duds</h1>
      <label>Usuário<output class="in-user"></output></label>
      <button class="in-enter">Entrar</button>
      <label class="in-sound"><input type="checkbox" checked> sons da interface</label></form>`;
    intro.querySelector('form').onsubmit = e => { e.preventDefault(); enter(intro.querySelector('.in-sound input').checked); };
    intro.querySelector('.in-enter').focus();
    await wait(500);
    const user = intro.querySelector('.in-user');
    if (user) await type(user, 'Eduardo Paes', 130);
  }
  async function enter(withSound) {
    if (prefs.sound !== withSound) document.querySelector('#sound-toggle').click();
    else Sound.play('startup');
    intro.remove();
    desktop.inert = false;
    const note = document.createElement('div');
    note.className = 'in-note';
    note.innerHTML = '<div><span>bem-vindo.txt</span><button type="button" aria-label="Fechar boas-vindas">×</button></div><p></p>';
    note.querySelector('button').onclick = () => { note.remove(); root.classList.remove('intro-on'); };
    desktop.append(note);
    await wait(500);
    await type(note.querySelector('p'), 'bem-vindo!\n\nEu sou o Duds, estudante de ADS.\nEste é o meu desktop: clique num ícone para abrir uma janela.\n\nFique à vontade e coloque uma música ♫', 45);
    await wait(400);
    root.classList.remove('intro-on');
  }
  // Ao abrir qualquer app, o bloco de boas-vindas sai da frente.
  document.querySelectorAll('[data-window]').forEach(b => b.addEventListener('click', () => {
    document.querySelector('.in-note')?.remove(); root.classList.remove('intro-on');
  }));
  loading();
})();

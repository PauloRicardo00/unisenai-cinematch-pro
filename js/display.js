const STORAGE_KEY = 'cinematch_filmes';

function carregarFilmes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; }
  catch { return []; }
}

function salvarFilmes(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

function extrairYouTubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:v=|\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

function gerarStars(nota) {
  const cheia = Math.floor(nota / 2);
  const meia = nota % 2 >= 1 ? 1 : 0;
  return '★'.repeat(cheia) + (meia ? '½' : '') + '☆'.repeat(5 - cheia - meia);
}

function renderizarStats(filmes) {
  const totalMin = filmes.reduce((acc, f) => acc + (f.duracao || 0), 0);
  const comNota = filmes.filter(f => f.nota > 0);
  const media = comNota.length
    ? (comNota.reduce((a, f) => a + f.nota, 0) / comNota.length).toFixed(1) : '—';
  const generoMap = filmes.reduce((acc, f) => { acc[f.genero] = (acc[f.genero] || 0) + 1; return acc; }, {});
  const generoTop = Object.entries(generoMap).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('stat-total', filmes.length);
  set('stat-minutos', `${totalMin} min`);
  set('stat-horas', `${(totalMin / 60).toFixed(1)} h`);
  set('stat-nota', media);
  set('stat-genero', generoTop);
}

function showToastCatalog(msg, tipo = 'success') {
  const existente = document.querySelector('.toast');
  if (existente) existente.remove();
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 350); }, 3000);
}

function abrirTrailer(urlTrailer, titulo) {
  const ytId = extrairYouTubeId(urlTrailer);
  if (!ytId) { showToastCatalog('Nenhum trailer disponível.', 'error'); return; }
  document.getElementById('modal-titulo').textContent = titulo;
  document.getElementById('trailer-iframe').src = `https://www.youtube.com/embed/${ytId}?autoplay=1`;
  document.getElementById('modal-trailer').classList.add('open');
}

function fecharTrailer() {
  document.getElementById('trailer-iframe').src = '';
  document.getElementById('modal-trailer').classList.remove('open');
}

function removerFilme(id) {
  salvarFilmes(carregarFilmes().filter(f => f.id !== id));
  renderizarCatalog();
}

function criarCard(filme) {
  const article = document.createElement('article');
  article.className = 'card';
  const posterHtml = filme.urlCapa
    ? `<img src="${filme.urlCapa}" alt="Capa do filme ${filme.titulo}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'card-poster-placeholder\\'>🎬</div>'">`
    : `<div class="card-poster-placeholder">🎬</div>`;
  article.innerHTML = `
    <div class="card-poster">
      ${posterHtml}
      <span class="card-genre-badge">${filme.genero || 'Geral'}</span>
    </div>
    <div class="card-body">
      <h2 class="card-title" title="${filme.titulo}">${filme.titulo}</h2>
      <div class="card-meta">
        <span>${filme.ano || '—'}</span>
        <span class="rating">${gerarStars(filme.nota || 0)}</span>
        <span>${filme.duracao ? filme.duracao + ' min' : ''}</span>
      </div>
      ${filme.sinopse ? `<p class="card-synopsis">${filme.sinopse}</p>` : ''}
    </div>
    <div class="card-actions">
      <button class="btn btn-primary btn-trailer" aria-label="Assistir trailer de ${filme.titulo}">▶ Trailer</button>
      <button class="btn btn-ghost btn-remover" aria-label="Remover ${filme.titulo}">✕</button>
    </div>`;
  article.querySelector('.btn-trailer').addEventListener('click', () => abrirTrailer(filme.urlTrailer, filme.titulo));
  article.querySelector('.btn-remover').addEventListener('click', () => {
    if (confirm(`Remover "${filme.titulo}"?`)) removerFilme(filme.id);
  });
  return article;
}

function renderizarCatalog(lista) {
  const filmes = lista ?? carregarFilmes();
  const grid = document.getElementById('catalog-grid');
  const total = document.getElementById('total-filmes');
  if (!grid) return;
  if (total) total.textContent = `${filmes.length} filme${filmes.length !== 1 ? 's' : ''}`;
  grid.innerHTML = '';
  if (filmes.length === 0) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🎞️</div><h3>Videoteca vazia</h3><p>Adicione filmes na página de Cadastro.</p><a href="index.html" class="btn btn-primary">Cadastrar filme</a></div>`;
  } else {
    filmes.forEach(f => grid.appendChild(criarCard(f)));
  }
  renderizarStats(carregarFilmes());
}

function initControles() {
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const atualizar = () => {
    let lista = carregarFilmes();
    const termo = searchInput?.value.trim().toLowerCase() ?? '';
    if (termo) lista = lista.filter(f =>
      f.titulo.toLowerCase().includes(termo) ||
      f.genero.toLowerCase().includes(termo) ||
      String(f.ano).includes(termo)
    );
    const ordem = sortSelect?.value ?? 'data';
    if (ordem === 'titulo') lista.sort((a, b) => a.titulo.localeCompare(b.titulo));
    else if (ordem === 'nota') lista.sort((a, b) => b.nota - a.nota);
    else if (ordem === 'ano') lista.sort((a, b) => b.ano - a.ano);
    else lista.sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro));
    renderizarCatalog(lista);
  };
  searchInput?.addEventListener('input', atualizar);
  sortSelect?.addEventListener('change', atualizar);
}

function initModal() {
  document.getElementById('modal-close')?.addEventListener('click', fecharTrailer);
  document.getElementById('modal-trailer')?.addEventListener('click', (e) => { if (e.target === e.currentTarget) fecharTrailer(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharTrailer(); });
}

document.addEventListener('DOMContentLoaded', () => {
  renderizarCatalog();
  initControles();
  initModal();
});

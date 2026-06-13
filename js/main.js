class Filme {
  constructor({ titulo, genero, ano, nota, duracao, urlCapa, urlTrailer, sinopse }) {
    this.id = crypto.randomUUID();
    this.titulo = titulo;
    this.genero = genero;
    this.ano = Number(ano);
    this.nota = Number(nota);
    this.duracao = Number(duracao);
    this.urlCapa = urlCapa;
    this.urlTrailer = urlTrailer;
    this.sinopse = sinopse;
    this.dataCadastro = new Date().toISOString();
  }
}

const STORAGE_KEY = 'cinematch_filmes';

function carregarFilmes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; }
  catch { return []; }
}

function salvarFilmes(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

function showToast(msg, tipo = 'success') {
  const existente = document.querySelector('.toast');
  if (existente) existente.remove();
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 350); }, 3000);
}

function initPreviewCapa() {
  const input = document.getElementById('urlCapa');
  const preview = document.getElementById('capaPreview');
  if (!input || !preview) return;
  input.addEventListener('input', () => {
    const url = input.value.trim();
    if (url) {
      preview.src = url;
      preview.style.display = 'block';
      preview.onerror = () => { preview.style.display = 'none'; };
    } else {
      preview.style.display = 'none';
    }
  });
}

function atualizarStats() {
  const filmes = carregarFilmes();
  const totalMin = filmes.reduce((acc, f) => acc + (f.duracao || 0), 0);
  const comNota = filmes.filter(f => f.nota > 0);
  const media = comNota.length
    ? (comNota.reduce((a, f) => a + f.nota, 0) / comNota.length).toFixed(1)
    : '—';
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('stat-total', filmes.length);
  set('stat-minutos', `${totalMin} min`);
  set('stat-horas', `${(totalMin / 60).toFixed(1)} h`);
  set('stat-nota', media);
}

function initFormulario() {
  const form = document.getElementById('form-cadastro');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = {
      titulo: document.getElementById('titulo').value.trim(),
      genero: document.getElementById('genero').value,
      ano: document.getElementById('ano').value,
      nota: document.getElementById('nota').value,
      duracao: document.getElementById('duracao').value,
      urlCapa: document.getElementById('urlCapa').value.trim(),
      urlTrailer: document.getElementById('urlTrailer').value.trim(),
      sinopse: document.getElementById('sinopse').value.trim(),
    };
    if (!dados.titulo) { showToast('Título é obrigatório.', 'error'); return; }
    const filme = new Filme(dados);
    const lista = carregarFilmes();
    lista.push(filme);
    salvarFilmes(lista);
    atualizarStats();
    showToast(`"${filme.titulo}" adicionado com sucesso! 🎬`);
    form.reset();
    const preview = document.getElementById('capaPreview');
    if (preview) preview.style.display = 'none';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFormulario();
  initPreviewCapa();
  atualizarStats();
});

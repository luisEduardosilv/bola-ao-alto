const botao = document.querySelector('#botao-tema');
const icone = botao?.querySelector('.tema-botao__icone');
const texto = botao?.querySelector('.tema-botao__texto');
const meta = document.querySelector('meta[name="theme-color"]');

const temaClaro = () => document.documentElement.dataset.tema === 'claro';

function sincronizar() {
  const claro = temaClaro();

  if (icone) icone.textContent = claro ? '☾' : '☀';
  if (texto) texto.textContent = claro ? 'Tema escuro' : 'Tema claro';
  if (botao) botao.setAttribute('aria-label', claro ? 'Ativar tema escuro' : 'Ativar tema claro');
  if (meta) meta.setAttribute('content', claro ? '#f3f1ec' : '#040405');
}

function aplicarTema(claro) {
  if (claro) {
    document.documentElement.dataset.tema = 'claro';
  } else {
    delete document.documentElement.dataset.tema;
  }

  localStorage.setItem('tema', claro ? 'claro' : 'escuro');
  sincronizar();
}

if (botao) {
  sincronizar();

  botao.addEventListener('click', () => {
    aplicarTema(!temaClaro());
  });
}

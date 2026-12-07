const botao = document.querySelector('.menu-botao');
const topo = document.querySelector('.topo');
const menu = document.getElementById('menu-principal');

if (botao && topo) {
  botao.addEventListener('click', () => {
    const aberto = topo.classList.toggle('topo--menu-aberto');
    botao.setAttribute('aria-expanded', String(aberto));
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && topo.classList.contains('topo--menu-aberto')) {
      topo.classList.remove('topo--menu-aberto');
      botao.setAttribute('aria-expanded', 'false');
      botao.focus();
    }
  });

  menu?.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) {
      topo.classList.remove('topo--menu-aberto');
      botao.setAttribute('aria-expanded', 'false');
    }
  });
}

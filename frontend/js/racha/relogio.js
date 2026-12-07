import { q } from '../ui.js';

export const minuto = (segundos) =>
  `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;

export function limiteAtingido(racha, segundos) {
  if (!racha) return false;

  const porPontos =
    Boolean(racha.limite_pontos) && Math.max(racha.placar.A, racha.placar.B) >= racha.limite_pontos;
  const porTempo = Boolean(racha.limite_minutos) && segundos >= racha.limite_minutos * 60;

  return porPontos || porTempo;
}

function atualizarRelogio(segundos) {
  const relogio = q('#relogio');
  if (relogio) relogio.textContent = minuto(segundos);
}

export function iniciarRelogio(ctx) {
  const { estado, el } = ctx;
  if (estado.timer) return;

  estado.rodando = true;
  estado.timer = setInterval(() => {
    if (!estado.rodando || estado.racha?.status !== 'em_andamento') return;

    estado.segundos += 1;
    atualizarRelogio(estado.segundos);

    if (limiteAtingido(estado.racha, estado.segundos) && el.fimDeJogo.hidden) ctx.desenhar();
  }, 1000);
}

export function pararRelogio(estado) {
  if (!estado.timer) return;

  clearInterval(estado.timer);
  estado.timer = null;
  estado.rodando = false;
}

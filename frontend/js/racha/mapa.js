import { ehFora } from './estado.js';

function contar(racha, equipe) {
  const times = new Map(racha.convocados.map((jogador) => [jogador.id, jogador.equipe]));
  const contagem = {
    dentro: { certos: 0, tentativas: 0 },
    fora: { certos: 0, tentativas: 0 },
  };

  racha.eventos.forEach((evento) => {
    if (evento.tipo !== 'arremesso' || times.get(evento.jogador_id) !== equipe) return;

    const zona = ehFora(evento.tentativa, racha.tipo) ? 'fora' : 'dentro';
    contagem[zona].tentativas += 1;
    if (evento.acertou) contagem[zona].certos += 1;
  });

  return contagem;
}

const formatar = (zona) => `${zona.certos}/${zona.tentativas}`;

export function desenharMapa(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const temTimes = racha.status !== 'aberta' && racha.convocados.some((jogador) => jogador.equipe);
  const temArremessos = racha.eventos.some((evento) => evento.tipo === 'arremesso');

  el.mapa.hidden = !temTimes || !temArremessos;

  if (el.mapa.hidden) return;

  const a = contar(racha, 'A');
  const b = contar(racha, 'B');

  el.mapaADentro.textContent = formatar(a.dentro);
  el.mapaAFora.textContent = formatar(a.fora);
  el.mapaBDentro.textContent = formatar(b.dentro);
  el.mapaBFora.textContent = formatar(b.fora);
  el.mapaAResumo.textContent =
    `Time A: ${a.dentro.certos} de ${a.dentro.tentativas} dentro, ${a.fora.certos} de ${a.fora.tentativas} fora.`;
  el.mapaBResumo.textContent =
    `Time B: ${b.dentro.certos} de ${b.dentro.tentativas} dentro, ${b.fora.certos} de ${b.fora.tentativas} fora.`;
}

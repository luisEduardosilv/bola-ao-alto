import { criar } from '../ui.js';
import { ehFora } from './estado.js';

function descreverLance(lance, tipo) {
  if (lance.tipo === 'assistencia') return 'assistência';
  if (lance.tipo === 'toco') return 'toco';

  const deFora = ehFora(lance.tentativa, tipo) ? ' de fora' : '';
  return lance.acertou ? `cesta de ${lance.pontos}${deFora}` : `erro de ${lance.tentativa}${deFora}`;
}

export function desenharFeed(ctx) {
  const { el, estado } = ctx;
  const racha = estado.racha;
  const temLances = racha.eventos.length > 0;

  el.feed.hidden = !temLances;

  if (!temLances) return;

  const ultimos = [...racha.eventos].reverse().slice(0, 12);

  el.listaLances.replaceChildren(
    ...ultimos.map((lance) =>
      criar('div', { className: 'feed__item' }, [
        criar('span', { className: 'feed__hora', textContent: lance.criado_em.slice(11, 16) }),
        criar('span', {}, [
          criar('strong', { textContent: lance.nome }),
          criar('span', { textContent: ` · ${descreverLance(lance, racha.tipo)}` }),
        ]),
      ]),
    ),
  );
}

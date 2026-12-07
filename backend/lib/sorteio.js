export function equilibrar(jogadores, tamanhoDoTime) {
  const ordenados = [...jogadores].sort(
    (a, b) => b.nivel - a.nivel || a.nome.localeCompare(b.nome, 'pt-BR'),
  );

  const times = { A: [], B: [] };
  const reservas = [];

  ordenados.forEach((jogador, indice) => {
    if (indice >= tamanhoDoTime * 2) {
      reservas.push(jogador);
      return;
    }

    const equipe = Math.floor((indice + 1) / 2) % 2 === 0 ? 'A' : 'B';
    times[equipe].push(jogador);
  });

  const soma = (time) => time.reduce((total, jogador) => total + jogador.nivel, 0);

  return {
    A: times.A,
    B: times.B,
    reservas,
    somaA: soma(times.A),
    somaB: soma(times.B),
    diferenca: Math.abs(soma(times.A) - soma(times.B)),
  };
}

export const tamanhoDoTime = (tipo) => (tipo === '3x3' ? 3 : 5);

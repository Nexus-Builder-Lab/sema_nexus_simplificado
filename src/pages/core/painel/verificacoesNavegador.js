// Verificações feitas pelo navegador na versão demonstrativa (sem proxy /tiles/esri).

function carregarImagem(url, limiteMs) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const inicio = performance.now();
    const timer = setTimeout(() => {
      img.src = '';
      reject(new Error('tempo esgotado'));
    }, limiteMs);
    img.onload = () => {
      clearTimeout(timer);
      resolve(Math.round(performance.now() - inicio));
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('falha ao carregar'));
    };
    img.src = url;
  });
}

export async function verificarEsri() {
  return {
    estado: 'DESATIVADO_DEMO',
    resumo:
      'Na versão completa, utiliza proxy Nginx com ESRI_API_KEY; desativado nesta edição demonstrativa na Vercel.',
  };
}

export async function verificarOsm() {
  try {
    const ms = await carregarImagem(
      `https://tile.openstreetmap.org/5/11/16.png?t=${Date.now()}`,
      6000,
    );
    return { estado: 'OK', latenciaMs: ms, resumo: 'Tiles públicos acessíveis pelo navegador.' };
  } catch {
    return {
      estado: 'ATENCAO',
      resumo: 'Sem acesso externo no momento. A malha local de MT continua funcionando offline.',
    };
  }
}

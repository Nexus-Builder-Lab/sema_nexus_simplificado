import { mensagemDeErro } from './httpClient.js';

export function criarParserSse() {
  return { alimentar: () => {}, finalizar: () => {} };
}

export class StreamIndisponivel extends Error {
  constructor(status, message = 'Recurso de streaming indisponível na edição demonstrativa.') {
    super(message);
    this.name = 'StreamIndisponivel';
    this.status = status;
  }
}

export class ErroDoStream extends Error {
  constructor(dados) {
    super(dados?.mensagem || dados?.detail || 'Erro no processamento.');
    this.name = 'ErroDoStream';
    this.dados = dados;
  }
}

export function mensagemDeErroStream(e, padrao) {
  if (e instanceof ErroDoStream || e instanceof StreamIndisponivel) return e.message;
  return mensagemDeErro(e, padrao);
}

export function foiCancelado(e) {
  return e?.name === 'AbortError' || e?.code === 'ERR_CANCELED';
}

export async function postSse() {
  throw new StreamIndisponivel(503);
}

export async function postSseComAlternativa(_caminho, _corpo, { alternativa } = {}) {
  if (typeof alternativa === 'function') return alternativa();
  throw new StreamIndisponivel(503);
}

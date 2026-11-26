// Utilitários de erro e contrato local (sem requisições HTTP externas na versão demonstrativa).

export const API_BASE_URL = '/api';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function notificarNaoAutorizado() {
  unauthorizedHandler?.();
}

export function criarErroApi(status, title, detail, errors = [], extra = {}) {
  const err = new Error(detail || title || 'Erro na operação');
  err.response = {
    status,
    headers: {},
    data: {
      type: 'https://semanexus.demo/problemas/local',
      title,
      status,
      detail,
      ...(errors?.length ? { errors } : {}),
      ...extra,
    },
  };
  return err;
}

export function segundosDeEspera(error) {
  const header = error?.response?.headers?.['retry-after'];
  const s = Number(header);
  return Number.isFinite(s) && s > 0 ? Math.ceil(s) : null;
}

export function mensagemDeLimite(segundos) {
  return segundos
    ? `Muitas tentativas. Aguarde ${segundos} s e tente novamente.`
    : 'Muitas tentativas. Aguarde um instante e tente novamente.';
}

export function mensagemDeErro(error, padrao = 'Não foi possível concluir a operação.') {
  if (!error) return padrao;
  if (error.response?.status === 429) return mensagemDeLimite(segundosDeEspera(error));
  const data = error.response?.data;
  if (typeof data?.detail === 'string' && data.detail.trim()) return data.detail;
  if (typeof data?.title === 'string' && data.title.trim()) return data.title;
  if (typeof error.message === 'string' && error.message.trim()) return error.message;
  return padrao;
}

const httpClient = {
  get: () => Promise.reject(criarErroApi(501, 'Não aplicável', 'Modo local sem HTTP.')),
  post: () => Promise.reject(criarErroApi(501, 'Não aplicável', 'Modo local sem HTTP.')),
  put: () => Promise.reject(criarErroApi(501, 'Não aplicável', 'Modo local sem HTTP.')),
  patch: () => Promise.reject(criarErroApi(501, 'Não aplicável', 'Modo local sem HTTP.')),
  delete: () => Promise.reject(criarErroApi(501, 'Não aplicável', 'Modo local sem HTTP.')),
};

export default httpClient;

import { getDemandas } from '../repositories/demoStore.js';
import { criarErroApi } from './httpClient.js';

const AVISO = 'AMBIENTE DEMONSTRATIVO — DADOS FICTÍCIOS (EXPORTAÇÃO LOCAL)';
export const NOME_ARQUIVO_CSV = 'relatorio-demandas-demonstrativo.csv';

function filtrar(filtros = {}) {
  const { de, ate, municipioId, bioma, categoria, status } = filtros;
  return getDemandas()
    .filter(
      (d) =>
        (!de || d.dataRecebimento >= de) &&
        (!ate || d.dataRecebimento <= ate) &&
        (!municipioId || String(d.municipio?.id) === String(municipioId)) &&
        (!bioma || d.municipio?.bioma === bioma) &&
        (!categoria || d.categoria === categoria) &&
        (!status || d.status === status),
    )
    .sort((a, b) => b.dataRecebimento.localeCompare(a.dataRecebimento) || b.id - a.id);
}

const linha = (d) => ({
  numero: d.numero,
  titulo: d.titulo,
  categoria: d.categoria,
  municipio: d.municipio?.nome ?? '',
  bioma: d.municipio?.bioma ?? '',
  status: d.status,
  prioridade: d.prioridade,
  dataRecebimento: d.dataRecebimento,
  prazo: d.prazo,
  concluidaEm: d.concluidaEm,
});

const br = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');

export async function obterRelatorioDemandas(filtros = {}, { page = 0, size = 20 } = {}) {
  if (filtros.de && filtros.ate && filtros.de > filtros.ate) {
    throw criarErroApi(400, 'Requisição inválida', 'A data inicial não pode ser posterior à final.');
  }
  const todas = filtrar(filtros);
  return {
    demonstrativo: true,
    aviso: AVISO,
    content: todas.slice(page * size, (page + 1) * size).map(linha),
    page,
    size,
    totalElements: todas.length,
    totalPages: Math.max(1, Math.ceil(todas.length / size)),
  };
}

export async function baixarCsvDemandas(filtros = {}) {
  const cab = ['Número', 'Título', 'Categoria', 'Município', 'Bioma', 'Status', 'Prioridade', 'Recebimento', 'Prazo', 'Conclusão'];
  const linhas = filtrar(filtros).map((d) =>
    [
      d.numero,
      d.titulo.replaceAll(';', ','),
      d.categoria ?? '',
      d.municipio?.nome ?? '',
      d.municipio?.bioma ?? '',
      d.status,
      d.prioridade ?? '',
      br(d.dataRecebimento),
      br(d.prazo),
      br(d.concluidaEm),
    ].join(';'),
  );
  const conteudo = `\uFEFF${[AVISO, cab.join(';'), ...linhas].join('\r\n')}\r\n`;
  return new Blob([conteudo], { type: 'text/csv;charset=utf-8' });
}

export function salvarBlob(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function baixarEGuardarCsv(filtros) {
  const blob = await baixarCsvDemandas(filtros);
  salvarBlob(blob, NOME_ARQUIVO_CSV);
}

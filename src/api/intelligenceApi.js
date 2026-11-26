import {
  BIOMAS_SEED,
  CATEGORIAS_SEED,
  MUNICIPIOS_SEED,
  STATUS_SEED,
} from '../data/seed/catalogosSeed.js';
import { getAtribuicaoInpe, PONTOS_INPE_SEED } from '../data/seed/inpeNotificacoesSeed.js';
import { getDemandas, getDocumentos } from '../repositories/demoStore.js';
import { hojeISO } from '../utils/datas.js';
import { criarErroApi } from './httpClient.js';

const AVISO = 'AMBIENTE DEMONSTRATIVO — DADOS FICTÍCIOS (PERSISTÊNCIA LOCAL)';

export function limparFiltros(filtros = {}) {
  return Object.fromEntries(
    Object.entries(filtros).filter(([, valor]) => valor !== '' && valor != null),
  );
}

function filtrarDemandas(filtros = {}) {
  const { de, ate, municipioId, bioma, categoria, status } = filtros;
  return getDemandas().filter(
    (d) =>
      (!de || d.dataRecebimento >= de) &&
      (!ate || d.dataRecebimento <= ate) &&
      (!municipioId || String(d.municipio?.id) === String(municipioId)) &&
      (!bioma || d.municipio?.bioma === bioma) &&
      (!categoria || d.categoria === categoria) &&
      (!status || d.status === status),
  );
}

const envelope = (itens) => ({ demonstrativo: true, aviso: AVISO, itens });

export async function obterResumo(filtros = {}) {
  const hoje = hojeISO();
  const lista = filtrarDemandas(filtros);
  const docs = getDocumentos();
  return {
    demonstrativo: true,
    aviso: AVISO,
    totalDemandas: lista.length,
    pendentes: lista.filter((d) => d.status === 'PENDENTE').length,
    emAndamento: lista.filter((d) => d.status === 'EM_ANDAMENTO').length,
    finalizadas: lista.filter((d) => d.status === 'FINALIZADA').length,
    atrasadas: lista.filter((d) => d.status !== 'FINALIZADA' && Boolean(d.prazo) && d.prazo < hoje).length,
    fiscalizacoes: lista.filter((d) => Boolean(d.fiscalizacao)).length,
    totalDocumentos: docs.length,
  };
}

export async function obterPorSituacao(filtros = {}) {
  const lista = filtrarDemandas(filtros);
  return envelope(
    STATUS_SEED.map((s) => ({
      codigo: s.codigo,
      rotulo: s.rotulo,
      total: lista.filter((d) => d.status === s.codigo).length,
    })),
  );
}

export async function obterPorCategoria(filtros = {}) {
  const lista = filtrarDemandas(filtros);
  return envelope(
    CATEGORIAS_SEED.map((c) => ({
      codigo: c.codigo,
      rotulo: c.rotulo,
      total: lista.filter((d) => d.categoria === c.codigo).length,
    })).filter((c) => c.total > 0),
  );
}

export async function obterPorBioma(filtros = {}) {
  const lista = filtrarDemandas(filtros);
  return envelope(
    BIOMAS_SEED.map((b) => ({
      codigo: b.codigo,
      rotulo: b.rotulo,
      total: lista.filter((d) => d.municipio?.bioma === b.codigo).length,
    })),
  );
}

export async function obterPorMunicipio(filtros = {}) {
  const lista = filtrarDemandas(filtros);
  return envelope(
    MUNICIPIOS_SEED.map((m) => ({
      municipioId: m.id,
      municipio: m.nome,
      bioma: m.bioma,
      total: lista.filter((d) => d.municipio?.id === m.id).length,
    }))
      .filter((m) => m.total > 0)
      .sort((a, b) => b.total - a.total || a.municipio.localeCompare(b.municipio, 'pt-BR')),
  );
}

export async function obterSerieMensal(filtros = {}) {
  const lista = filtrarDemandas(filtros);
  const meses = new Set();
  for (const d of lista) {
    if (d.dataRecebimento) meses.add(d.dataRecebimento.slice(0, 7));
    if (d.concluidaEm) meses.add(d.concluidaEm.slice(0, 7));
  }
  return envelope(
    [...meses].sort().map((mes) => ({
      mes,
      cadastradas: lista.filter((d) => d.dataRecebimento?.startsWith(mes)).length,
      finalizadas: lista.filter((d) => d.concluidaEm?.startsWith(mes)).length,
    })),
  );
}

export async function obterDashboard() {
  const resumo = await obterResumo();
  const porSituacao = (await obterPorSituacao()).itens;
  const eventos = getDemandas()
    .flatMap((d) =>
      (d.historico ?? []).map((h) => ({
        ...h,
        demanda: { id: d.id, numero: d.numero, titulo: d.titulo },
      })),
    )
    .sort((a, b) => String(b.data).localeCompare(String(a.data)))
    .slice(0, 6);

  return {
    demonstrativo: true,
    aviso: AVISO,
    resumo,
    porSituacao,
    atividadesRecentes: eventos,
  };
}

export async function obterMapa(filtros = {}) {
  const hoje = hojeISO();
  const pontos = filtrarDemandas(filtros).map((d) => ({
    demandaId: d.id,
    numero: d.numero,
    titulo: d.titulo,
    municipioId: d.municipio?.id,
    municipio: d.municipio?.nome,
    latitude: d.latitude ?? MUNICIPIOS_SEED.find((m) => m.id === d.municipio?.id)?.latitude ?? -15.6,
    longitude: d.longitude ?? MUNICIPIOS_SEED.find((m) => m.id === d.municipio?.id)?.longitude ?? -56.1,
    coordenadaAproximada: d.latitude == null || d.longitude == null,
    status: d.status,
    categoria: d.categoria,
    prioridade: d.prioridade,
    atrasada: Boolean(d.prazo) && d.prazo < hoje && d.status !== 'FINALIZADA',
  }));
  return { demonstrativo: true, aviso: AVISO, pontos };
}

function filtrarInpe(filtros = {}) {
  const tipo = filtros.tipo || 'FOCO_CALOR';
  return PONTOS_INPE_SEED.filter(
    (p) =>
      p.tipo === tipo &&
      (!filtros.municipioId || String(p.municipioId) === String(filtros.municipioId)) &&
      (!filtros.bioma || p.bioma === filtros.bioma) &&
      (!filtros.de || p.dataHora.slice(0, 10) >= filtros.de) &&
      (!filtros.ate || p.dataHora.slice(0, 10) <= filtros.ate),
  );
}

export async function obterReferenciaMetadados() {
  const attr = getAtribuicaoInpe();
  const focos = PONTOS_INPE_SEED.filter((p) => p.tipo === 'FOCO_CALOR');
  const deter = PONTOS_INPE_SEED.filter((p) => p.tipo === 'DESMATAMENTO');
  return {
    ...attr,
    importacoes: [
      {
        id: 1,
        fonte: 'INPE — Programa Queimadas',
        tipo: 'FOCO_CALOR',
        periodoDe: '2026-10-22',
        periodoAte: '2026-10-30',
        importadoEm: attr.atualizadoEm,
        registros: focos.length,
        urlOrigem: 'https://dadosabertos.inpe.br/',
        licenca: 'Dados abertos do INPE',
        arquivo: 'focos-amostra-demo.csv',
      },
      {
        id: 2,
        fonte: 'INPE — TerraBrasilis (DETER)',
        tipo: 'DESMATAMENTO',
        periodoDe: '2026-10-15',
        periodoAte: '2026-10-20',
        importadoEm: attr.atualizadoEm,
        registros: deter.length,
        urlOrigem: 'https://terrabrasilis.dpi.inpe.br/',
        licenca: 'Dados abertos do INPE',
        arquivo: 'deter-amostra-demo.csv',
      },
    ],
  };
}

export async function obterReferenciaPontos(filtros = {}) {
  return {
    ...getAtribuicaoInpe(),
    limite: 5000,
    truncado: false,
    pontos: filtrarInpe(filtros),
  };
}

export async function obterReferenciaPorMunicipio(filtros = {}) {
  const lista = filtrarInpe(filtros);
  const mapa = new Map();
  for (const p of lista) {
    const atual = mapa.get(p.municipioId) ?? {
      municipioId: p.municipioId,
      municipio: p.municipio,
      bioma: p.bioma,
      total: 0,
    };
    atual.total += 1;
    mapa.set(p.municipioId, atual);
  }
  return {
    ...getAtribuicaoInpe(),
    total: lista.length,
    itens: [...mapa.values()].sort((a, b) => b.total - a.total),
  };
}

export async function obterReferenciaPonto(id) {
  const ponto = PONTOS_INPE_SEED.find((p) => p.id === Number(id));
  if (!ponto) throw criarErroApi(404, 'Não encontrado', 'Ponto de satélite inexistente.');
  const deter = ponto.tipo === 'DESMATAMENTO';
  const meio = 0.01;
  return {
    ...getAtribuicaoInpe(),
    ponto,
    areaInformada: deter,
    areaCampoFonte: deter ? 'areamunkm' : null,
    areaKm2Fonte: deter ? ponto.areaKm2 : null,
    areaObservacao: deter
      ? 'Área aproximada do alerta DETER em amostra demonstrativa.'
      : 'Foco de calor registrado como coordenada pontual.',
    geometria: deter
      ? {
          type: 'MultiPolygon',
          coordinates: [
            [
              [
                [ponto.longitude - meio, ponto.latitude - meio],
                [ponto.longitude + meio, ponto.latitude - meio],
                [ponto.longitude + meio, ponto.latitude + meio],
                [ponto.longitude - meio, ponto.latitude + meio],
                [ponto.longitude - meio, ponto.latitude - meio],
              ],
            ],
          ],
        }
      : null,
    atributos: deter
      ? { classname: ponto.classe, municipality: ponto.municipio, uf: 'MT', areamunkm: ponto.areaKm2 }
      : { frp: 52.4, risco_fogo: 0.81 },
    importacao: (await obterReferenciaMetadados()).importacoes.find((i) => i.tipo === ponto.tipo),
  };
}

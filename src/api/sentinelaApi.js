import { PONTOS_INPE_SEED } from '../data/seed/inpeNotificacoesSeed.js';
import { getDemandas, getEquipes } from '../repositories/demoStore.js';
import { hojeISO } from '../utils/datas.js';

export function segundosRetryAfter() {
  return null;
}

export async function obterBriefingSentinela() {
  const hoje = hojeISO();
  const demandas = getDemandas();
  const equipes = getEquipes();

  const emTriagem = demandas.filter((d) => ['PENDENTE', 'EM_TRIAGEM'].includes(d.status));
  const anomalias = [];

  // 1. Cruzamento simples com amostra INPE local (Alta Floresta / Sinop)
  const sinopInpe = PONTOS_INPE_SEED.filter((p) => p.municipioId === 5107909);
  const sinopAbertas = demandas.filter(
    (d) => d.municipio?.id === 5107909 && d.status !== 'FINALIZADA',
  );
  if (sinopInpe.length > 0) {
    anomalias.push({
      id: 'INPE_SEM_DEMANDA:5107909',
      tipo: 'INPE_SEM_DEMANDA',
      severidade: 'ALTA',
      titulo: `Sinop: ${sinopInpe.length} registro(s) na amostra INPE`,
      descricao: `A amostra local do INPE aponta ocorrências em Sinop; há ${sinopAbertas.length} demanda(s) ativa(s) no município.`,
      numeros: {
        focos: sinopInpe.filter((p) => p.tipo === 'FOCO_CALOR').length,
        deter: sinopInpe.filter((p) => p.tipo === 'DESMATAMENTO').length,
        total: sinopInpe.length,
        demandasAbertas: sinopAbertas.length,
      },
      assunto: 'Sinop',
      acoes: [
        {
          tipo: 'FILTRAR_MAPA',
          rotulo: 'Ver Sinop no mapa',
          parametros: { municipioId: 5107909, camada: 'INPE' },
        },
        {
          tipo: 'CRIAR_DEMANDA_MONITORAMENTO',
          rotulo: 'Abrir demanda de monitoramento',
          parametros: {
            origem: 'MONITORAMENTO',
            municipioId: 5107909,
            municipio: 'Sinop',
            categoria: 'QUEIMADA_INCENDIO',
            latitude: -11.86,
            longitude: -55.5,
            titulo: 'Monitoramento INPE — Sinop',
          },
        },
      ],
    });
  }

  // 2. Fila aguardando triagem/classificação
  if (emTriagem.length > 0) {
    anomalias.push({
      id: 'FILA_ACUMULADA:EM_TRIAGEM',
      tipo: 'FILA_ACUMULADA',
      severidade: 'MEDIA',
      titulo: 'Demandas aguardando triagem',
      descricao: `${emTriagem.length} demanda(s) estão pendentes ou em triagem na base demonstrativa.`,
      numeros: { noStatus: emTriagem.length, paradas: emTriagem.length },
      assunto: 'Triagem',
      acoes: [
        {
          tipo: 'FILTRAR_DEMANDAS',
          rotulo: 'Ver demandas pendentes',
          parametros: { status: 'PENDENTE' },
        },
      ],
    });
  }

  // 3. Equipe com mais demandas atrasadas
  const eqComAtraso = equipes
    .map((eq) => {
      const ativas = demandas.filter((d) => d.equipe?.id === eq.id && d.status !== 'FINALIZADA');
      const atrasadas = ativas.filter((d) => Boolean(d.prazo) && d.prazo < hoje);
      return { eq, ativas: ativas.length, atrasadas: atrasadas.length };
    })
    .sort((a, b) => b.atrasadas - a.atrasadas)[0];

  if (eqComAtraso && eqComAtraso.ativas > 0) {
    anomalias.push({
      id: `EQUIPE_SOBRECARREGADA:${eqComAtraso.eq.id}`,
      tipo: 'EQUIPE_SOBRECARREGADA',
      severidade: eqComAtraso.atrasadas > 0 ? 'BAIXA' : 'BAIXA',
      titulo: `${eqComAtraso.eq.nome}: carga operacional`,
      descricao: `${eqComAtraso.ativas} demanda(s) ativa(s) e ${eqComAtraso.atrasadas} com prazo vencido.`,
      numeros: { ativas: eqComAtraso.ativas, atrasadas: eqComAtraso.atrasadas },
      assunto: eqComAtraso.eq.nome,
      acoes: [
        {
          tipo: 'FILTRAR_DEMANDAS',
          rotulo: 'Ver demandas da equipe',
          parametros: { equipeId: eqComAtraso.eq.id },
        },
      ],
    });
  }

  const agora = new Date();
  const amanha = new Date(agora.getTime() + 24 * 3600 * 1000);
  return {
    aviso:
      'SEMA NEXUS — VERSÃO DEMONSTRATIVA. Indicadores calculados localmente por regras determinísticas. A síntese executiva por IA (Ollama / Claude) e a rotina agendada em servidor pertencem à versão completa.',
    geradoEm: agora.toISOString().slice(0, 19),
    validoAte: amanha.toISOString().slice(0, 19),
    origem: 'REGRAS_LOCAIS',
    modo: 'DEMONSTRATIVO',
    modelo: 'Regras locais (IA desativada)',
    resumo: `Panorama local calculado em tempo real: ${demandas.length} demandas na base demonstrativa (${emTriagem.length} aguardando triagem) cruzadas com a amostra de referência INPE.`,
    anomalias,
    avisos: [
      'Narrativa por IA generativa desativada na edição demonstrativa hospedada na Vercel.',
    ],
  };
}

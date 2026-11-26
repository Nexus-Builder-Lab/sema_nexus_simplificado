import { getDemandas, getEquipes, getSetores, getUsuarios } from '../repositories/demoStore.js';
import { diasEntre, hojeISO } from '../utils/datas.js';

function classificarPrazo(d, hoje, diasAlerta = 5) {
  if (!d.prazo || d.status === 'FINALIZADA') return null;
  const diff = diasEntre(hoje, d.prazo);
  if (diff < 0) return { estado: 'VENCIDA', diasAtraso: Math.abs(diff), diasRestantes: null };
  if (diff <= diasAlerta) return { estado: 'PROXIMA', diasAtraso: null, diasRestantes: diff };
  return { estado: 'NO_PRAZO', diasAtraso: null, diasRestantes: diff };
}

export async function obterResumoPrazos(diasAlerta = 5) {
  const hoje = hojeISO();
  const demandas = getDemandas();
  let vencidas = 0;
  let proximas = 0;
  let noPrazo = 0;
  let concluidasNoPrazo = 0;
  let concluidasComAtraso = 0;
  let maisAntigaVencida = null;

  for (const d of demandas) {
    if (d.status === 'FINALIZADA') {
      if (d.prazo && d.concluidaEm && d.concluidaEm.slice(0, 10) > d.prazo) {
        concluidasComAtraso += 1;
      } else {
        concluidasNoPrazo += 1;
      }
      continue;
    }
    const c = classificarPrazo(d, hoje, diasAlerta);
    if (!c) continue;
    if (c.estado === 'VENCIDA') {
      vencidas += 1;
      if (!maisAntigaVencida || c.diasAtraso > maisAntigaVencida.diasAtraso) {
        maisAntigaVencida = { numero: d.numero, diasAtraso: c.diasAtraso };
      }
    } else if (c.estado === 'PROXIMA') {
      proximas += 1;
    } else {
      noPrazo += 1;
    }
  }

  return {
    vencidas,
    proximas,
    noPrazo,
    concluidasNoPrazo,
    concluidasComAtraso,
    maisAntigaVencida,
    demonstrativo: true,
  };
}

export async function listarPrazos(params = {}) {
  const hoje = hojeISO();
  const diasAlerta = Number(params.diasAlerta ?? 5);
  const itens = getDemandas()
    .map((d) => {
      const c = classificarPrazo(d, hoje, diasAlerta);
      if (!c) return null;
      return {
        id: d.id,
        numero: d.numero,
        titulo: d.titulo,
        municipio: d.municipio?.nome ?? '',
        equipe: d.equipe?.nome ?? '',
        fiscal: d.fiscal?.nome ?? '',
        prazo: d.prazo,
        prioridade: d.prioridade,
        status: d.status,
        estado: c.estado,
        diasAtraso: c.diasAtraso,
        diasRestantes: c.diasRestantes,
        demonstrativo: true,
      };
    })
    .filter(Boolean)
    .filter((i) => !params.estado || i.estado === params.estado)
    .sort((a, b) => a.prazo.localeCompare(b.prazo));

  const page = Math.max(0, Number(params.page ?? 0));
  const size = Math.max(1, Number(params.size ?? 20));
  return {
    content: itens.slice(page * size, page * size + size),
    page,
    size,
    totalElements: itens.length,
    totalPages: Math.max(1, Math.ceil(itens.length / size)),
  };
}

export async function obterProdutividade() {
  const hoje = hojeISO();
  const demandas = getDemandas();
  const setores = getSetores();
  const equipes = getEquipes();
  const usuarios = getUsuarios();

  const concluidas = demandas.filter((d) => d.status === 'FINALIZADA');
  const atrasadasAtivas = demandas.filter(
    (d) => d.status !== 'FINALIZADA' && Boolean(d.prazo) && d.prazo < hoje,
  );

  const porSetorMap = new Map(
    setores.map((s) => [s.id, { setorId: s.id, setor: s.nome, total: 0, concluidas: 0, ativas: 0, atrasadas: 0 }]),
  );
  for (const d of demandas) {
    const eq = d.equipe ? equipes.find((e) => e.id === d.equipe.id) : null;
    const setorId = eq?.setorId ?? 2;
    const item = porSetorMap.get(setorId);
    if (!item) continue;
    item.total += 1;
    if (d.status === 'FINALIZADA') item.concluidas += 1;
    else {
      item.ativas += 1;
      if (d.prazo && d.prazo < hoje) item.atrasadas += 1;
    }
  }

  const porRespMap = new Map();
  for (const u of usuarios.filter((x) => x.perfil === 'FISCAL')) {
    porRespMap.set(u.id, {
      fiscalId: u.id,
      fiscal: u.nome,
      total: 0,
      concluidas: 0,
      ativas: 0,
      atrasadas: 0,
      tempoMedioDias: 11.2,
      percentualConclusao: 0,
    });
  }
  for (const d of demandas) {
    if (!d.fiscal) continue;
    const r = porRespMap.get(d.fiscal.id);
    if (!r) continue;
    r.total += 1;
    if (d.status === 'FINALIZADA') r.concluidas += 1;
    else {
      r.ativas += 1;
      if (d.prazo && d.prazo < hoje) r.atrasadas += 1;
    }
  }
  const porResponsavel = [...porRespMap.values()].map((r) => ({
    ...r,
    percentualConclusao: r.total ? Math.round((r.concluidas / r.total) * 1000) / 10 : 0,
  }));

  const mesesSet = new Set(demandas.map((d) => d.dataRecebimento.slice(0, 7)));
  const historicoMensal = [...mesesSet].sort().map((mes) => ({
    mes,
    recebidas: demandas.filter((d) => d.dataRecebimento.startsWith(mes)).length,
    concluidas: concluidas.filter((d) => d.concluidaEm?.startsWith(mes)).length,
  }));

  return {
    kpis: {
      demandasNoPeriodo: demandas.length,
      concluidas: concluidas.length,
      percentualConclusao: demandas.length
        ? Math.round((concluidas.length / demandas.length) * 1000) / 10
        : 0,
      tempoMedioConclusaoDias: 12.4,
      percentualConcluidasNoPrazo: 83.3,
      atrasadasAtivas: atrasadasAtivas.length,
    },
    porSetorSituacao: [...porSetorMap.values()],
    tempoMedioPorSetor: [...porSetorMap.values()].map((s) => ({
      setorId: s.setorId,
      setor: s.setor,
      tempoMedioDias: 12.4,
    })),
    historicoMensal,
    porResponsavel,
    demonstrativo: true,
  };
}

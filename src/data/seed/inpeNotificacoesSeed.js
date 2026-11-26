// Amostra estática de dados públicos do INPE (Queimadas / DETER) + notificações e auditoria iniciais.

const ATRIBUICAO_INPE = {
  fonte: 'INPE — dados públicos (amostra demonstrativa local)',
  oficialSema: false,
  atualizadoEm: '2026-11-10T12:00:00',
  aviso:
    'Camada de referência baseada em dados públicos do INPE (Programa Queimadas / TerraBrasilis). Na versão completa, a API sincroniza periodicamente com o INPE; nesta demonstração, utiliza recorte estático local.',
};

const foco = (id, dataHora, latitude, longitude, municipioId, municipio, bioma, satelite) => ({
  id,
  tipo: 'FOCO_CALOR',
  dataHora,
  latitude,
  longitude,
  municipioId,
  municipio,
  bioma,
  satelite,
  classe: null,
  areaKm2: null,
  areaHa: null,
});

const deter = (id, dataHora, latitude, longitude, municipioId, municipio, bioma, classe, areaKm2) => ({
  id,
  tipo: 'DESMATAMENTO',
  dataHora,
  latitude,
  longitude,
  municipioId,
  municipio,
  bioma,
  satelite: 'DETER',
  classe,
  areaKm2,
  areaHa: Math.round(areaKm2 * 100 * 100) / 100,
});

export const PONTOS_INPE_SEED = [
  foco(1, '2026-10-30T17:40:00', -9.88, -56.09, 5100250, 'Alta Floresta', 'AMAZONIA', 'AQUA_M-T'),
  foco(2, '2026-10-29T18:10:00', -9.9, -56.12, 5100250, 'Alta Floresta', 'AMAZONIA', 'NOAA-20'),
  foco(3, '2026-10-28T17:05:00', -11.86, -55.5, 5107909, 'Sinop', 'AMAZONIA', 'AQUA_M-T'),
  foco(4, '2026-10-27T05:20:00', -16.25, -56.62, 5106505, 'Poconé', 'PANTANAL', 'NPP-375'),
  foco(5, '2026-10-26T17:55:00', -16.3, -56.7, 5106505, 'Poconé', 'PANTANAL', 'AQUA_M-T'),
  foco(6, '2026-10-25T17:30:00', -16.47, -54.63, 5107602, 'Rondonópolis', 'CERRADO', 'NOAA-20'),
  foco(7, '2026-10-24T18:00:00', -15.6, -56.1, 5103403, 'Cuiabá', 'CERRADO', 'AQUA_M-T'),
  foco(8, '2026-10-22T17:20:00', -15.89, -52.26, 5101902, 'Barra do Garças', 'CERRADO', 'NPP-375'),
  deter(101, '2026-10-20T00:00:00', -9.8, -56.3, 5100250, 'Alta Floresta', 'AMAZONIA', 'DESMATAMENTO_CR', 0.42),
  deter(102, '2026-10-15T00:00:00', -16.2, -56.5, 5106505, 'Poconé', 'PANTANAL', 'CICATRIZ_DE_QUEIMADA', 0.18),
  deter(103, '2026-10-18T00:00:00', -11.82, -55.48, 5107909, 'Sinop', 'AMAZONIA', 'DESMATAMENTO_CR', 0.65),
];

export function getAtribuicaoInpe() {
  return ATRIBUICAO_INPE;
}

export function criarNotificacoesSeed() {
  return [
    {
      id: 1,
      tipo: 'DISTRIBUICAO',
      titulo: 'Demanda distribuída',
      mensagem: 'A demanda DEM-2026/0003 foi distribuída para a Equipe Cerrado (dados fictícios).',
      demandaId: 3,
      lida: false,
      criadaEm: '2026-11-10T09:30:00',
      lidaEm: null,
    },
    {
      id: 2,
      tipo: 'PRAZO_PROXIMO',
      titulo: 'Prazo próximo do vencimento',
      mensagem: 'A demanda DEM-2026/0002 vence nos próximos dias (dados fictícios).',
      demandaId: 2,
      lida: false,
      criadaEm: '2026-11-09T14:00:00',
      lidaEm: null,
    },
    {
      id: 3,
      tipo: 'NOVA_DEMANDA',
      titulo: 'Nova demanda registrada',
      mensagem: 'Demanda DEM-2026/0008 cadastrada para vistoria em Poconé (dados fictícios).',
      demandaId: 8,
      lida: true,
      criadaEm: '2026-11-08T08:00:00',
      lidaEm: '2026-11-08T08:30:00',
    },
  ];
}

export function criarAuditoriaSeed() {
  return [
    {
      id: 1,
      data: '2026-11-10T09:30:00',
      usuarioId: 2,
      usuarioNome: 'Ricardo Almeida',
      acao: 'DISTRIBUIR',
      entidade: 'DEMANDA',
      entidadeId: '3',
      detalhe: 'Distribuição para Equipe Cerrado — Baixada Cuiabana (demonstração).',
    },
    {
      id: 2,
      data: '2026-11-09T11:00:00',
      usuarioId: 1,
      usuarioNome: 'Helena Vasconcelos',
      acao: 'CRIAR',
      entidade: 'DOCUMENTO',
      entidadeId: '2',
      detalhe: 'Cadastro de parecer técnico revisado na biblioteca documental.',
    },
    {
      id: 3,
      data: '2026-11-08T08:00:00',
      usuarioId: 1,
      usuarioNome: 'Helena Vasconcelos',
      acao: 'LOGIN',
      entidade: 'USUARIO',
      entidadeId: '1',
      detalhe: 'Acesso administrativo demonstrativo.',
    },
  ];
}

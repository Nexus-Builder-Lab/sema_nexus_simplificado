import {
  CATEGORIAS_SEED,
  EQUIPES_SEED,
  MEMBROS_EQUIPES_SEED,
  MUNICIPIOS_SEED,
  ORIGENS_SEED,
  PRIORIDADES_SEED,
  STATUS_SEED,
  USUARIOS_SEED,
} from './catalogosSeed.js';

function isoDiasAtras(dias) {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return d.toISOString().slice(0, 10);
}

function isoDiasFrente(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

function poligonoRetangular(lat, lon, delta = 0.006) {
  return {
    type: 'Polygon',
    coordinates: [
      [
        [Number((lon - delta).toFixed(5)), Number((lat - delta).toFixed(5))],
        [Number((lon + delta).toFixed(5)), Number((lat - delta).toFixed(5))],
        [Number((lon + delta).toFixed(5)), Number((lat + delta).toFixed(5))],
        [Number((lon - delta).toFixed(5)), Number((lat + delta).toFixed(5))],
        [Number((lon - delta).toFixed(5)), Number((lat - delta).toFixed(5))],
      ],
    ],
  };
}

const CENARIOS = [
  {
    titulo: 'Supressão de vegetação nativa em reserva legal — Gleba Norte',
    descricao:
      'Relato de abertura de clareira com uso de trator de esteira em área de floresta ombrófila densa, próxima ao limite da propriedade.',
    categoria: 'DESMATAMENTO_ILEGAL',
    origem: 'MONITORAMENTO',
    municipioIdx: 6, // Alta Floresta
    status: 'EM_ANDAMENTO',
    prioridade: 'URGENTE',
    areaHa: 48.7,
    prazoDelta: -3, // vencida
    localidade: 'Estrada Vicinal 3ª Oeste, km 18',
  },
  {
    titulo: 'Foco de queimada recorrente próximo à rodovia MT-251',
    descricao:
      'Fumaça intensa e fogo em borda de vegetação nativa com risco de propagação para área de proteção estadual.',
    categoria: 'QUEIMADA_INCENDIO',
    origem: 'DENUNCIA',
    municipioIdx: 0, // Cuiabá
    status: 'EM_ANDAMENTO',
    prioridade: 'ALTA',
    areaHa: 22.4,
    prazoDelta: 2, // próxima do vencimento
    localidade: 'Margem da MT-251, km 24',
  },
  {
    titulo: 'Captação irregular de água e barramento em córrego tributário',
    descricao:
      'Denúncia de instalação de motobomba e barramento provisório sem outorga em afluente do Rio Cuiabá.',
    categoria: 'RECURSOS_HIDRICOS',
    origem: 'DENUNCIA',
    municipioIdx: 1, // Várzea Grande
    status: 'DISTRIBUIDA',
    prioridade: 'ALTA',
    areaHa: null,
    prazoDelta: 4,
    localidade: 'Comunidade Passagem da Conceição',
  },
  {
    titulo: 'Descarte clandestino de resíduos sólidos industriais em APP',
    descricao:
      'Acumulação de tambores e resíduos da construção civil às margens de nascente urbana.',
    categoria: 'RESIDUOS_POLUICAO',
    origem: 'SOLICITACAO_INSTITUCIONAL',
    municipioIdx: 2, // Rondonópolis
    status: 'EM_TRIAGEM',
    prioridade: 'MEDIA',
    areaHa: 1.85,
    prazoDelta: null,
    localidade: 'Distrito Industrial Sul, lote 14',
  },
  {
    titulo: 'Alerta DETER de corte raso em imóvel rural — Setor Teles Pires',
    descricao:
      'Polígono de desmatamento recente identificado em análise multitemporal de imagens de satélite.',
    categoria: 'DESMATAMENTO_ILEGAL',
    origem: 'MONITORAMENTO',
    municipioIdx: 3, // Sinop
    status: 'AGUARDANDO_DISTRIBUICAO',
    prioridade: 'URGENTE',
    areaHa: 118.6,
    prazoDelta: 6,
    localidade: 'Gleba Celeste, setor norte',
  },
  {
    titulo: 'Pesca predatória com redes de malha proibida em período de defeso',
    descricao:
      'Movimentação noturna de embarcações com petrechos irregulares reportada por moradores ribeirinhos.',
    categoria: 'PESCA_IRREGULAR',
    origem: 'DENUNCIA',
    municipioIdx: 7, // Cáceres
    status: 'AGUARDANDO_CONCLUSAO',
    prioridade: 'ALTA',
    areaHa: null,
    prazoDelta: 3,
    localidade: 'Baía do Malheiro — Rio Paraguai',
  },
  {
    titulo: 'Extração mineral sem licença operacional em leito de igarapé',
    descricao:
      'Indício de dragagem mecanizada de ouro em área sem licença ambiental válida no órgão estadual.',
    categoria: 'MINERACAO_IRREGULAR',
    origem: 'ACAO_PLANEJADA',
    municipioIdx: 14, // Peixoto de Azevedo
    status: 'FINALIZADA',
    prioridade: 'URGENTE',
    areaHa: 14.2,
    prazoDelta: -5,
    localidade: 'Linha Garimpeira, km 9',
  },
  {
    titulo: 'Aterramento e supressão em Área de Preservação Permanente',
    descricao:
      'Construção de estrutura em alvenaria dentro da faixa de 30 metros de proteção do curso d’água.',
    categoria: 'AREA_PRESERVACAO_PERMANENTE',
    origem: 'DENUNCIA',
    municipioIdx: 11, // Poconé
    status: 'PENDENTE',
    prioridade: null,
    areaHa: 0.92,
    prazoDelta: null,
    localidade: 'Transpantaneira, km 11',
  },
  {
    titulo: 'Apreensão preventiva de aves silvestres mantidas em cativeiro',
    descricao:
      'Solicitação conjunta para vistoria e destinação de espécimes mantidos sem autorização do órgão ambiental.',
    categoria: 'FAUNA_SILVESTRE',
    origem: 'SOLICITACAO_INSTITUCIONAL',
    municipioIdx: 8, // Barra do Garças
    status: 'FINALIZADA',
    prioridade: 'MEDIA',
    areaHa: null,
    prazoDelta: -10,
    localidade: 'Bairro Jardim Araguaia',
  },
  {
    titulo: 'Queima controlada sem autorização em pastagem limítrofe',
    descricao:
      'Propagação de fogo em área de pastagem atingindo faixa de reserva legal vizinha durante período crítico.',
    categoria: 'QUEIMADA_INCENDIO',
    origem: 'MONITORAMENTO',
    municipioIdx: 4, // Sorriso
    status: 'PENDENTE',
    prioridade: 'ALTA',
    areaHa: 35.1,
    prazoDelta: null,
    localidade: 'Rodovia MT-242, km 32',
  },
];

export function criarDemandasSeed() {
  const criador = { id: 1, nome: USUARIOS_SEED[0].nome };
  const demandas = [];

  for (let i = 0; i < 24; i += 1) {
    const base = CENARIOS[i % CENARIOS.length];
    const mun = MUNICIPIOS_SEED[(base.municipioIdx + Math.floor(i / CENARIOS.length) * 3) % MUNICIPIOS_SEED.length];
    const status = STATUS_SEED[i % STATUS_SEED.length].codigo;
    const comDistribuicao = [
      'DISTRIBUIDA',
      'EM_ANDAMENTO',
      'AGUARDANDO_CONCLUSAO',
      'FINALIZADA',
    ].includes(status);

    const equipe = comDistribuicao ? EQUIPES_SEED[i % EQUIPES_SEED.length] : null;
    const membroIds = equipe ? MEMBROS_EQUIPES_SEED[equipe.id] : [];
    const fiscalUser = membroIds.length
      ? USUARIOS_SEED.find((u) => u.id === membroIds[0])
      : null;

    const recebidaDiasAtras = 45 - (i % 35);
    const dataRecebimento = isoDiasAtras(recebidaDiasAtras);

    let prazo = null;
    if (comDistribuicao) {
      if (i % 5 === 0 && status !== 'FINALIZADA') prazo = isoDiasAtras(4); // vencida
      else if (i % 4 === 1 && status !== 'FINALIZADA') prazo = isoDiasFrente(3); // próxima
      else prazo = isoDiasFrente(15 + (i % 10));
    }

    const latOffset = ((i % 5) - 2) * 0.015;
    const lonOffset = ((i % 4) - 1.5) * 0.015;
    const latitude = Number((mun.latitude + latOffset).toFixed(5));
    const longitude = Number((mun.longitude + lonOffset).toFixed(5));
    const temArea = base.areaHa != null || i % 3 === 0;
    const areaHa = base.areaHa ?? (temArea ? Number((12.5 + i * 2.1).toFixed(2)) : null);
    const areaGeometria = temArea ? poligonoRetangular(latitude, longitude, 0.005) : null;

    const concluida = status === 'FINALIZADA';
    const concluidaEm = concluida ? `${isoDiasAtras(2)}T16:30:00` : null;
    const atrasada = Boolean(prazo) && !concluida && prazo < isoDiasAtras(0);

    const categoria =
      status === 'PENDENTE' && i % 2 === 1
        ? null
        : base.categoria || CATEGORIAS_SEED[i % CATEGORIAS_SEED.length].codigo;
    const prioridade =
      status === 'PENDENTE' && i % 2 === 1
        ? null
        : base.prioridade || PRIORIDADES_SEED[i % PRIORIDADES_SEED.length].codigo;

    const fiscalizacao =
      status === 'AGUARDANDO_CONCLUSAO' || concluida
        ? {
            id: i + 1,
            data: isoDiasAtras(3),
            equipe: equipe ? { id: equipe.id, nome: equipe.nome } : null,
            atividades:
              'Vistoria in loco com georreferenciamento, registro fotográfico e oitiva de testemunhas.',
            resultado:
              'Confirmados os indícios relatados; lavrado termo de vistoria técnica para encaminhamento.',
            evidencias: 'Coordenadas coletadas via receptor GNSS e imagens datadas.',
            recomendacoes: 'Manter monitoramento remoto da área nos próximos 60 dias.',
            registradoPor: fiscalUser ? { id: fiscalUser.id, nome: fiscalUser.nome } : criador,
            registradoEm: `${isoDiasAtras(3)}T14:20:00`,
            checklist: null,
          }
        : null;

    const historico = [
      {
        id: 1000 + i * 10 + 1,
        tipo: 'CADASTRO',
        statusAnterior: null,
        statusNovo: 'PENDENTE',
        texto: 'Demanda registrada no ambiente demonstrativo.',
        usuario: criador,
        data: `${dataRecebimento}T09:15:00`,
      },
    ];
    if (status !== 'PENDENTE') {
      historico.unshift({
        id: 1000 + i * 10 + 2,
        tipo: 'TRIAGEM',
        statusAnterior: 'PENDENTE',
        statusNovo: status === 'EM_TRIAGEM' ? 'EM_TRIAGEM' : 'AGUARDANDO_DISTRIBUICAO',
        texto: 'Classificação técnica inicial realizada (dados fictícios).',
        usuario: { id: 4, nome: USUARIOS_SEED[3].nome },
        data: `${isoDiasAtras(Math.max(1, recebidaDiasAtras - 2))}T11:00:00`,
      });
    }
    if (comDistribuicao) {
      historico.unshift({
        id: 1000 + i * 10 + 3,
        tipo: 'DISTRIBUICAO',
        statusAnterior: 'AGUARDANDO_DISTRIBUICAO',
        statusNovo: 'DISTRIBUIDA',
        texto: `Distribuída para ${equipe.nome}.`,
        usuario: { id: 2, nome: USUARIOS_SEED[1].nome },
        data: `${isoDiasAtras(Math.max(1, recebidaDiasAtras - 4))}T15:30:00`,
      });
    }
    if (concluida) {
      historico.unshift({
        id: 1000 + i * 10 + 4,
        tipo: 'CONCLUSAO',
        statusAnterior: 'AGUARDANDO_CONCLUSAO',
        statusNovo: 'FINALIZADA',
        texto: 'Demanda concluída após validação do relatório de vistoria.',
        usuario: { id: 2, nome: USUARIOS_SEED[1].nome },
        data: concluidaEm,
      });
    }

    demandas.push({
      id: i + 1,
      numero: `DEM-2026/${String(i + 1).padStart(4, '0')}`,
      titulo: i < CENARIOS.length ? base.titulo : `${base.titulo} (${mun.nome})`,
      descricao: base.descricao,
      origem: base.origem || ORIGENS_SEED[i % ORIGENS_SEED.length].codigo,
      categoria,
      municipio: { id: mun.id, nome: mun.nome, bioma: mun.bioma },
      localidade: base.localidade,
      latitude,
      longitude,
      areaHa,
      areaGeometria,
      dataRecebimento,
      prioridade,
      prazoSugerido: null,
      prazo,
      status,
      atrasada,
      equipe: equipe ? { id: equipe.id, nome: equipe.nome } : null,
      fiscal: fiscalUser ? { id: fiscalUser.id, nome: fiscalUser.nome } : null,
      observacoes: null,
      resultadoFinal: concluida ? 'Fiscalização concluída com lavratura de termo técnico.' : null,
      justificativaConclusao: concluida
        ? 'Evidências documentadas e encaminhadas para arquivo administrativo.'
        : null,
      concluidaEm,
      fiscalizacao,
      documentoIds: i < 4 ? [i + 1] : [],
      historico,
      fotos: [],
      criadoPor: criador,
      criadoEm: `${dataRecebimento}T09:15:00`,
      atualizadoEm: historico[0]?.data ?? null,
    });
  }

  return demandas;
}

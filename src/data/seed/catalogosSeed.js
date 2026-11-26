// Catálogos e estrutura organizacional inicial (SEMA-MT — dados fictícios para demonstração).

const item = (codigo, rotulo, ordem) => ({ codigo, rotulo, ordem });

export const STATUS_SEED = [
  item('PENDENTE', 'Pendente', 1),
  item('EM_TRIAGEM', 'Em triagem', 2),
  item('AGUARDANDO_DISTRIBUICAO', 'Aguardando distribuição', 3),
  item('DISTRIBUIDA', 'Distribuída', 4),
  item('EM_ANDAMENTO', 'Em andamento', 5),
  item('AGUARDANDO_CONCLUSAO', 'Aguardando conclusão', 6),
  item('FINALIZADA', 'Finalizada', 7),
];

export const PRIORIDADES_SEED = [
  item('BAIXA', 'Baixa', 1),
  item('MEDIA', 'Média', 2),
  item('ALTA', 'Alta', 3),
  item('URGENTE', 'Urgente', 4),
];

export const CATEGORIAS_SEED = [
  item('DESMATAMENTO_ILEGAL', 'Desmatamento ilegal', 1),
  item('QUEIMADA_INCENDIO', 'Queimada / incêndio', 2),
  item('RECURSOS_HIDRICOS', 'Recursos hídricos', 3),
  item('FAUNA_SILVESTRE', 'Fauna silvestre', 4),
  item('PESCA_IRREGULAR', 'Pesca irregular', 5),
  item('MINERACAO_IRREGULAR', 'Mineração irregular', 6),
  item('RESIDUOS_POLUICAO', 'Resíduos e poluição', 7),
  item('AREA_PRESERVACAO_PERMANENTE', 'Área de preservação permanente', 8),
];

export const ORIGENS_SEED = [
  item('DENUNCIA', 'Denúncia', 1),
  item('MONITORAMENTO', 'Monitoramento', 2),
  item('SOLICITACAO_INSTITUCIONAL', 'Solicitação institucional', 3),
  item('ACAO_PLANEJADA', 'Ação planejada', 4),
  item('ANALISE_AMBIENTAL', 'Análise ambiental', 5),
];

export const BIOMAS_SEED = [
  item('AMAZONIA', 'Amazônia', 1),
  item('CERRADO', 'Cerrado', 2),
  item('PANTANAL', 'Pantanal', 3),
];

const mun = (id, nome, regiao, bioma, latitude, longitude) => ({
  id,
  nome,
  regiao,
  bioma,
  latitude,
  longitude,
});

// Municípios reais de Mato Grosso (referência IBGE) distribuídos pelos 3 biomas.
export const MUNICIPIOS_SEED = [
  mun(5103403, 'Cuiabá', 'Baixada Cuiabana', 'CERRADO', -15.601, -56.097),
  mun(5108402, 'Várzea Grande', 'Baixada Cuiabana', 'CERRADO', -15.646, -56.132),
  mun(5107602, 'Rondonópolis', 'Sul', 'CERRADO', -16.47, -54.636),
  mun(5107909, 'Sinop', 'Norte', 'AMAZONIA', -11.864, -55.503),
  mun(5107925, 'Sorriso', 'Médio-Norte', 'CERRADO', -12.542, -55.721),
  mun(5105259, 'Lucas do Rio Verde', 'Médio-Norte', 'CERRADO', -13.058, -55.904),
  mun(5100250, 'Alta Floresta', 'Extremo Norte', 'AMAZONIA', -9.876, -56.086),
  mun(5102504, 'Cáceres', 'Sudoeste', 'PANTANAL', -16.07, -57.68),
  mun(5101902, 'Barra do Garças', 'Leste', 'CERRADO', -15.89, -52.257),
  mun(5107958, 'Tangará da Serra', 'Médio-Norte', 'CERRADO', -14.622, -57.493),
  mun(5107040, 'Primavera do Leste', 'Sudeste', 'CERRADO', -15.558, -54.296),
  mun(5106505, 'Poconé', 'Pantanal', 'PANTANAL', -16.257, -56.622),
  mun(5103502, 'Colíder', 'Norte', 'AMAZONIA', -10.81, -55.46),
  mun(5105150, 'Juína', 'Noroeste', 'AMAZONIA', -11.378, -58.741),
  mun(5106422, 'Peixoto de Azevedo', 'Norte', 'AMAZONIA', -10.225, -54.981),
  mun(5105507, 'Vila Bela da Santíssima Trindade', 'Oeste', 'AMAZONIA', -15.008, -59.951),
];

export const SETORES_SEED = [
  { id: 1, sigla: 'GAB-SEMA', nome: 'Gabinete Executivo (Demonstração)', ativo: true },
  {
    id: 2,
    sigla: 'SUFISC',
    nome: 'Superintendência de Fiscalização Ambiental (Demonstração)',
    ativo: true,
  },
  {
    id: 3,
    sigla: 'SUDOC',
    nome: 'Coordenadoria de Gestão Documental e Inteligência (Demonstração)',
    ativo: true,
  },
  {
    id: 4,
    sigla: 'NUREG-N',
    nome: 'Núcleo Regional Norte — Sinop/Alta Floresta (Demonstração)',
    ativo: true,
  },
];

export const USUARIOS_SEED = [
  {
    id: 1,
    nome: 'Helena Vasconcelos',
    email: 'admin@semanexus.demo',
    perfil: 'ADMIN',
    setorId: 1,
    ativo: true,
  },
  {
    id: 2,
    nome: 'Ricardo Almeida',
    email: 'gestor@semanexus.demo',
    perfil: 'GESTOR',
    setorId: 2,
    ativo: true,
  },
  {
    id: 3,
    nome: 'Marcos Ferreira',
    email: 'fiscal@semanexus.demo',
    perfil: 'FISCAL',
    setorId: 2,
    ativo: true,
  },
  {
    id: 4,
    nome: 'Camila Nogueira',
    email: 'analista@semanexus.demo',
    perfil: 'ANALISTA',
    setorId: 3,
    ativo: true,
  },
  {
    id: 5,
    nome: 'Paulo Henrique Souza',
    email: 'consulta@semanexus.demo',
    perfil: 'CONSULTA',
    setorId: 1,
    ativo: true,
  },
  {
    id: 6,
    nome: 'Juliana Campos',
    email: 'juliana.campos@semanexus.demo',
    perfil: 'FISCAL',
    setorId: 4,
    ativo: true,
  },
  {
    id: 7,
    nome: 'Rafael Mendonça',
    email: 'rafael.mendonca@semanexus.demo',
    perfil: 'FISCAL',
    setorId: 2,
    ativo: true,
  },
  {
    id: 8,
    nome: 'Larissa Tavares',
    email: 'larissa.tavares@semanexus.demo',
    perfil: 'FISCAL',
    setorId: 2,
    ativo: true,
  },
];

export const EQUIPES_SEED = [
  {
    id: 1,
    nome: 'Equipe Cerrado — Baixada Cuiabana',
    setorId: 2,
    responsavelId: 3,
    ativo: true,
  },
  {
    id: 2,
    nome: 'Equipe Amazônia Norte — Sinop',
    setorId: 4,
    responsavelId: 6,
    ativo: true,
  },
  {
    id: 3,
    nome: 'Equipe Pantanal — Cáceres/Poconé',
    setorId: 2,
    responsavelId: 7,
    ativo: true,
  },
  {
    id: 4,
    nome: 'Equipe Araguaia — Leste',
    setorId: 2,
    responsavelId: 8,
    ativo: true,
  },
];

export const MEMBROS_EQUIPES_SEED = {
  1: [3, 7],
  2: [6],
  3: [7, 8],
  4: [8, 3],
};

export const SENHA_DEMO_PADRAO = 'demo1234';

export const PERFIS_DEMO_LISTA = [
  {
    perfil: 'ADMIN',
    nome: 'Administrador',
    descricao: 'Acesso total, gestão administrativa e Painel do Sistema',
    email: 'admin@semanexus.demo',
  },
  {
    perfil: 'GESTOR',
    nome: 'Gestor',
    descricao: 'Indicadores, distribuição de demandas, prazos e produtividade',
    email: 'gestor@semanexus.demo',
  },
  {
    perfil: 'FISCAL',
    nome: 'Fiscal Ambiental',
    descricao: 'Vistorias em campo, checklists, evidências e conclusão',
    email: 'fiscal@semanexus.demo',
  },
  {
    perfil: 'ANALISTA',
    nome: 'Analista Ambiental',
    descricao: 'Triagem técnica, biblioteca documental, análise e comparação',
    email: 'analista@semanexus.demo',
  },
  {
    perfil: 'CONSULTA',
    nome: 'Consulta',
    descricao: 'Visualização institucional somente leitura',
    email: 'consulta@semanexus.demo',
  },
];

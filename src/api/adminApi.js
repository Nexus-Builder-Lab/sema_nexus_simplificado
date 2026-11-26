import {
  getEquipes,
  getMembrosEquipes,
  getSetores,
  getUsuarios,
  proximoIdDe,
  registrarAuditoria,
  saveEquipes,
  saveMembrosEquipes,
  saveSetores,
  saveUsuarios,
} from '../repositories/demoStore.js';
import { listarEquipes } from './catalogosApi.js';
import { criarErroApi } from './httpClient.js';

const PERFIS = ['ADMIN', 'GESTOR', 'FISCAL', 'ANALISTA', 'CONSULTA'];

const siglaSetor = (setorId) => getSetores().find((s) => s.id === setorId)?.sigla ?? null;

function usuarioDto(u) {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil,
    setorId: u.setorId ?? null,
    setorSigla: siglaSetor(u.setorId),
    ativo: u.ativo,
    ultimoAcesso: null,
    criadoEm: u.criadoEm ?? '2026-11-01T10:00:00',
  };
}

function validarUsuario(corpo, criando) {
  const erros = [];
  if (!corpo.nome?.trim()) erros.push({ campo: 'nome', mensagem: 'Informe o nome.' });
  if (!corpo.email?.trim()) erros.push({ campo: 'email', mensagem: 'Informe o e-mail.' });
  if (!PERFIS.includes(corpo.perfil)) erros.push({ campo: 'perfil', mensagem: 'Perfil inválido.' });
  if ((criando || corpo.senha) && (!corpo.senha || corpo.senha.length < 8 || corpo.senha.length > 72)) {
    erros.push({ campo: 'senha', mensagem: 'A senha deve ter entre 8 e 72 caracteres.' });
  }
  if (corpo.setorId != null && !getSetores().some((s) => s.id === Number(corpo.setorId))) {
    erros.push({ campo: 'setorId', mensagem: 'Setor inexistente.' });
  }
  return erros;
}

const ehUltimoAdminAtivo = (usuarios, u) =>
  u.perfil === 'ADMIN' && u.ativo && usuarios.filter((x) => x.perfil === 'ADMIN' && x.ativo).length === 1;

export async function listarUsuarios({ q, perfil, ativo, page = 0, size = 20 } = {}) {
  const busca = String(q ?? '').trim().toLowerCase();
  const todos = getUsuarios()
    .filter(
      (u) =>
        (!busca || u.nome.toLowerCase().includes(busca) || u.email.toLowerCase().includes(busca)) &&
        (!perfil || u.perfil === perfil) &&
        (ativo == null || ativo === '' || String(u.ativo) === String(ativo)),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  return {
    content: todos.slice(page * size, page * size + size).map(usuarioDto),
    page,
    size,
    totalElements: todos.length,
    totalPages: Math.max(1, Math.ceil(todos.length / size)),
  };
}

export async function criarUsuario(corpo) {
  const erros = validarUsuario(corpo, true);
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const usuarios = getUsuarios();
  const email = corpo.email.trim();
  if (usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw criarErroApi(409, 'Conflito', 'E-mail já cadastrado.');
  }

  const novo = {
    id: proximoIdDe(usuarios, 100),
    nome: corpo.nome.trim(),
    email,
    perfil: corpo.perfil,
    setorId: corpo.setorId != null ? Number(corpo.setorId) : null,
    senha: corpo.senha,
    ativo: true,
    criadoEm: new Date().toISOString().slice(0, 19),
  };
  saveUsuarios([...usuarios, novo]);
  registrarAuditoria({
    acao: 'CRIAR',
    entidade: 'USUARIO',
    entidadeId: novo.id,
    detalhe: `Usuário ${novo.nome} (${novo.perfil}) criado na demonstração.`,
  });
  return usuarioDto(novo);
}

export async function atualizarUsuario(id, corpo) {
  const usuarios = getUsuarios();
  const idx = usuarios.findIndex((x) => x.id === Number(id));
  if (idx < 0) throw criarErroApi(404, 'Não encontrado', 'Usuário inexistente.');

  const erros = validarUsuario(corpo, false);
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const atual = usuarios[idx];
  if (corpo.perfil !== 'ADMIN' && ehUltimoAdminAtivo(usuarios, atual)) {
    throw criarErroApi(409, 'Conflito', 'Não é possível rebaixar o último administrador ativo.');
  }

  const atualizado = {
    ...atual,
    nome: corpo.nome.trim(),
    email: corpo.email.trim(),
    perfil: corpo.perfil,
    setorId: corpo.setorId != null ? Number(corpo.setorId) : null,
    ...(corpo.senha ? { senha: corpo.senha } : {}),
  };
  usuarios[idx] = atualizado;
  saveUsuarios(usuarios);
  registrarAuditoria({
    acao: 'ATUALIZAR',
    entidade: 'USUARIO',
    entidadeId: atualizado.id,
    detalhe: `Usuário ${atualizado.nome} atualizado.`,
  });
  return usuarioDto(atualizado);
}

export async function alterarAtivacao(id, ativo) {
  const usuarios = getUsuarios();
  const idx = usuarios.findIndex((x) => x.id === Number(id));
  if (idx < 0) throw criarErroApi(404, 'Não encontrado', 'Usuário inexistente.');

  const atual = usuarios[idx];
  if (!ativo && ehUltimoAdminAtivo(usuarios, atual)) {
    throw criarErroApi(409, 'Conflito', 'Não é possível desativar o último administrador ativo.');
  }
  atual.ativo = Boolean(ativo);
  saveUsuarios(usuarios);
  registrarAuditoria({
    acao: ativo ? 'ATIVAR' : 'DESATIVAR',
    entidade: 'USUARIO',
    entidadeId: atual.id,
    detalhe: `Usuário ${atual.nome} ${ativo ? 'ativado' : 'desativado'}.`,
  });
  return usuarioDto(atual);
}

export async function listarSetores() {
  return getSetores();
}

export async function criarSetor(corpo) {
  const erros = [];
  if (!corpo.sigla?.trim()) erros.push({ campo: 'sigla', mensagem: 'Informe a sigla.' });
  if (!corpo.nome?.trim()) erros.push({ campo: 'nome', mensagem: 'Informe o nome.' });
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const setores = getSetores();
  const sigla = corpo.sigla.trim().toUpperCase();
  if (setores.some((s) => s.sigla === sigla)) {
    throw criarErroApi(409, 'Conflito', 'Sigla já cadastrada.');
  }
  const novo = {
    id: proximoIdDe(setores, 10),
    sigla,
    nome: corpo.nome.trim(),
    ativo: corpo.ativo ?? true,
  };
  saveSetores([...setores, novo]);
  registrarAuditoria({
    acao: 'CRIAR',
    entidade: 'SETOR',
    entidadeId: novo.id,
    detalhe: `Setor ${novo.sigla} criado.`,
  });
  return novo;
}

export async function atualizarSetor(id, corpo) {
  const setores = getSetores();
  const idx = setores.findIndex((s) => s.id === Number(id));
  if (idx < 0) throw criarErroApi(404, 'Não encontrado', 'Setor inexistente.');

  const sigla = String(corpo.sigla ?? '').trim().toUpperCase();
  if (setores.some((s) => s.id !== Number(id) && s.sigla === sigla)) {
    throw criarErroApi(409, 'Conflito', 'Sigla já cadastrada.');
  }
  setores[idx] = {
    ...setores[idx],
    sigla,
    nome: corpo.nome.trim(),
    ativo: corpo.ativo ?? setores[idx].ativo,
  };
  saveSetores(setores);
  registrarAuditoria({
    acao: 'ATUALIZAR',
    entidade: 'SETOR',
    entidadeId: id,
    detalhe: `Setor ${sigla} atualizado.`,
  });
  return setores[idx];
}

export async function criarEquipe(corpo) {
  const erros = [];
  const setorId = Number(corpo.setorId);
  if (!corpo.nome?.trim()) erros.push({ campo: 'nome', mensagem: 'Informe o nome.' });
  if (!getSetores().some((s) => s.id === setorId)) {
    erros.push({ campo: 'setorId', mensagem: 'Selecione o setor.' });
  }
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const equipes = getEquipes();
  if (equipes.some((e) => e.setorId === setorId && e.nome === corpo.nome.trim())) {
    throw criarErroApi(409, 'Conflito', 'Já existe equipe com esse nome no setor.');
  }

  const nova = {
    id: proximoIdDe(equipes, 10),
    nome: corpo.nome.trim(),
    setorId,
    ativo: corpo.ativo ?? true,
    responsavelId: corpo.responsavelId ? Number(corpo.responsavelId) : null,
  };
  saveEquipes([...equipes, nova]);
  const membros = getMembrosEquipes();
  membros[nova.id] = nova.responsavelId ? [nova.responsavelId] : [];
  saveMembrosEquipes(membros);
  registrarAuditoria({
    acao: 'CRIAR',
    entidade: 'EQUIPE',
    entidadeId: nova.id,
    detalhe: `Equipe ${nova.nome} criada.`,
  });
  const todas = await listarEquipes();
  return todas.find((e) => e.id === nova.id);
}

export async function atualizarEquipe(id, corpo) {
  const equipes = getEquipes();
  const idx = equipes.findIndex((e) => e.id === Number(id));
  if (idx < 0) throw criarErroApi(404, 'Não encontrado', 'Equipe inexistente.');
  if (!corpo.nome?.trim()) {
    throw criarErroApi(400, 'Dados inválidos', 'Informe o nome.', [{ campo: 'nome', mensagem: 'Informe o nome.' }]);
  }
  equipes[idx] = {
    ...equipes[idx],
    nome: corpo.nome.trim(),
    setorId: Number(corpo.setorId),
    ativo: corpo.ativo ?? equipes[idx].ativo,
    responsavelId: corpo.responsavelId ? Number(corpo.responsavelId) : null,
  };
  saveEquipes(equipes);
  if (equipes[idx].responsavelId) {
    const membros = getMembrosEquipes();
    const lista = membros[equipes[idx].id] ?? [];
    if (!lista.includes(equipes[idx].responsavelId)) {
      membros[equipes[idx].id] = [...lista, equipes[idx].responsavelId];
      saveMembrosEquipes(membros);
    }
  }
  const todas = await listarEquipes();
  return todas.find((e) => e.id === Number(id));
}

export async function substituirMembros(equipeId, corpo) {
  const equipes = getEquipes();
  const eq = equipes.find((e) => e.id === Number(equipeId));
  if (!eq) throw criarErroApi(404, 'Não encontrado', 'Equipe inexistente.');

  const usuarios = getUsuarios();
  const ids = (corpo.usuarioIds ?? []).map(Number);
  if (ids.some((id) => !usuarios.find((u) => u.id === id)?.ativo)) {
    throw criarErroApi(400, 'Dados inválidos', 'Só usuários ativos podem ser membros.');
  }

  const membros = getMembrosEquipes();
  membros[eq.id] = ids;
  saveMembrosEquipes(membros);

  if (corpo.responsavelId != null) {
    eq.responsavelId = Number(corpo.responsavelId);
  }
  if (eq.responsavelId && !ids.includes(eq.responsavelId)) {
    eq.responsavelId = null;
  }
  saveEquipes(equipes);
  registrarAuditoria({
    acao: 'ATUALIZAR',
    entidade: 'EQUIPE',
    entidadeId: eq.id,
    detalhe: `Composição de membros da equipe ${eq.nome} atualizada.`,
  });
  const todas = await listarEquipes();
  return todas.find((e) => e.id === eq.id);
}

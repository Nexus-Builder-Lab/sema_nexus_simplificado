import { getSession, getToken } from '../auth/sessionStore.js';
import {
  PERFIS_DEMO_LISTA,
  SENHA_DEMO_PADRAO,
} from '../data/seed/catalogosSeed.js';
import {
  getSetores,
  getUsuarios,
  registrarAuditoria,
} from '../repositories/demoStore.js';
import { criarErroApi } from './httpClient.js';

const ALIAS_SENHA = new Map([
  ['admin@admin.com', 'admin@semanexus.demo'],
]);

function enriquecerUsuario(u) {
  const setor = getSetores().find((s) => s.id === u.setorId);
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil,
    setorId: u.setorId ?? null,
    setorSigla: setor?.sigla ?? null,
    ativo: u.ativo,
  };
}

export async function config() {
  return {
    demo: true,
    versaoDemonstrativa: true,
    perfisDemo: PERFIS_DEMO_LISTA,
  };
}

export async function login(email, senha) {
  const emailNorm = String(email ?? '').trim().toLowerCase();
  const senhaStr = String(senha ?? '');
  const erros = [];
  if (!emailNorm) erros.push({ campo: 'email', mensagem: 'Informe o e-mail.' });
  if (!senhaStr) erros.push({ campo: 'senha', mensagem: 'Informe a senha.' });
  if (erros.length) {
    throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);
  }

  const emailResolvido = ALIAS_SENHA.get(emailNorm) ?? emailNorm;
  const usuarios = getUsuarios();
  const usuario = usuarios.find(
    (u) => u.email.toLowerCase() === emailResolvido || u.email.toLowerCase() === emailNorm,
  );

  const senhaValida =
    senhaStr === SENHA_DEMO_PADRAO ||
    (emailNorm === 'admin@admin.com' && senhaStr === '12345678') ||
    (usuario?.senha && senhaStr === usuario.senha);

  if (!usuario || !usuario.ativo || !senhaValida) {
    throw criarErroApi(401, 'Não autenticado', 'E-mail ou senha inválidos.');
  }

  const usuarioDto = enriquecerUsuario(usuario);
  registrarAuditoria({
    acao: 'LOGIN',
    entidade: 'USUARIO',
    entidadeId: usuarioDto.id,
    detalhe: `Login demonstrativo (${usuarioDto.perfil}).`,
    usuario: usuarioDto,
  });

  return {
    token: `demo-token-${usuarioDto.perfil.toLowerCase()}-${usuarioDto.id}`,
    expiresIn: 86400,
    usuario: usuarioDto,
  };
}

export async function loginDemo(perfil) {
  const perfilNorm = String(perfil ?? '').trim().toUpperCase();
  const usuarios = getUsuarios();
  const usuario = usuarios.find((u) => u.perfil === perfilNorm && u.ativo);
  if (!usuario) {
    throw criarErroApi(404, 'Não encontrado', 'Perfil sem usuário demonstrativo ativo.');
  }
  const usuarioDto = enriquecerUsuario(usuario);
  registrarAuditoria({
    acao: 'LOGIN',
    entidade: 'USUARIO',
    entidadeId: usuarioDto.id,
    detalhe: `Acesso rápido demonstrativo (${usuarioDto.perfil}).`,
    usuario: usuarioDto,
  });
  return {
    token: `demo-token-${usuarioDto.perfil.toLowerCase()}-${usuarioDto.id}`,
    expiresIn: 86400,
    usuario: usuarioDto,
  };
}

export async function logout() {
  const atual = getSession()?.usuario;
  if (atual) {
    registrarAuditoria({
      acao: 'LOGOUT',
      entidade: 'USUARIO',
      entidadeId: atual.id,
      detalhe: 'Encerramento da sessão demonstrativa.',
      usuario: atual,
    });
  }
}

export async function me() {
  const token = getToken();
  const sessao = getSession();
  if (!token || !sessao?.usuario) {
    throw criarErroApi(401, 'Não autenticado', 'Sessão demonstrativa não iniciada.');
  }
  const atualizado = getUsuarios().find((u) => u.id === sessao.usuario.id);
  if (!atualizado || !atualizado.ativo) {
    throw criarErroApi(401, 'Não autenticado', 'Usuário inativo.');
  }
  return enriquecerUsuario(atualizado);
}

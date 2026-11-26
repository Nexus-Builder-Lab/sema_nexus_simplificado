import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App.jsx';
import * as authApi from '../api/authApi.js';
import * as comparacaoApi from '../api/comparacaoApi.js';
import * as demandasApi from '../api/demandasApi.js';
import * as documentosApi from '../api/documentosApi.js';
import * as sistemaApi from '../api/sistemaApi.js';
import { saveSession } from '../auth/sessionStore.js';

describe('SEMA NEXUS — Versão Demonstrativa (persistência local e UI)', () => {
  it('autentica todos os 5 perfis demonstrativos e persiste sessão', async () => {
    for (const perfil of ['ADMIN', 'GESTOR', 'FISCAL', 'ANALISTA', 'CONSULTA']) {
      const res = await authApi.loginDemo(perfil);
      expect(res.usuario.perfil).toBe(perfil);
      expect(res.token).toContain(perfil.toLowerCase());
    }
    const loginManual = await authApi.login('admin@semanexus.demo', 'demo1234');
    expect(loginManual.usuario.perfil).toBe('ADMIN');
  });

  it('cadastra demanda, executa triagem e persiste no localStorage', async () => {
    await authApi.loginDemo('ADMIN');
    const criada = await demandasApi.cadastrarDemanda({
      titulo: 'Vistoria demonstrativa de teste persistente',
      descricao: 'Relato de teste para verificar persistência local.',
      origem: 'DENUNCIA',
      municipioId: 5103403,
      dataRecebimento: '2026-11-10',
    });
    expect(criada.id).toBeGreaterThan(20);
    expect(criada.status).toBe('PENDENTE');

    const emTriagem = await demandasApi.iniciarTriagem(criada.id);
    expect(emTriagem.status).toBe('EM_TRIAGEM');

    const buscada = await demandasApi.detalharDemanda(criada.id);
    expect(buscada.titulo).toBe('Vistoria demonstrativa de teste persistente');
  });

  it('envia documento local, compara A x B e retorna aviso de IA desativada', async () => {
    await authApi.loginDemo('ANALISTA');
    const arquivo = new File(['Área outorgada: 90 ha\nPrazo: 12 dias'], 'laudo-teste.txt', {
      type: 'text/plain',
    });
    const doc = await documentosApi.enviarDocumento(
      {
        titulo: 'Laudo de Teste Local',
        descricao: 'Documento criado no teste automatizado.',
        categoria: 'Relatório técnico',
        tipo: 'Laudo',
        dataDocumento: '2026-11-10',
        municipioId: '5103403',
        palavrasChave: ['teste'],
      },
      arquivo,
    );
    expect(doc.textoExtraido).toContain('90 ha');

    const cmp = await comparacaoApi.compararDocumentos(1, 2);
    expect(cmp.diffLinhas.length).toBeGreaterThan(0);
    expect(cmp.similaridade).toBeGreaterThan(0);

    const exp = await comparacaoApi.explicarComparacao(1, 2);
    expect(exp.resumoGeradoPorIa).toBe(false);
    expect(exp.grandezas.length).toBeGreaterThan(0);
  });

  it('retorna estado completo do Painel do Sistema adaptado à edição Vercel', async () => {
    const painel = await sistemaApi.obterPainel();
    expect(painel.edicaoDemonstrativa).toBe(true);
    expect(painel.modulos).toHaveLength(4);
    expect(painel.ia.agentes).toHaveLength(6);
    expect(painel.integracoes.banco.situacao).toBe('VERSAO_COMPLETA');
    expect(painel.integracoes.apiJava.situacao).toBe('VERSAO_COMPLETA');
    expect(painel.ia.ollama.situacao).toBe('DESATIVADO_DEMO');
  });

  it('renderiza tela de login com selo da versão demonstrativa e permite entrar no Painel do Sistema', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/VERSÃO SIMPLIFICADA \(DEMONSTRAÇÃO\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/ATENÇÃO: ESTA É APENAS UMA VERSÃO SIMPLIFICADA DE DEMONSTRAÇÃO/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ver todas as diferenças da versão completa/i }));
    expect(
      await screen.findByText(/Diferenças: Versão Simplificada vs\. Versão Completa/i),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Entendi/i }));

    const btnAdmin = await screen.findByRole('button', { name: /Entrar como Administrador/i });
    await user.click(btnAdmin);

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Painel do sistema/i }).length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText(/Visão Geral · Versão Simplificada/i)).toBeInTheDocument();
  });

  it('exibe todas as 7 abas do Painel do Sistema e avisos claros na versão demonstrativa', async () => {
    const user = userEvent.setup();
    saveSession(await authApi.loginDemo('ADMIN'));
    render(
      <MemoryRouter initialEntries={['/sistema/painel']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Edição Demonstrativa \(Vercel\)/i)).toBeInTheDocument();
    for (const aba of [
      'Visão geral',
      'Arquitetura',
      'Módulos',
      'Perfis e permissões',
      'Agentes de IA',
      'Integrações',
      'Desenvolvimento',
    ]) {
      const tab = screen.getByRole('tab', { name: new RegExp(aba, 'i') });
      await user.click(tab);
      expect(tab).toHaveAttribute('aria-selected', 'true');
    }
  });
});

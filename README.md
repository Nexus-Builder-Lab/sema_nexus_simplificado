# SEMA NEXUS — Versão Demonstrativa (Vercel)

Edição demonstrativa **independente** do sistema **SEMA Nexus (SEMA ALERTA)**, preparada para hospedagem gratuita como aplicação estática na **Vercel**, preservando integralmente a identidade visual, navegação, mapas de Mato Grosso, gráficos, fluxos operacionais e o **Painel do Sistema**.

> **Importante:** os repositórios originais completos ([`Sema_Nexus_API`](https://github.com/Nexus-Builder-Lab/Sema_Nexus_API) e [`Sema_Nexus_Web`](https://github.com/Nexus-Builder-Lab/Sema_Nexus_Web)) permanecem completamente intactos. Esta pasta é um projeto autônomo em branch/repositório exclusivo (`sema-nexus-simplificado`).

---

## 1. Comparativo: Versão Completa vs. Versão Demonstrativa

| Camada / Recurso | SEMA Nexus (Versão Completa) | SEMA Nexus Simplificado (Vercel) |
|---|---|---|
| **Interface Web** | React 18 + Vite + Bootstrap 5.3 + Sass | **Preservada 100%** |
| **Backend** | Java 21 + Spring Boot 3.5 | **Simulado localmente** em JavaScript (`src/api/` + `src/repositories/`) |
| **Banco de Dados** | Oracle Database 23ai Free + Flyway (`V1`–`V16`) | **Persistência local no navegador** (`localStorage` + `IndexedDB`) |
| **Autenticação** | JWT stateless + revogação no banco | **Autenticação demonstrativa local** (sobrevive a `F5` e reabertura) |
| **Agentes de IA & LLMs** | Ollama (modelos locais) e Claude (API externa) | **Telas e cards preservados** com aviso claro de IA desativada nesta edição |
| **Infraestrutura** | Docker Compose + Nginx + volumes de disco | **Hospedagem estática gratuita na Vercel** (`vercel.json`) |
| **Mapas & INPE** | Malha IBGE local + INPE sincronizado + Esri proxy + OSM | **Malha IBGE local (142 municípios de MT)** + amostra local INPE + OSM online |

---

## 2. Credenciais Demonstrativas

> **Aviso de segurança:** esta aplicação não possui backend real nem armazena segredos. Os usuários e senhas abaixo servem **exclusivamente** para demonstração pública.

Na tela `/login`, você pode entrar com **1 clique** pelos cartões de perfil ou preencher manualmente:

| Perfil | E-mail | Senha | Escopo |
|---|---|---|---|
| **Administrador** | `admin@semanexus.demo` | `demo1234` | Acesso total, Administração (`/admin/*`) e Painel do Sistema |
| **Gestor** | `gestor@semanexus.demo` | `demo1234` | Dashboards executivos, distribuição, prazos e produtividade |
| **Fiscal Ambiental** | `fiscal@semanexus.demo` | `demo1234` | Vistorias, checklists, atividades e fotos em campo |
| **Analista Ambiental** | `analista@semanexus.demo` | `demo1234` | Triagem técnica, biblioteca documental, análise e comparação |
| **Consulta** | `consulta@semanexus.demo` | `demo1234` | Visualização institucional somente leitura |

Todas as demandas, edições, triagens, distribuições, documentos, fotos, usuários e auditorias criadas durante a navegação ficam salvas no `localStorage` (`sema_nexus_demo_v1:*`) e `IndexedDB` (`sema_nexus_demo_blobs`). Para reiniciar os dados fictícios originais a qualquer momento, clique em **Restaurar dados** na faixa superior.

---

## 3. Execução Local

Pré-requisitos: Node.js 20+.

```bash
npm install
npm run dev
```

Outros comandos:

```bash
npm run lint     # Verificação ESLint
npm test         # Suíte de testes Vitest
npm run build    # Build de produção em dist/
npm run preview  # Pré-visualização local do build
```

---

## 4. Implantação Gratuita na Vercel

O projeto já inclui [`vercel.json`](./vercel.json) com reescrita de rotas SPA para o React Router e cabeçalhos de cache/segurança.

1. Acesse [vercel.com](https://vercel.com) e clique em **Add New… → Project**.
2. Importe o repositório **`Nexus-Builder-Lab/sema_nexus_simplificado`** (branch **`sema-nexus-simplificado`**).
3. Confirme as configurações detectadas automaticamente:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Não é necessário configurar nenhuma variável de ambiente.
5. Clique em **Deploy**.

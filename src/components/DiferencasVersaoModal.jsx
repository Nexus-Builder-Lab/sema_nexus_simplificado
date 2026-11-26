import { CheckCircle2, Info, ServerOff } from 'lucide-react';
import Modal from './Modal.jsx';

const COMPARATIVO = [
  {
    area: 'Backend e Regras de Negócio',
    simplificada:
      'Simulados localmente no navegador em JavaScript (src/api/* + src/repositories/*), sem servidor externo.',
    completa:
      'API REST em Java 21 + Spring Boot 3.5 executando regras transacionais, validações e integrações.',
  },
  {
    area: 'Banco de Dados e Anexos',
    simplificada:
      'Dados fictícios salvos no localStorage e anexos/fotos no IndexedDB deste navegador (botão Restaurar dados reinicia tudo).',
    completa:
      'Oracle Database 23ai Free com migrations Flyway (V1–V16) e armazenamento em volumes Docker no servidor.',
  },
  {
    area: 'Autenticação e Permissões',
    simplificada:
      'Login demonstrativo em 1 clique ou senha demo1234 para os 5 perfis, com verificação apenas no navegador.',
    completa:
      'Autenticação JWT stateless com hash BCrypt, revogação por token (jti) e RBAC imposto no servidor.',
  },
  {
    area: 'Agentes de Inteligência Artificial (6 agentes)',
    simplificada:
      'Telas e cards preservados, porém inferência de LLM desativada (sem custo nem backend) com avisos claros.',
    completa:
      'Execução real com Ollama (modelos locais) ou Claude (API externa), streaming SSE e validação de citações.',
  },
  {
    area: 'Geoprocessamento, INPE e Satélite',
    simplificada:
      'Malha IBGE local (142 municípios de MT), amostra estática do INPE e OpenStreetMap online. Satélite Esri desativado.',
    completa:
      'Sincronização automática periódica com INPE (Queimadas/DETER) e satélite Esri via proxy Nginx (ESRI_API_KEY).',
  },
  {
    area: 'Infraestrutura e Hospedagem',
    simplificada:
      'Aplicação estática independente pronta para hospedagem gratuita na Vercel (zero variáveis de ambiente).',
    completa:
      'Orquestração completa via Docker Compose (API, Oracle 23ai, Nginx, Ollama e volumes internos).',
  },
];

/** Modal comparativo entre a Versão Simplificada (Vercel) e a Versão Completa do SEMA Nexus. */
export default function DiferencasVersaoModal({ show, onClose }) {
  if (!show) return null;

  return (
    <Modal
      title="Diferenças: Versão Simplificada vs. Versão Completa"
      onClose={onClose}
      size="lg"
    >
      <div className="modal-body">
        <div className="alert alert-warning d-flex gap-2 align-items-start py-2 mb-3" role="note">
          <Info size={18} className="flex-shrink-0 mt-1" aria-hidden="true" />
          <div className="small">
            <strong>Esta é apenas uma versão simplificada para demonstração pública.</strong> Ela
            preserva a aparência, navegação e fluxos principais do SEMA Nexus sem depender de
            servidor Java, banco Oracle, Docker ou modelos de IA.
          </div>
        </div>

        <div className="nx-diff-grid">
          {COMPARATIVO.map((item) => (
            <section key={item.area} className="nx-diff-item">
              <h3 className="h6 mb-2">{item.area}</h3>
              <div className="row g-2 small">
                <div className="col-md-6">
                  <div className="nx-diff-box nx-diff-box-demo">
                    <div className="fw-semibold mb-1 d-flex align-items-center gap-1">
                      <ServerOff size={14} aria-hidden="true" />
                      Versão Simplificada (esta edição)
                    </div>
                    <p className="mb-0">{item.simplificada}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="nx-diff-box nx-diff-box-full">
                    <div className="fw-semibold mb-1 d-flex align-items-center gap-1">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      Versão Completa (SEMA Nexus)
                    </div>
                    <p className="mb-0">{item.completa}</p>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
          Entendi
        </button>
      </div>
    </Modal>
  );
}

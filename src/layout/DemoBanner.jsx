import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import DiferencasVersaoModal from '../components/DiferencasVersaoModal.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toasts.jsx';
import { restaurarDadosDemonstracao } from '../repositories/demoStore.js';

export const DEMO_TEXT = 'VERSÃO SIMPLIFICADA (DEMONSTRAÇÃO)';

/** Faixa fixa de destaque exibida no topo do layout. */
export default function DemoBanner({ comAcoes = true }) {
  const [confirmando, setConfirmando] = useState(false);
  const [restaurando, setRestaurando] = useState(false);
  const [diferencasAberto, setDiferencasAberto] = useState(false);
  const toast = useToast?.();

  async function confirmarRestauracao() {
    setRestaurando(true);
    try {
      await restaurarDadosDemonstracao();
      setConfirmando(false);
      toast?.showToast?.({ message: 'Dados iniciais da demonstração restaurados.' });
      window.location.reload();
    } finally {
      setRestaurando(false);
    }
  }

  return (
    <>
      <div className="nx-demo-banner" role="note" aria-label="Aviso de versão simplificada">
        <Icon name="alert" />
        <span>{DEMO_TEXT}</span>
        <span className="fw-normal d-none d-lg-inline">
          · Sem backend Java, banco Oracle 23ai ou IA ativa · Persistência local no navegador
        </span>
        <span className="ms-auto d-inline-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-sm btn-outline-dark py-0 px-2 nx-demo-diff-btn"
            onClick={() => setDiferencasAberto(true)}
          >
            Ver diferenças da versão completa
          </button>
          {comAcoes && (
            <>
              <Link
                to="/sistema/painel"
                className="text-decoration-underline text-reset fw-normal small d-none d-sm-inline"
              >
                Painel do sistema
              </Link>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-reset text-decoration-underline fw-normal d-none d-sm-inline"
                onClick={() => setConfirmando(true)}
              >
                Restaurar dados
              </button>
            </>
          )}
        </span>
      </div>
      <DiferencasVersaoModal show={diferencasAberto} onClose={() => setDiferencasAberto(false)} />
      {comAcoes && confirmando && (
        <ConfirmDialog
          show
          title="Restaurar dados da demonstração"
          message="Isso apagará alterações, demandas, documentos e fotos criados neste navegador e restaurará os dados fictícios iniciais."
          confirmLabel="Restaurar dados"
          variant="warning"
          busy={restaurando}
          onConfirm={confirmarRestauracao}
          onCancel={() => setConfirmando(false)}
        />
      )}
    </>
  );
}

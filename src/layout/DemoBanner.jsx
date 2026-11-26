import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toasts.jsx';
import { restaurarDadosDemonstracao } from '../repositories/demoStore.js';

export const DEMO_TEXT = 'SEMA NEXUS — VERSÃO DEMONSTRATIVA';

/** Faixa fixa discreta exibida em todas as páginas do layout. */
export default function DemoBanner({ comAcoes = true }) {
  const [confirmando, setConfirmando] = useState(false);
  const [restaurando, setRestaurando] = useState(false);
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
      <div className="nx-demo-banner" role="note" aria-label="Aviso de versão demonstrativa">
        <Icon name="alert" />
        <span>{DEMO_TEXT}</span>
        <span className="fw-normal d-none d-md-inline">
          · Ambiente público independente (Vercel) · Persistência local · Dados fictícios
        </span>
        {comAcoes && (
          <span className="ms-auto d-none d-sm-inline-flex align-items-center gap-2">
            <Link
              to="/sistema/painel"
              className="text-decoration-underline text-reset fw-normal small"
            >
              Painel do sistema
            </Link>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-reset text-decoration-underline fw-normal"
              onClick={() => setConfirmando(true)}
            >
              Restaurar dados
            </button>
          </span>
        )}
      </div>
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

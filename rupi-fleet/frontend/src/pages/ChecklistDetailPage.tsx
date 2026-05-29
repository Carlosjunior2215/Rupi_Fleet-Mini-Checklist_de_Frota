import { useParams, Link } from "react-router-dom";
import { useChecklist } from "../api/checklists";
import { StatusBadge } from "../components/StatusBadge";

export function ChecklistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useChecklist(id ?? "");

  if (isLoading) return <div className="loading">Carregando checklist...</div>;
  if (isError) return <div className="error-box">{(error as Error).message}</div>;
  if (!data) return null;

  return (
    <div className="page page-narrow">
      <Link to="/vehicles" className="back-link">← Voltar à Frota</Link>
      <div className="page-header-text">
        <h1>Checklist</h1>
        <span className="page-subtitle">Detalhes do registro de inspeção</span>
      </div>

      <div className="detail-grid">
        <div className="detail-item">
          <span className="detail-label">Pneus</span>
          <StatusBadge status={data.tires} />
        </div>
        <div className="detail-item">
          <span className="detail-label">Óleo</span>
          <StatusBadge status={data.oil} />
        </div>
        <div className="detail-item">
          <span className="detail-label">Luzes</span>
          <StatusBadge status={data.lights} />
        </div>
      </div>

      {data.notes && (
        <div className="field">
          <span className="detail-label">Observações</span>
          <p>{data.notes}</p>
        </div>
      )}

      {data.photoUrl && (
        <div className="field">
          <span className="detail-label">Foto</span>
          <img src={data.photoUrl} alt="Foto do checklist" className="checklist-photo" />
        </div>
      )}

      <p className="muted">
        Registrado em {new Date(data.createdAt).toLocaleString("pt-BR")}
      </p>
    </div>
  );
}

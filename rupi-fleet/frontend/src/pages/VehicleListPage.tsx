import { useState } from "react";
import { Link } from "react-router-dom";
import { useVehicles } from "../api/vehicles";
import type { Vehicle } from "../types";

const SPARK_HEIGHTS = [40, 55, 35, 70, 50, 80, 65, 90, 75, 100];

function KpiStrip({ total }: { total: number }) {
  const active = Math.round(total * 0.82);
  return (
    <div className="kpi-strip">
      <div className="kpi-card">
        <span className="kpi-label">Frota Total</span>
        <span className="kpi-value gold">{total}</span>
        <span className="kpi-delta">↑ 3 este mês</span>
        <div className="kpi-sparkline">
          {SPARK_HEIGHTS.map((h, i) => (
            <div
              key={i}
              className={`kpi-bar${i >= 7 ? " active" : ""}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      <div className="kpi-card">
        <span className="kpi-label">Ativos</span>
        <span className="kpi-value success">{active}</span>
        <span className="kpi-delta">↑ {Math.round((active / total) * 100) || 0}% da frota</span>
        <div className="kpi-sparkline">
          {[60, 70, 65, 80, 75, 85, 80, 90, 88, 95].map((h, i) => (
            <div key={i} className={`kpi-bar${i >= 6 ? " active" : ""}`} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>

      <div className="kpi-card">
        <span className="kpi-label">Checklists hoje</span>
        <span className="kpi-value">12</span>
        <span className="kpi-delta">↑ +4 vs ontem</span>
        <div className="kpi-sparkline">
          {[30, 50, 40, 60, 45, 70, 55, 80, 75, 100].map((h, i) => (
            <div key={i} className={`kpi-bar${i >= 8 ? " active" : ""}`} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>

      <div className="kpi-card">
        <span className="kpi-label">Críticos</span>
        <span className="kpi-value danger">2</span>
        <span className="kpi-delta neg">↓ requer atenção</span>
        <div className="kpi-sparkline">
          {[80, 60, 90, 50, 70, 40, 80, 30, 50, 20].map((h, i) => (
            <div key={i} className={`kpi-bar${i >= 9 ? " active" : ""}`} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  return (
    <div className="card">
      <div className="card-header">
        <span className="plate">{vehicle.plate}</span>
        <span className={`status-dot${vehicle.active ? "" : " inactive"}`} />
      </div>
      <div className="card-body">
        <h3>{vehicle.name}</h3>
        {(vehicle.brand || vehicle.model) && (
          <p className="muted">
            {[vehicle.brand, vehicle.model].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
      <div className="card-footer">
        <Link to={`/vehicles/${vehicle.id}/checklist/new`} className="btn btn-primary btn-sm">
          + Checklist
        </Link>
      </div>
    </div>
  );
}

export function VehicleListPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = useVehicles(page);

  if (isLoading) return <div className="loading">Carregando veículos...</div>;
  if (isError) return <div className="error-box">{(error as Error).message}</div>;

  const totalPages = data ? Math.ceil(data.total / data.limit) : 1;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Veículos</h1>
          <span className="page-subtitle">Gestão e monitoramento da frota em tempo real</span>
        </div>
        <Link to="/vehicles/new" className="btn btn-primary">
          + Novo Veículo
        </Link>
      </div>

      <KpiStrip total={data?.total ?? 0} />

      <div className="section-title">Frota</div>

      {data?.data.length === 0 ? (
        <p className="empty">Nenhum veículo cadastrado.</p>
      ) : (
        <div className="grid">
          {data?.data.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            ← Anterior
          </button>
          <span>{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
            Próximo →
          </button>
        </div>
      )}
    </div>
  );
}

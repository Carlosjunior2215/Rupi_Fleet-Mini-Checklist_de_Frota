import type { ItemStatus } from "../types";

const styles: Record<ItemStatus, string> = {
  ok: "badge badge-ok",
  attention: "badge badge-attention",
  critical: "badge badge-critical",
};

const labels: Record<ItemStatus, string> = {
  ok: "OK",
  attention: "Atenção",
  critical: "Crítico",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  return <span className={styles[status]}>{labels[status]}</span>;
}

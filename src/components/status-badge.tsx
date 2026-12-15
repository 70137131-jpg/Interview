type Status = "PENDING" | "PROVISIONING" | "ACTIVE" | "FAILED";

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{status}</span>;
}

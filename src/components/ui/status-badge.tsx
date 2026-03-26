export default function StatusBadge({ value }: { value: string }) {
  const styles =
    value === "PAID" ||
    value === "APPROVED" ||
    value === "ACTIVE" ||
    value === "ACCEPTED"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
      : value === "SENT" || value === "SUBMITTED"
        ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
        : value === "PARTIALLY_PAID" || value === "PENDING" || value === "DRAFT"
          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles}`}>
      {value}
    </span>
  );
}

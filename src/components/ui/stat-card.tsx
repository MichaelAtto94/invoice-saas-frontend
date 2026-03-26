import { ui } from "@/lib/ui";

export default function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
}) {
  return (
    <div className={ui.card}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={ui.statLabel}>{title}</p>
          <h3 className={ui.statValue}>{value}</h3>
        </div>
        {icon ? (
          <div className="rounded-2xl bg-slate-100 p-3 text-slate-700 dark:bg-slate-800 dark:text-white">
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}

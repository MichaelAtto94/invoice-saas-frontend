import { ui } from "@/lib/ui";

export function SuccessAlert({ children }: { children: React.ReactNode }) {
  return <div className={ui.success}>{children}</div>;
}

export function ErrorAlert({ children }: { children: React.ReactNode }) {
  return <div className={ui.error}>{children}</div>;
}

export function WarningAlert({ children }: { children: React.ReactNode }) {
  return <div className={ui.warning}>{children}</div>;
}

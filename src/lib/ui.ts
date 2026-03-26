export const ui = {
  pageWrap: "min-h-screen bg-[var(--bg-main)] p-4 sm:p-6 space-y-6",

  hero: "rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 shadow-sm",

  heroEyebrow: "text-sm font-medium text-[var(--text-muted)]",
  heroTitle:
    "mt-3 text-4xl font-semibold tracking-tight text-[var(--text-main)]",
  heroText: "mt-4 max-w-2xl text-base text-[var(--text-muted)]",

  card: "rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-sm",

  cardSoft:
    "rounded-2xl border border-[var(--border-color)] bg-slate-50 p-4 dark:bg-slate-900",

  sectionTitle: "text-xl font-semibold text-[var(--text-main)]",
  sectionText: "mt-1 text-sm text-[var(--text-muted)]",

  statLabel: "text-sm font-medium text-[var(--text-muted)]",
  statValue: "mt-3 text-3xl font-semibold text-[var(--text-main)]",

  label: "mb-2 block text-sm font-medium text-[var(--text-main)]",

  input:
    "h-12 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition focus:ring-4 focus:ring-slate-200 dark:focus:ring-slate-800",

  textarea:
    "min-h-[110px] w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition focus:ring-4 focus:ring-slate-200 dark:focus:ring-slate-800",

  select:
    "h-12 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm text-[var(--text-main)] outline-none transition focus:ring-4 focus:ring-slate-200 dark:focus:ring-slate-800",

  primaryButton:
    "inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200",

  secondaryButton:
    "inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 text-sm font-semibold text-[var(--text-main)] shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-900",

  success:
    "rounded-2xl border border-emerald-300 bg-[var(--success-bg)] px-4 py-4 text-sm font-semibold text-[var(--success-text)] shadow-sm",

  error:
    "rounded-2xl border border-red-300 bg-[var(--error-bg)] px-4 py-4 text-sm font-medium text-[var(--error-text)] shadow-sm",

  warning:
    "rounded-2xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300",

  searchWrap:
    "flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-3",

  searchInput:
    "w-full bg-transparent text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)]",

  muted: "text-[var(--text-muted)]",
  text: "text-[var(--text-main)]",
};

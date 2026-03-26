export default function PublicFooter() {
  return (
    <footer className="pt-4">
      <div className="border-t border-[var(--border-color)] pt-6 text-center">
        <p className="text-sm text-[var(--text-muted)]">
          Cloud Motion Ltd • Lusaka, Zambia • support@cloudmotion.com
        </p>
        <p className="mt-2 text-xs text-[var(--text-muted)] opacity-70">
          © {new Date().getFullYear()} Cloud Motion Ltd. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

import { ui } from "@/lib/ui";

export default function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className={ui.hero}>
      <p className={ui.heroEyebrow}>{eyebrow}</p>
      <h1 className={ui.heroTitle}>{title}</h1>
      <p className={ui.heroText}>{description}</p>
    </div>
  );
}

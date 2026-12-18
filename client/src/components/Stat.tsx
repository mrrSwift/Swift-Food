export default function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-brand-text [&_svg]:size-4">
        {icon}
      </span>
      <strong className="mt-4 block text-3xl font-semibold tracking-[-0.03em]">
        {value}
      </strong>
      <span className="mt-0.5 block text-sm text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

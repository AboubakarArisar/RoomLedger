type SiteHeaderProps = {
  title: string;
  subtitle: string;
};

export function SiteHeader({ title, subtitle }: SiteHeaderProps) {
  return (
    <header>
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-400">
        Starter Template
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">{subtitle}</p>
    </header>
  );
}

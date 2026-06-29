import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2.5 ${className}`}
      aria-label="JKMP — VirandoaPagina.JKM"
    >
      <img
        src="/logo.png"
        alt="JKMP"
        className="h-12 w-auto object-contain"
      />

      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight">
          Virandoa<span className="text-gradient-brand">Pagina</span>.JKM
        </span>

        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Conhecimento que <span className="text-primary">transforma</span>
        </span>
      </span>
    </Link>
  );
}
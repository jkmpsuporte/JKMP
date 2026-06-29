import { Link } from "@tanstack/react-router";
import * as Icons from "lucide-react";
import type { Category } from "@/lib/ebooks";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {categories.map((c) => {
        const Icon = (Icons[(c.icon ?? "BookOpen") as keyof typeof Icons] ??
          Icons.BookOpen) as React.ComponentType<{ className?: string }>;
        return (
          <Link
            key={c.id}
            to="/categoria/$slug"
            params={{ slug: c.slug }}
            className="group flex flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4 text-center transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full gradient-brand-soft text-brand-dark transition-transform group-hover:scale-110">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-medium leading-tight">{c.name}</span>
          </Link>
        );
      })}
    </div>
  );
}

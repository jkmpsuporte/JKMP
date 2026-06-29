import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

type Props = {
  kiwify_url?: string | null;
  cakto_url?: string | null;
  size?: "default" | "sm" | "lg";
  className?: string;
};

export function CheckoutButtons({ kiwify_url, cakto_url, size = "lg", className = "" }: Props) {
  if (!kiwify_url && !cakto_url) return null;
  return (
    <div className={`grid gap-2 sm:grid-cols-2 ${className}`}>
      {kiwify_url && (
        <Button asChild size={size} className="bg-[#00B574] text-white hover:bg-[#009d65] shadow-brand">
          <a href={kiwify_url} target="_blank" rel="noopener noreferrer">
            Comprar via Kiwify <ExternalLink className="ml-1.5 h-4 w-4" />
          </a>
        </Button>
      )}
      {cakto_url && (
        <Button asChild size={size} className="bg-[#1F1147] text-white hover:bg-[#2a1860]">
          <a href={cakto_url} target="_blank" rel="noopener noreferrer">
            Comprar via Cakto <ExternalLink className="ml-1.5 h-4 w-4" />
          </a>
        </Button>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
const SLIDES = [
  {
    src: "/banner-1.png",
    alt: "Conhecimento que transforma — explore os eBooks JKMP",
  },
  {
    src: "/banner-insta.png",
    alt: "VirandoaPagina.JKM — Conhecimento que transforma",
  },
];

export function BannerCarousel() {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const id = setInterval(() => embla.scrollNext(), 5000);
    const onSelect = () => setIdx(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    onSelect();
    return () => {
      clearInterval(id);
      embla.off("select", onSelect);
    };
  }, [embla]);

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card shadow-md">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {SLIDES.map((s, i) => (
            <div key={i} className="min-w-0 flex-[0_0_100%]">
              <img
                src={s.src}
                alt={s.alt}
                loading={i === 0 ? "eager" : "lazy"}
                className="block aspect-[1640/610] w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            aria-label={`Slide ${i + 1}`}
            onClick={() => embla?.scrollTo(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === idx ? "w-8 bg-white" : "w-2 bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

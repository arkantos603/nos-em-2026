import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./carousel.css";

type Slide = {
  src: string;
  title: string[];
  alt: string;
  focus?: string;
  rotate?: boolean;
};
// Tempos em segundos, zoom como fator de escala, desfoque em pixels.
const motion = { wipe: 0.84, zoom: 1, blur: 16, stagger: 0.32, lift: 12 };
const full = "inset(0% 0% 0% 0%)";

export function Carousel({ slides, step }: { slides: Slide[], step:number }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const navigate = useRef((_: number) => {});
  const start = useRef<[number, number] | null>(null);

  useLayoutEffect(() => {
    const frames = Array.from(
      root.current!.querySelectorAll<HTMLElement>(".br-frame"),
    );
    if (!frames.length) return;
    let current = 0;
    setActive(0);
    let timeline: gsap.core.Timeline | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function move(dir: number) {
      if (frames.length < 2) return;
      // Finaliza a troca anterior antes de aceitar uma inversão rápida.
      timeline?.progress(1);
      const prev = frames[current];
      current = (current + dir + frames.length) % frames.length;
      const next = frames[current];
      const chars = next.querySelectorAll("span");
      setActive(current);
      const mask = dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)";
      gsap.set(prev, { visibility: "visible", zIndex: 1 });
      gsap.set(next, { visibility: "visible", zIndex: 2, clipPath: mask });
      timeline = gsap.timeline({
        onComplete: () => {
          gsap.set(prev, { clearProps: "all" });
          gsap.set(next, { zIndex: 1, clipPath: "none" });
          gsap.set(
            [
              prev.querySelector("img"),
              next.querySelector("img"),
              ...chars,
              ...prev.querySelectorAll("span"),
            ],
            { clearProps: "transform,opacity,filter" },
          );
        },
      });
      timeline
        .to(
          prev.querySelectorAll("span"),
          {
            opacity: 0,
            filter: "blur(" + motion.blur + "px)",
            duration: 0.18,
            stagger: { amount: 0.09 },
          },
          0,
        )
        .to(
          prev.querySelector("img"),
          { scale: 1, duration: motion.wipe, ease: "power2.inOut" },
          0.12,
        )
        .to(
          next,
          { clipPath: full, duration: motion.wipe, ease: "power3.inOut" },
          0.12,
        )
        .fromTo(
          next.querySelector("img"),
          { scale: motion.zoom },
          { scale: 1, duration: motion.wipe + 0.2, ease: "power2.out" },
          0.15,
        )
        .fromTo(
          chars,
          { opacity: 0, y: motion.lift, filter: "blur(" + motion.blur + "px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.38,
            stagger: { amount: motion.stagger },
            ease: "power2.out",
          },
          0.12 + motion.wipe * 0.67,
        );
      if (reduced.matches) timeline.progress(1);
    }
    navigate.current = move;
    const keys = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight")
        move(e.key === "ArrowRight" ? 1 : -1);
    };
    const host=root.current!;host.addEventListener("keydown", keys);
    return () => {
      timeline?.progress(1).kill();
      host.removeEventListener("keydown", keys);
    };
  }, [slides]);
  const previous=useRef(0);useLayoutEffect(()=>{const dir=step-previous.current;previous.current=step;for(let i=0;i<Math.abs(dir);i++)navigate.current(Math.sign(dir))},[step])

  return (
    <section
      ref={root}
      className="br"
      aria-label="Galeria de fotos"
      onPointerDown={(e) => {
        if (e.isPrimary && e.pointerType !== "mouse")
          start.current = [e.clientX, e.clientY];
      }}
      onPointerCancel={() => (start.current = null)}
      onPointerUp={(e) => {
        if (!start.current) return;
        const [x, y] = start.current;
        start.current = null;
        const dx = e.clientX - x;
        if (Math.abs(dx) > Math.max(44, Math.abs(e.clientY - y) * 1.4))
          navigate.current(dx < 0 ? 1 : -1);
      }}
    >
      {slides.map((s, i) => (
        <div key={i} className="br-frame" aria-hidden={i !== active}>
          <div
            style={{ backgroundImage: `url("${s.src}")` }}
            className={s.rotate ? "br-photo sideways" : "br-photo"}
          >
            <img
              src={s.src}
              alt={s.alt}
              draggable={false}
              style={{ objectPosition: "50% " + (s.focus ?? "50%") }}
            />
          </div>
          <h2 aria-label={s.title.join(" ")}>
            {s.title.map((line, j) => (
              <div key={j} aria-hidden="true">
                {Array.from(line).map((c, k) => (
                  <span key={k}>{c === " " ? "\u00a0" : c}</span>
                ))}
              </div>
            ))}
          </h2>
        </div>
      ))}
      {slides.length > 1 &&
        [-1, 1].map((d) => (
          <button
            key={d}
            type="button"
            aria-label={d < 0 ? "Foto anterior" : "Próxima foto"}
            onClick={() => navigate.current(d)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{ transform: d < 0 ? "rotate(180deg)" : "" }}
            >
              <path
                d="M4 12h16m-7-7 7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        ))}
      <div key={active} className={slides[active].alt==="Stardew Valley"?"br-status farm":"br-status"} aria-live="polite">
        {slides[active]?.title.join(" ")}
      </div>
    </section>
  );
}

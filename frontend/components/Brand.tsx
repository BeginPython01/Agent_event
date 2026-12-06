// Scout's brand pieces from UI v3: the 3D "SCOUT" wordmark and the little 3D orb.
//
// How the wordmark looks 3D without images or WebGL: two copies of the same word sit on top
// of each other. The back copy is dark brown with a stack of text-shadows (1px, 2px, 3px...)
// that draws the "side" of the letters. The front copy has a peach gradient clipped to the
// letters, so the face looks like shiny metal. Plain CSS = tiny and fast on phones.

const DEPTH = ["#5a3412", "#4a2a0e", "#4a2a0e", "#3a200a", "#3a200a", "#2a1607", "#2a1607", "#1f1005"];

export function Wordmark({ size = 30 }: { size?: number }) {
  // Bigger logo = deeper side (about 1px of depth per 9px of font size, at least 3).
  const depth = Math.max(3, Math.min(DEPTH.length, Math.round(size / 9)));
  const sides = DEPTH.slice(0, depth).map((c, i) => `${i + 1}px ${i + 1}px 0 ${c}`);
  const shadow = [...sides, `${depth + 2}px ${depth + 4}px 16px rgb(0 0 0 / 80%)`].join(",");
  const word = "font-extrabold italic leading-[1.1] tracking-[-0.02em]";

  return (
    <span className="relative inline-block" style={{ fontSize: size }}>
      {/* Back copy: only decoration, so screen readers skip it */}
      <span aria-hidden="true" className={`absolute left-0 top-0 ${word}`} style={{ color: DEPTH[0], textShadow: shadow }}>
        SCOUT
      </span>
      <span
        className={`relative bg-clip-text text-transparent ${word}`}
        style={{ backgroundImage: "linear-gradient(180deg,#fff4e6 0%,#ffc58a 48%,#e0873e 52%,#ffb067 100%)" }}
      >
        SCOUT
      </span>
    </span>
  );
}

/** Scout as a small peach sphere with a ring orbiting around it (the "AI is here" sign). */
export function ScoutOrb({ size = 34 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="relative inline-block shrink-0" style={{ width: size, height: size, perspective: 200 }}>
      <span
        className="anim-orb absolute inset-[12%] rounded-full"
        style={{ background: "radial-gradient(circle at 30% 28%,#ffffff,#ffe2c2 30%,#ffc58a 60%,#b86a2a)" }}
      />
      <span className="anim-ring absolute inset-0 rounded-full border-2 border-white/70" />
    </span>
  );
}

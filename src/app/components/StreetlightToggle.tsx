import { useState } from "react";
import { useApp } from "../context/AppContext";

/* ─────────────────────────────────────────────
   Circular city-scene SVG
   isDay = true  → morning  (light mode ON)
   isDay = false → night    (light mode OFF)
───────────────────────────────────────────── */
function CitySceneSVG({ isDay, size = 120 }: { isDay: boolean; size?: number }) {
  const id = `cscene-${size}`; // unique ids per size to avoid SVG def conflicts

  /* ── palette ── */
  const skyA   = isDay ? "#87CEEB" : "#0d1b2a";
  const skyB   = isDay ? "#FDDEA0" : "#1a3050";
  const ground = isDay ? "#6fa84a" : "#060c18";
  const road   = isDay ? "#8b9467" : "#0a1020";

  const bldL1  = isDay ? "#7a8fa6" : "#2c1e38";
  const bldL2  = isDay ? "#8ea2b8" : "#1b1128";
  const bldR1  = isDay ? "#6b7d8e" : "#16223a";
  const bldR2  = isDay ? "#7c8fa0" : "#0f1b30";

  const winC   = isDay ? "#cce8ff" : "#ff9966";
  const winO   = isDay ? 0.35      : 0.95;

  const poleC  = "#3d4a57";
  const capC   = "#2d3740";
  const globeF = isDay ? "#8d9ba8" : "#fef3c7";

  const borderC = isDay ? "#90c8f0" : "#1e3a5f";

  return (
    <svg
      width={size} height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      <defs>
        <clipPath id={`clip-${id}`}>
          <circle cx="60" cy="60" r="57" />
        </clipPath>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={skyA} />
          <stop offset="100%" stopColor={skyB} />
        </linearGradient>
        {/* Night globe glow radial */}
        {!isDay && (
          <radialGradient id={`glow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#fff9c4" />
            <stop offset="50%"  stopColor="#fbbf24" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      <g clipPath={`url(#clip-${id})`}>

        {/* ── Sky ── */}
        <rect x="0" y="0" width="120" height="120"
          fill={`url(#sky-${id})`} />

        {/* ── Stars (night only) ── */}
        {!isDay && [
          [12,10],[28,6],[42,16],[58,5],[72,14],[88,8],[100,18],
          [18,26],[50,22],[80,20],[96,28],[35,30],[65,32],
        ].map(([x,y],i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2}
            fill="white" opacity={0.6 + (i % 4) * 0.1} />
        ))}

        {/* ── Sun + rays (day only) ── */}
        {isDay && <>
          <circle cx="88" cy="18" r="16" fill="#FFD700" opacity="0.25" />
          <circle cx="88" cy="18" r="11" fill="#FFE44D" opacity="0.6" />
          <circle cx="88" cy="18" r="7"  fill="#FFF176" />
        </>}

        {/* ── Clouds (day only) ── */}
        {isDay && <>
          <ellipse cx="30" cy="24" rx="18" ry="8"  fill="white" opacity="0.75" />
          <ellipse cx="45" cy="20" rx="14" ry="7"  fill="white" opacity="0.75" />
          <ellipse cx="20" cy="22" rx="10" ry="6"  fill="white" opacity="0.6" />
          <ellipse cx="68" cy="30" rx="12" ry="5.5" fill="white" opacity="0.55" />
          <ellipse cx="78" cy="27" rx="9"  ry="5"  fill="white" opacity="0.55" />
        </>}

        {/* ── Left tall building ── */}
        <rect x="-4" y="22" width="36" height="100" fill={bldL1} />
        {/* windows */}
        {[5,17].map(bx => [30,42,54,66,76,86].map((by,j) => (
          <rect key={`lw${bx}${j}`} x={bx} y={by} width="9" height="7" rx="1"
            fill={winC} opacity={winO} />
        )))}

        {/* ── Left short building ── */}
        <rect x="-4" y="58" width="22" height="65" fill={bldL2} />
        {[2,12].map(bx => [63,73,83].map((by,j) => (
          <rect key={`lsw${bx}${j}`} x={bx} y={by} width="7" height="6" rx="1"
            fill={winC} opacity={winO} />
        )))}

        {/* ── Right tall building ── */}
        <rect x="88" y="28" width="36" height="96" fill={bldR1} />
        {[91,101,111].map(bx => [35,47,59,71,81].map((by,j) => (
          <rect key={`rw${bx}${j}`} x={bx} y={by} width="7" height="6" rx="1"
            fill={winC} opacity={winO} />
        )))}

        {/* ── Right medium building ── */}
        <rect x="73" y="48" width="28" height="76" fill={bldR2} />
        {[76,86].map(bx => [54,64,74,84].map((by,j) => (
          <rect key={`rmw${bx}${j}`} x={bx} y={by} width="6" height="5" rx="1"
            fill={winC} opacity={winO} />
        )))}

        {/* ── Ground ── */}
        <rect x="0" y="95"  width="120" height="10" fill={ground} />
        <rect x="0" y="102" width="120" height="20" fill={road} />
        {/* road marking */}
        {isDay && [20,42,64,86].map(x => (
          <rect key={x} x={x} y="106" width="14" height="3" rx="1.5"
            fill="white" opacity="0.35" />
        ))}

        {/* ── Night globe glow halo ── */}
        {!isDay && (
          <circle cx="60" cy="42" r="22"
            fill={`url(#glow-${id})`} opacity="0.7" />
        )}

        {/* ── Streetlight pole ── */}
        <rect x="57.5" y="50" width="5" height="50" rx="2.5" fill={poleC} />
        {/* collar */}
        <rect x="54"   y="64" width="12" height="5" rx="2.5" fill={capC} />

        {/* ── Lamp housing (top cap) ── */}
        <rect x="49" y="37" width="22" height="10" rx="4" fill={capC} />
        {/* cap ridge */}
        <rect x="47" y="36" width="26" height="4"  rx="2" fill={poleC} />

        {/* ── Globe ── */}
        <circle cx="60" cy="42" r="8"
          fill={globeF}
          style={{ transition: "fill 0.7s ease" }}
        />
        {isDay ? (
          /* day — dull glass reflection */
          <circle cx="57" cy="39" r="3" fill="white" opacity="0.25" />
        ) : (
          /* night — inner bright core */
          <>
            <circle cx="60" cy="42" r="6" fill="#fef08a" />
            <circle cx="60" cy="42" r="3.5" fill="#fff9c4" />
            <circle cx="59" cy="40.5" r="1.5" fill="white" opacity="0.8" />
          </>
        )}

        {/* Globe ring */}
        <circle cx="60" cy="42" r="8" fill="none"
          stroke={isDay ? "#7a8a96" : "#78716c"} strokeWidth="1.5" />

        {/* ── Decorative bottom finial ── */}
        <circle cx="60" cy="100" r="4" fill={capC} />
        <circle cx="60" cy="100" r="2" fill={poleC} />

      </g>

      {/* ── Border ring ── */}
      <circle cx="60" cy="60" r="57" fill="none"
        stroke={borderC} strokeWidth="3"
        style={{ transition: "stroke 0.7s ease" }}
      />
      {/* Inner subtle ring */}
      <circle cx="60" cy="60" r="54" fill="none"
        stroke={isDay ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.06)"}
        strokeWidth="1"
      />
    </svg>
  );
}

/* ─── Full-screen transition overlay ─── */
function TransitionOverlay({ phase }: { phase: "idle" | "on" | "off" }) {
  if (phase === "idle") return null;
  return (
    <>
      <style>{`
        @keyframes morningRise { 0%{opacity:0} 60%{opacity:.6} 100%{opacity:0} }
        @keyframes nightFall   { 0%{opacity:0} 100%{opacity:1} }
      `}</style>
      <div
        className="fixed inset-0 pointer-events-none z-[999]"
        style={{
          background:
            phase === "on"
              ? "radial-gradient(ellipse at top right, rgba(255,220,80,.55) 0%, rgba(255,255,240,.80) 45%, transparent 75%)"
              : "rgba(8,12,28,0.65)",
          animation:
            phase === "on"
              ? "morningRise 1s ease-out forwards"
              : "nightFall 0.7s ease-in forwards",
        }}
      />
    </>
  );
}

/* ─── Public component ─── */
interface Props {
  /** Size of the circle in px */
  size?: number;
  /** If true, no tooltip label shown below */
  compact?: boolean;
}

export function StreetlightToggle({ size = 120, compact = false }: Props) {
  const { isLight, toggleLight } = useApp();
  const [animPhase, setAnimPhase] = useState<"idle" | "on" | "off">("idle");

  function handleToggle() {
    const turningOn = !isLight;
    setAnimPhase(turningOn ? "on" : "off");
    setTimeout(() => {
      toggleLight();
      setTimeout(() => setAnimPhase("idle"), 500);
    }, turningOn ? 300 : 550);
  }

  return (
    <>
      <TransitionOverlay phase={animPhase} />
      <button
        onClick={handleToggle}
        title={isLight ? "Switch to Night Mode" : "Switch to Morning Mode"}
        className="focus:outline-none rounded-full transition-all duration-300 hover:scale-105 active:scale-95"
        style={{
          boxShadow: isLight
            ? "0 4px 16px rgba(255,200,60,0.35), 0 0 0 2px rgba(255,220,80,0.2)"
            : "0 4px 16px rgba(0,0,0,0.5), 0 0 0 2px rgba(30,60,100,0.4)",
        }}
      >
        <CitySceneSVG isDay={isLight} size={size} />
        {!compact && (
          <p className="text-center text-[9px] font-bold tracking-widest uppercase mt-1"
            style={{ color: isLight ? "#92400e" : "#64748b" }}>
            {isLight ? "Morning" : "Night"}
          </p>
        )}
      </button>
    </>
  );
}

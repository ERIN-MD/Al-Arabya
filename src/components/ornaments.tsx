import type { SVGProps } from "react";

export interface OrnamentProps {
  className?: string;
}

const DECOR: Pick<SVGProps<SVGSVGElement>, "aria-hidden" | "focusable"> = {
  "aria-hidden": true,
  focusable: "false",
};

const STROKE_BASE = { fill: "none", stroke: "currentColor", strokeWidth: 1 } as const;
const ICON_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ROSETTE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324] as const;

export function OrnamentDefs() {
  return (
    <svg className="ornament-defs" width={0} height={0} {...DECOR}>
      <defs>
        <symbol id="sym-girih" viewBox="0 0 40 40">
          <polygon points="7,7 33,7 33,33 7,33" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />
          <polygon points="20,1.6 38.4,20 20,38.4 1.6,20" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />
          <polygon points="20,16 24,20 20,24 16,20" fill="currentColor" />
        </symbol>
        <pattern id="pat-girih" width={40} height={40} patternUnits="userSpaceOnUse">
          <use href="#sym-girih" width={40} height={40} />
        </pattern>
        <symbol id="sym-rosette" viewBox="0 0 48 48">
          {ROSETTE_ANGLES.map((a) => (
            <path
              key={a}
              d="M24 20 Q15 13 24 3 Q33 13 24 20 Z"
              transform={a === 0 ? undefined : `rotate(${a} 24 24)`}
              fill="none"
              stroke="currentColor"
              strokeWidth={0.8}
            />
          ))}
          <circle cx={24} cy={24} r={4} fill="none" stroke="currentColor" strokeWidth={0.8} />
          <circle cx={24} cy={24} r={1.5} fill="currentColor" />
        </symbol>
        <pattern id="pat-rosette" width={48} height={48} patternUnits="userSpaceOnUse">
          <use href="#sym-rosette" width={48} height={48} />
        </pattern>
        <symbol id="sym-interlace" viewBox="0 0 96 16">
          <path
            d="M0 8 L12 14 L24 8 L36 2 L48 8 M48 8 L60 2 L72 8 L84 14 L96 8"
            fill="none"
            stroke="currentColor"
            strokeWidth={0.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 8 L12 2 L22.2 7.1 M25.8 8.9 L36 14 L48 8 M48 8 L60 14 L70.2 8.9 M73.8 7.1 L84 2 L96 8"
            fill="none"
            stroke="currentColor"
            strokeWidth={0.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
        <pattern id="pat-interlace" width={96} height={16} patternUnits="userSpaceOnUse">
          <use href="#sym-interlace" width={96} height={16} />
        </pattern>
        <symbol id="sym-arabesque" viewBox="0 0 96 20">
          <path d="M2 14 C15 14 18 4 29 4 C43 4 41 16 34 16 C29 16 29 10 34 10" {...STROKE_BASE} strokeLinecap="round" />
          <path
            d="M2 14 C15 14 18 4 29 4 C43 4 41 16 34 16 C29 16 29 10 34 10"
            transform="translate(96 0) scale(-1 1)"
            {...STROKE_BASE}
            strokeLinecap="round"
          />
          <polygon points="48,8 50,10 48,12 46,10" {...STROKE_BASE} />
        </symbol>
      </defs>
    </svg>
  );
}

/* Primary geometric patterns (Part 08.1-08.4) */

export function Girih({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} {...DECOR}>
      <use href="#sym-girih" width={40} height={40} />
    </svg>
  );
}

export function GirihPattern({ className }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      preserveAspectRatio="xMidYMid slice"
      className={className ? `ornament-pattern ${className}` : "ornament-pattern"}
      {...DECOR}
    >
      <rect width={120} height={120} fill="url(#pat-girih)" />
    </svg>
  );
}

export function Rosette({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...DECOR}>
      <use href="#sym-rosette" width={48} height={48} />
    </svg>
  );
}

export function RosettePattern({ className }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={className ? `ornament-pattern ${className}` : "ornament-pattern"}
      {...DECOR}
    >
      <rect width={96} height={96} fill="url(#pat-rosette)" />
    </svg>
  );
}

export function Interlace({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 96 16" className={className} {...DECOR}>
      <use href="#sym-interlace" width={96} height={16} />
    </svg>
  );
}

export function InterlaceVertical({ className }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 16 96"
      className={className ? `ornament-pattern ${className}` : "ornament-pattern"}
      {...DECOR}
    >
      <g transform="translate(16 0) rotate(90)">
        <use href="#sym-interlace" width={96} height={16} />
      </g>
    </svg>
  );
}

export function Arabesque({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 96 20" className={className} {...DECOR}>
      <use href="#sym-arabesque" width={96} height={20} />
    </svg>
  );
}

/* General marks (Part 08.5) */

export function Dot({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 6 6" className={className} {...DECOR}>
      <circle cx={3} cy={3} r={2.5} fill="currentColor" />
    </svg>
  );
}

export function Lozenge({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 12 12" className={className} {...DECOR}>
      <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
    </svg>
  );
}

export function DoubleDot({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 16 6" className={className} {...DECOR}>
      <circle cx={3} cy={3} r={2} fill="currentColor" />
      <circle cx={12} cy={3} r={2} fill="currentColor" />
    </svg>
  );
}

export function RulingBracket({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 14 14" className={className} {...DECOR}>
      <path d="M1 11 V1 H11 M4 10 V4 H10" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ArrowDown({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...DECOR}>
      <path d="M8 2 V14 M3 9 L8 14 L13 9" {...ICON_STROKE} />
    </svg>
  );
}

export function ArrowUp({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...DECOR}>
      <path d="M8 14 V2 M3 7 L8 2 L13 7" {...ICON_STROKE} />
    </svg>
  );
}

export function PlayIcon({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 18 18" className={className} {...DECOR}>
      <path d="M6 3 L15 9 L6 15 Z" fill="currentColor" />
    </svg>
  );
}

export function ArrowLeft({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...DECOR}>
      <path d="M14 8 H2 M7 3 L2 8 L7 13" {...ICON_STROKE} />
    </svg>
  );
}

export function DownloadIcon({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 16 18" className={className} {...DECOR}>
      <path d="M8 2 V12 M4 8 L8 12 L12 8 M2 13 V16 H14 V13" {...ICON_STROKE} />
    </svg>
  );
}

export function CloseIcon({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 18 18" className={className} {...DECOR}>
      <path d="M2 2 L16 16 M16 2 L2 16" {...ICON_STROKE} />
    </svg>
  );
}

export function MenuIcon({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...DECOR}>
      <path d="M3 5 H17 M3 10 H17 M3 15 H17" {...ICON_STROKE} />
    </svg>
  );
}

export function ExternalLinkIcon({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...DECOR}>
      <path
        d="M6.5 3.5 H3.5 V12.5 H12.5 V9.5 M8.5 3.5 H12.5 V7.5 M12.5 3.5 L7 9"
        {...ICON_STROKE}
      />
    </svg>
  );
}

/* Small manuscript marks (Part 08.7) */

export function BentTick({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <path d="M4 12 H10 L14 7" {...STROKE_BASE} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function OpenSquare({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <path d="M9 6 H15 V12 H9 Z" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function HashMark({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <polygon points="12,3 17,9 12,15 7,9" {...STROKE_BASE} strokeLinejoin="round" />
      <circle cx={12} cy={9} r={1.5} fill="currentColor" />
    </svg>
  );
}

export function TwinDiagonals({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <circle cx={8.5} cy={9} r={2.5} {...STROKE_BASE} />
      <circle cx={15.5} cy={9} r={2.5} {...STROKE_BASE} />
    </svg>
  );
}

export function TriangleMark({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <path d="M6 14 L12 4 L18 14 Z" {...STROKE_BASE} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function CircleStem({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <circle cx={12} cy={6} r={2.5} {...STROKE_BASE} />
      <path d="M12 9 V15" {...STROKE_BASE} strokeLinecap="round" />
    </svg>
  );
}

export function CrescentMark({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <path d="M14 3 Q4 4 6 11 Q8 16 16 14 Q10 13 10 8 Q10 5 14 3 Z" {...STROKE_BASE} strokeLinejoin="round" />
    </svg>
  );
}

export function ShortArabesque({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 48 20" className={className} {...DECOR}>
      <path
        d="M2 14 C15 14 18 4 29 4 C43 4 41 16 34 16 C29 16 29 10 34 10"
        transform="translate(48 0) scale(-1 1)"
        {...STROKE_BASE}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TwinDiamonds({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 18 8" className={className} {...DECOR}>
      <polygon points="4,1 7,4 4,7 1,4" fill="currentColor" />
      <polygon points="14,1 17,4 14,7 11,4" fill="currentColor" />
    </svg>
  );
}

/* Numbers figure marks (Part 11) */

export type FigureMarkKind = "doubleDot" | "diamond" | "threeLines" | "openSquareDot";

export function FigureMark({ kind, className }: OrnamentProps & { kind: FigureMarkKind }) {
  if (kind === "doubleDot") return <DoubleDot className={className} />;
  if (kind === "diamond") {
    return (
      <svg viewBox="0 0 8 8" className={className} {...DECOR}>
        <polygon points="4,1 7,4 4,7 1,4" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "threeLines") {
    return (
      <svg viewBox="0 0 14 10" className={className} {...DECOR}>
        <circle cx={7} cy={2.5} r={1.3} fill="currentColor" />
        <circle cx={3.8} cy={7.5} r={1.3} fill="currentColor" />
        <circle cx={10.2} cy={7.5} r={1.3} fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 12 12" className={className} {...DECOR}>
      <rect x={1} y={1} width={10} height={10} {...STROKE_BASE} />
      <circle cx={6} cy={6} r={1.5} fill="currentColor" />
    </svg>
  );
}

/* Why dossier seals (Part 12) */

export type DossierSealKind = "diamond" | "threeDots" | "rosette";

export function DossierSeal({ kind, className }: OrnamentProps & { kind: DossierSealKind }) {
  return (
    <svg viewBox="0 0 36 36" className={className} {...DECOR}>
      <circle cx={18} cy={18} r={16} {...STROKE_BASE} />
      <circle cx={18} cy={18} r={13} fill="none" stroke="currentColor" strokeWidth={0.8} />
      {kind === "diamond" && <polygon points="18,15.5 20.5,18 18,20.5 15.5,18" fill="currentColor" />}
      {kind === "threeDots" && (
        <>
          <circle cx={18} cy={14.5} r={1.5} fill="currentColor" />
          <circle cx={14.5} cy={20.5} r={1.5} fill="currentColor" />
          <circle cx={21.5} cy={20.5} r={1.5} fill="currentColor" />
        </>
      )}
      {kind === "rosette" && <use href="#sym-rosette" x={10.5} y={10.5} width={15} height={15} />}
    </svg>
  );
}

/* Timeline edge marks (Part 13) */

export type TimelineMarkKind =
  | "doubleRule"
  | "twoDots"
  | "hollowDiamond"
  | "brackets"
  | "openSquare"
  | "interlace"
  | "sealDot"
  | "openRosette";

export function TimelineMark({ kind, className }: OrnamentProps & { kind: TimelineMarkKind }) {
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      {kind === "doubleRule" && <path d="M4 7 H20 M4 11 H20" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />}
      {kind === "twoDots" && (
        <>
          <circle cx={8} cy={9} r={1.5} fill="currentColor" />
          <circle cx={16} cy={9} r={1.5} fill="currentColor" />
        </>
      )}
      {kind === "hollowDiamond" && <polygon points="12,5 16,9 12,13 8,9" {...STROKE_BASE} />}
      {kind === "brackets" && (
        <path d="M5 7 V5 H19 V7 M5 11 V13 H19 V11" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />
      )}
      {kind === "openSquare" && <rect x={8} y={5} width={8} height={8} {...STROKE_BASE} />}
      {kind === "interlace" && (
        <path
          d="M0 9 L6 4 L12 9 L18 14 L24 9 M0 9 L6 14 L10.6 10.2 M13.4 7.8 L18 4 L24 9"
          fill="none"
          stroke="currentColor"
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {kind === "sealDot" && <circle cx={12} cy={9} r={2} fill="var(--seal)" />}
      {kind === "openRosette" && <use href="#sym-rosette" x={6} y={3} width={12} height={12} />}
    </svg>
  );
}

/* Letter section ornaments (Part 14b-14g) */

export type AlphabetMarkKind =
  | "dot"
  | "twinDots"
  | "threeTicks"
  | "diamond"
  | "openSquare"
  | "openCircle"
  | "rule";

export function AlphabetMark({ kind, className }: OrnamentProps & { kind: AlphabetMarkKind }) {
  return (
    <svg viewBox="0 0 14 10" className={className} {...DECOR}>
      {kind === "dot" && <circle cx={7} cy={5} r={2} fill="currentColor" />}
      {kind === "twinDots" && (
        <>
          <circle cx={4.5} cy={5} r={1.5} fill="currentColor" />
          <circle cx={9.5} cy={5} r={1.5} fill="currentColor" />
        </>
      )}
      {kind === "threeTicks" && (
        <>
          <circle cx={7} cy={2.8} r={1.2} fill="currentColor" />
          <circle cx={4.2} cy={7.2} r={1.2} fill="currentColor" />
          <circle cx={9.8} cy={7.2} r={1.2} fill="currentColor" />
        </>
      )}
      {kind === "diamond" && <polygon points="7,3 9,5 7,7 5,5" fill="currentColor" />}
      {kind === "openSquare" && <rect x={4.5} y={2.5} width={5} height={5} {...STROKE_BASE} />}
      {kind === "openCircle" && <circle cx={7} cy={5} r={3.5} {...STROKE_BASE} />}
      {kind === "rule" && <line x1={3.5} y1={5} x2={10.5} y2={5} stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

export function DottingDiagram({ glyph, className }: OrnamentProps & { glyph?: string }) {
  return (
    <svg viewBox="0 0 100 64" className={className} {...DECOR}>
      <line x1={4} y1={16} x2={96} y2={16} stroke="var(--paper-3)" strokeWidth={1} />
      <line x1={4} y1={36} x2={96} y2={36} stroke="var(--paper-3)" strokeWidth={1} />
      <line x1={4} y1={56} x2={96} y2={56} stroke="var(--paper-3)" strokeWidth={1} />
      {glyph ? (
        <text x={58} y={38} textAnchor="middle" fontFamily='"Aref Ruqaa", "Amiri", serif' fontSize={28} fill="var(--ink)">
          {glyph}
        </text>
      ) : (
        <path d="M44 33 Q58 43 72 33" fill="none" stroke="var(--ink)" strokeWidth={1.6} strokeLinecap="round" />
      )}
      <circle cx={58} cy={12} r={1.5} fill="var(--gold)" />
      <circle cx={58} cy={50} r={1.5} fill="var(--gold)" />
      <circle cx={16} cy={36} r={4} fill="none" stroke="var(--gold)" strokeWidth={1} />
    </svg>
  );
}

export function ProportionPlate({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} {...DECOR}>
      <circle cx={60} cy={60} r={42} fill="none" stroke="var(--line)" strokeWidth={1} />
      <path d="M60 18 V102" fill="none" stroke="var(--gold)" strokeWidth={1} />
      <path d="M18 60 H102" fill="none" stroke="var(--gold)" strokeWidth={1} strokeDasharray="2 3" />
      <polygon points="60,56 64,60 60,64 56,60" fill="var(--gold)" />
      <path d="M60 18 H65 V23 M60 102 H55 V97" fill="none" stroke="var(--gold)" strokeWidth={1} />
    </svg>
  );
}

export type CalligrapherMarkKind =
  | "lozenge"
  | "doubleHairline"
  | "threeDotTriangle"
  | "crescent"
  | "slantDot"
  | "interlacedDiagonals";

export function CalligrapherMark({ kind, className }: OrnamentProps & { kind: CalligrapherMarkKind }) {
  if (kind === "crescent") return <CrescentMark className={className} />;
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      {kind === "lozenge" && <polygon points="12,5 16,9 12,13 8,9" fill="currentColor" />}
      {kind === "doubleHairline" && <path d="M6 7 H18 M6 11 H18" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />}
      {kind === "threeDotTriangle" && (
        <>
          <circle cx={12} cy={4.5} r={1.5} fill="currentColor" />
          <circle cx={7.5} cy={12.5} r={1.5} fill="currentColor" />
          <circle cx={16.5} cy={12.5} r={1.5} fill="currentColor" />
        </>
      )}
      {kind === "slantDot" && (
        <>
          <circle cx={12} cy={9} r={4} {...STROKE_BASE} />
          <circle cx={12} cy={9} r={1.4} fill="currentColor" />
        </>
      )}
      {kind === "interlacedDiagonals" && (
        <>
          <polygon points="12,3 18,9 12,15 6,9" {...STROKE_BASE} strokeLinejoin="round" />
          <polygon points="12,6.5 14.5,9 12,11.5 9.5,9" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function RoseSeal({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...DECOR}>
      <use href="#sym-rosette" x={2} y={2} width={16} height={16} />
    </svg>
  );
}

export type ScriptPlateKind = "kufi" | "naskh" | "thuluth" | "diwani" | "ruqaa" | "nastaliq";

const SCRIPT_PATHS: Record<Exclude<ScriptPlateKind, "ruqaa">, string> = {
  kufi: "M2 15 H8 V11 H14 V7 H20 V3",
  naskh: "M3 5 C8 5 12 12 21 13 M3 16 H21",
  thuluth: "M5 12 L19 3 M7 14 H14 M9 17 H16",
  diwani: "M2 10 C7 1 12 18 22 6 M2 6 C9 17 16 0 22 10",
  nastaliq: "M3 12 Q9 5 14 10 T22 6",
};

export function ScriptPlate({ kind, className }: OrnamentProps & { kind: ScriptPlateKind }) {
  if (kind === "ruqaa") {
    return (
      <svg viewBox="0 0 24 18" className={className} {...DECOR}>
        <path d="M4 13 L20 6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
        <rect x={19} y={2} width={2} height={2} fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      <path
        d={SCRIPT_PATHS[kind]}
        {...STROKE_BASE}
        strokeLinecap={kind === "kufi" ? "square" : "round"}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* Voices commentary card motifs (Part 16) */

export function VoicesComparisonBars({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 18 46" className={className} {...DECOR}>
      <line x1={13} y1={9} x2={13} y2={45} stroke="var(--gold)" strokeWidth={2} strokeLinecap="round" />
      <line x1={5} y1={2} x2={5} y2={45} stroke="var(--teal)" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function ArabiziDots({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...DECOR}>
      <circle cx={10} cy={4} r={1.2} fill="currentColor" />
      <circle cx={16} cy={10} r={1.2} fill="currentColor" />
      <circle cx={10} cy={16} r={1.2} fill="currentColor" />
      <circle cx={4} cy={10} r={1.2} fill="currentColor" />
    </svg>
  );
}

/* Proofreader marks (Part 17) */

export type ProofreaderMarkKind = "bentTick" | "openSquare" | "sealDoubleDot" | "diagonalCircle";

export function ProofreaderMark({ kind, className }: OrnamentProps & { kind: ProofreaderMarkKind }) {
  if (kind === "bentTick") return <BentTick className={className} />;
  if (kind === "openSquare") return <OpenSquare className={className} />;
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      {kind === "sealDoubleDot" ? (
        <>
          <circle cx={8} cy={9} r={2.5} fill="var(--seal)" />
          <circle cx={16} cy={9} r={1.5} {...STROKE_BASE} />
        </>
      ) : (
        <>
          <circle cx={9} cy={9} r={2.5} {...STROKE_BASE} />
          <circle cx={15} cy={9} r={1.5} fill="currentColor" />
        </>
      )}
    </svg>
  );
}

/* Poetry verse and proverb ornaments (Part 18) */

export type VerseOrnamentKind = "diamondRule" | "fourDots" | "openScroll";

export function VerseOrnament({ kind, className }: OrnamentProps & { kind: VerseOrnamentKind }) {
  if (kind === "openScroll") return <ShortArabesque className={className} />;
  if (kind === "diamondRule") {
    return (
      <svg viewBox="0 0 96 12" className={className} {...DECOR}>
        <line x1={0} y1={6} x2={41} y2={6} stroke="currentColor" strokeWidth={1} />
        <polygon points="48,2 52,6 48,10 44,6" fill="currentColor" />
        <line x1={55} y1={6} x2={96} y2={6} stroke="currentColor" strokeWidth={1} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 8" className={className} {...DECOR}>
      <circle cx={7.5} cy={4} r={1.5} fill="currentColor" />
      <circle cx={14.5} cy={4} r={1.5} fill="currentColor" />
      <circle cx={21.5} cy={4} r={1.5} fill="currentColor" />
      <circle cx={28.5} cy={4} r={1.5} fill="currentColor" />
    </svg>
  );
}

export type ProverbOrnamentKind = "lozenge" | "doubleDot" | "arabesqueCurl";

export function ProverbOrnament({ kind, className }: OrnamentProps & { kind: ProverbOrnamentKind }) {
  if (kind === "doubleDot") return <DoubleDot className={className} />;
  if (kind === "lozenge") {
    return (
      <svg viewBox="0 0 8 8" className={className} {...DECOR}>
        <polygon points="4,1 7,4 4,7 1,4" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 10" className={className} {...DECOR}>
      <path d="M14 8 C9 8 8 2 4 2 C1 2 1 6 4 6" {...STROKE_BASE} strokeLinecap="round" />
    </svg>
  );
}

/* Loanword marks (Part 19) */

export type LoanwordMarkKind =
  | "hash"
  | "twinDiagonals"
  | "filledLozenge"
  | "openRosette"
  | "circleStem"
  | "triangle";

export function LoanwordMark({ kind, className }: OrnamentProps & { kind: LoanwordMarkKind }) {
  if (kind === "hash") return <HashMark className={className} />;
  if (kind === "twinDiagonals") return <TwinDiagonals className={className} />;
  if (kind === "circleStem") return <CircleStem className={className} />;
  if (kind === "triangle") return <TriangleMark className={className} />;
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      {kind === "filledLozenge" ? (
        <polygon points="12,5 16,9 12,13 8,9" fill="currentColor" />
      ) : (
        <use href="#sym-rosette" x={5} y={2} width={14} height={14} />
      )}
    </svg>
  );
}

/* Watch film corner marks (Part 20) */

export type FilmCornerMarkKind =
  | "openStar"
  | "doubleDot"
  | "bracket"
  | "twinDiagonals"
  | "openSquare"
  | "arabesqueCurl";

export function FilmCornerMark({ kind, className }: OrnamentProps & { kind: FilmCornerMarkKind }) {
  if (kind === "twinDiagonals") return <TwinDiagonals className={className} />;
  if (kind === "openSquare") return <OpenSquare className={className} />;
  if (kind === "arabesqueCurl") return <ShortArabesque className={className} />;
  return (
    <svg viewBox="0 0 24 18" className={className} {...DECOR}>
      {kind === "openStar" && <use href="#sym-girih" x={6} y={3} width={12} height={12} />}
      {kind === "doubleDot" && (
        <>
          <circle cx={9} cy={9} r={1.5} fill="currentColor" />
          <circle cx={15} cy={9} r={1.5} fill="currentColor" />
        </>
      )}
      {kind === "bracket" && <path d="M7 14 V4 H17" {...STROKE_BASE} vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

/* Footer hairline and diamond (Part 22) */

export function FooterRule({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 56 16" className={className} {...DECOR}>
      <line x1={0} y1={2} x2={56} y2={2} stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <polygon points="4.5,6.5 9,11 4.5,15.5 0,11" fill="currentColor" />
    </svg>
  );
}

/* Section dividers (Part 08.6 & Parts 10-21) */

export type DividerName =
  | "hero"
  | "numbers"
  | "why"
  | "timeline"
  | "letter"
  | "studio"
  | "voices"
  | "fix"
  | "poetry"
  | "words"
  | "watch"
  | "sources";

export interface DividerProps {
  name: DividerName;
  className?: string;
}

const WORDS_DOTS = [38, 66.8, 95.6, 124.4, 153.2, 182] as const;

export function Divider({ name, className }: DividerProps) {
  const wrapperClass = className ? `section-divider ${className}` : "section-divider";

  return (
    <div className={wrapperClass} data-divider={name} aria-hidden="true">
      {name === "hero" && (
        <svg viewBox="0 0 280 20" className="section-divider-svg" {...DECOR}>
          <line x1={0} y1={10} x2={124} y2={10} stroke="var(--gold-soft)" strokeWidth={1} />
          <g color="var(--gold)"><use href="#sym-girih" x={130} y={0} width={20} height={20} /></g>
          <line x1={156} y1={10} x2={280} y2={10} stroke="var(--gold-soft)" strokeWidth={1} />
        </svg>
      )}
      {name === "numbers" && (
        <svg viewBox="0 0 172 16" className="section-divider-svg" {...DECOR}>
          <line x1={0} y1={8} x2={64} y2={8} stroke="var(--line)" strokeWidth={1} />
          <circle cx={76} cy={8} r={1.8} fill="var(--gold)" />
          <circle cx={86} cy={8} r={1.8} fill="var(--gold)" />
          <circle cx={96} cy={8} r={1.8} fill="var(--gold)" />
          <line x1={108} y1={8} x2={172} y2={8} stroke="var(--line)" strokeWidth={1} />
        </svg>
      )}
      {name === "why" && (
        <svg viewBox="0 0 240 16" className="section-divider-svg" {...DECOR}>
          <g color="var(--gold)" opacity={0.7}><rect width={240} height={16} fill="url(#pat-interlace)" /></g>
        </svg>
      )}
      {name === "timeline" && (
        <svg viewBox="0 0 204 16" className="section-divider-svg" {...DECOR}>
          <line x1={0} y1={8} x2={92} y2={8} stroke="var(--gold-soft)" strokeWidth={1} />
          <polygon points="102,2 106,8 102,14 98,8" fill="none" stroke="var(--gold)" strokeWidth={1} />
          <line x1={112} y1={8} x2={204} y2={8} stroke="var(--gold-soft)" strokeWidth={1} />
        </svg>
      )}
      {name === "letter" && (
        <svg viewBox="0 0 288 20" className="section-divider-svg" {...DECOR}>
          <line x1={0} y1={10} x2={90} y2={10} stroke="var(--gold-soft)" strokeWidth={1} />
          <g color="var(--gold)"><use href="#sym-arabesque" x={96} y={0} width={96} height={20} /></g>
          <line x1={198} y1={10} x2={288} y2={10} stroke="var(--gold-soft)" strokeWidth={1} />
        </svg>
      )}
      {name === "studio" && (
        <svg viewBox="0 0 144 16" className="section-divider-svg" {...DECOR}>
          <path d="M0 6 H60 M0 10 H60 M84 6 H144 M84 10 H144 M66 8 L72 2 L78 8 L74 12 M70 12 L66 8" fill="none" stroke="var(--gold-soft)" strokeWidth={1} strokeLinejoin="round" />
        </svg>
      )}
      {name === "voices" && (
        <svg viewBox="0 0 224 16" className="section-divider-svg" {...DECOR}>
          <line x1={0} y1={8} x2={48.5} y2={8} stroke="var(--teal)" strokeWidth={1} />
          <path d="M58.5 8 H107 M117 8 H165.5 M175.5 8 H224" fill="none" stroke="var(--gold-soft)" strokeWidth={1} />
        </svg>
      )}
      {name === "fix" && (
        <svg viewBox="0 0 180 16" className="section-divider-svg" {...DECOR}>
          <path d="M0 6 H82 M0 10 H82 M87 14 L93 2 M98 6 H180 M98 10 H180" fill="none" stroke="var(--seal)" strokeWidth={1} />
        </svg>
      )}
      {name === "poetry" && (
        <svg viewBox="0 0 260 16" className="section-divider-svg" {...DECOR}>
          <line x1={20} y1={8} x2={114} y2={8} stroke="var(--gold-soft)" strokeWidth={1} />
          <g color="var(--gold)"><use href="#sym-rosette" x={122} y={0} width={16} height={16} /></g>
          <line x1={146} y1={8} x2={240} y2={8} stroke="var(--gold-soft)" strokeWidth={1} />
        </svg>
      )}
      {name === "words" && (
        <svg viewBox="0 0 220 16" className="section-divider-svg" {...DECOR}>
          <circle cx={4} cy={8} r={3} fill="none" stroke="var(--gold)" strokeWidth={1} />
          <line x1={7} y1={8} x2={213} y2={8} stroke="var(--gold-soft)" strokeWidth={1} />
          {WORDS_DOTS.map((x) => (
            <circle key={x} cx={x} cy={8} r={1.5} fill="var(--gold)" />
          ))}
          <circle cx={216} cy={8} r={3} fill="none" stroke="var(--gold)" strokeWidth={1} />
        </svg>
      )}
      {name === "watch" && (
        <svg viewBox="0 0 256 16" className="section-divider-svg" {...DECOR}>
          <path d="M0 4 H256 M0 12 H256" fill="none" stroke="var(--gold-soft)" strokeWidth={1} />
          <rect x={112} y={6} width={6} height={4} fill="none" stroke="var(--gold)" strokeWidth={1} />
          <rect x={125} y={6} width={6} height={4} fill="none" stroke="var(--gold)" strokeWidth={1} />
          <rect x={138} y={6} width={6} height={4} fill="none" stroke="var(--gold)" strokeWidth={1} />
        </svg>
      )}
      {name === "sources" && (
        <svg viewBox="0 0 156 16" className="section-divider-svg" {...DECOR}>
          <path d="M5 4 H1 V12 H5 M1 8 H155 M151 4 H155 V12 H151" fill="none" stroke="var(--gold-soft)" strokeWidth={1} />
        </svg>
      )}
    </div>
  );
}

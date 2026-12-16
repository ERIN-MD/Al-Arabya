export type KeepsakeStyleId = "naskh" | "ruqaa" | "kufi" | "nastaliq";

export interface ScriptFontConfig {
  readonly id: KeepsakeStyleId;
  readonly primary: string;
  readonly cssStack: string;
  readonly canvasStack: string;
  readonly weight: number;
}

export const SCRIPT_FONTS: Record<KeepsakeStyleId, ScriptFontConfig> = {
  naskh: {
    id: "naskh",
    primary: "Amiri",
    cssStack: '"Amiri", serif',
    canvasStack: '"Amiri", "Tahoma", serif',
    weight: 700,
  },
  ruqaa: {
    id: "ruqaa",
    primary: "Aref Ruqaa",
    cssStack: '"Aref Ruqaa", serif',
    canvasStack: '"Aref Ruqaa", "Tahoma", serif',
    weight: 700,
  },
  kufi: {
    id: "kufi",
    primary: "Reem Kufi",
    cssStack: '"Reem Kufi", sans-serif',
    canvasStack: '"Reem Kufi", "Tahoma", sans-serif',
    weight: 700,
  },
  nastaliq: {
    id: "nastaliq",
    primary: "Noto Nastaliq Urdu",
    cssStack: '"Noto Nastaliq Urdu", serif',
    canvasStack: '"Noto Nastaliq Urdu", "Tahoma", serif',
    weight: 700,
  },
};

import { ar } from "../content/ar";

export type KeepsakeStyleId = "naskh" | "ruqaa" | "kufi" | "nastaliq";

export interface ExportKeepsakeOptions {
  readonly name: string;
  readonly style: KeepsakeStyleId;
}

export type KeepsakeExportErrorCode = "context" | "blob" | "url" | "download";

export class KeepsakeExportError extends Error {
  readonly code: KeepsakeExportErrorCode;

  constructor(code: KeepsakeExportErrorCode, message: string) {
    super(message);
    this.name = "KeepsakeExportError";
    this.code = code;
  }
}

interface FontConfig {
  readonly primary: string;
  readonly stack: string;
  readonly weight: number;
}

const STYLE_FONTS: Record<KeepsakeStyleId, FontConfig> = {
  naskh: {
    primary: "Amiri",
    stack: '"Amiri", "Tahoma", serif',
    weight: 700,
  },
  ruqaa: {
    primary: "Aref Ruqaa",
    stack: '"Aref Ruqaa", "Tahoma", serif',
    weight: 700,
  },
  kufi: {
    primary: "Reem Kufi",
    stack: '"Reem Kufi", "Tahoma", sans-serif',
    weight: 700,
  },
  nastaliq: {
    primary: "Noto Nastaliq Urdu",
    stack: '"Noto Nastaliq Urdu", "Tahoma", serif',
    weight: 700,
  },
};

const CAPTION_FONT_PRIMARY = "Noto Naskh Arabic";
const CAPTION_FONT_STACK = '"Noto Naskh Arabic", "Amiri", "Tahoma", serif';

const PHYSICAL_WIDTH = 1200;
const PHYSICAL_HEIGHT = 630;
const SCALE = 2;
const LOGICAL_WIDTH = PHYSICAL_WIDTH / SCALE;
const LOGICAL_HEIGHT = PHYSICAL_HEIGHT / SCALE;
const SAFE_LOGICAL_WIDTH = 1056 / SCALE;
const CENTER_X = 600 / SCALE;
const OPTICAL_CENTER_Y = 275 / SCALE;
const CAPTION_LINE_1_Y = 495 / SCALE;
const CAPTION_LINE_2_Y = 552 / SCALE;
const NAME_TOP_LIMIT = 30;
const NAME_BOTTOM_LIMIT = 220;
const FONT_LOAD_TIMEOUT_MS = 3000;
const REVOKE_DELAY_MS = 30_000;

async function waitForFonts(
  font: FontConfig,
  nameText: string,
  captionText: string,
): Promise<void> {
  if (typeof document === "undefined" || !document.fonts || typeof document.fonts.load !== "function") {
    return;
  }

  let timerId: number | null = null;
  const timeoutPromise = new Promise<void>((resolve) => {
    timerId = window.setTimeout(resolve, FONT_LOAD_TIMEOUT_MS);
  });

  const loadPromise = Promise.allSettled([
    document.fonts.load(`${font.weight} 70px "${font.primary}"`, nameText),
    document.fonts.load(`400 17px "${CAPTION_FONT_PRIMARY}"`, captionText),
  ]).then(() => undefined);

  try {
    await Promise.race([loadPromise, timeoutPromise]);
  } catch {
    // Proceed with fallback system Arabic font stack when font loading fails.
  } finally {
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
  }
}

function measureTextBounds(
  ctx: CanvasRenderingContext2D,
  text: string,
  logicalSize: number,
): { width: number; ascent: number; descent: number } {
  const metrics = ctx.measureText(text);
  const bboxLeft = typeof metrics.actualBoundingBoxLeft === "number" ? metrics.actualBoundingBoxLeft : 0;
  const bboxRight = typeof metrics.actualBoundingBoxRight === "number" ? metrics.actualBoundingBoxRight : 0;
  const width = Math.max(metrics.width, bboxLeft + bboxRight);
  const ascent =
    typeof metrics.actualBoundingBoxAscent === "number" && metrics.actualBoundingBoxAscent > 0
      ? metrics.actualBoundingBoxAscent
      : logicalSize * 0.72;
  const descent =
    typeof metrics.actualBoundingBoxDescent === "number" && metrics.actualBoundingBoxDescent >= 0
      ? metrics.actualBoundingBoxDescent
      : logicalSize * 0.28;
  return { width, ascent, descent };
}

function drawCornerBrackets(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = "#B4882F";
  ctx.lineWidth = 1;
  ctx.beginPath();
  // Top-right corner bracket
  ctx.moveTo(576, 36);
  ctx.lineTo(576, 24);
  ctx.lineTo(564, 24);
  ctx.moveTo(573, 34);
  ctx.lineTo(573, 27);
  ctx.lineTo(566, 27);
  // Bottom-left corner bracket
  ctx.moveTo(24, 279);
  ctx.lineTo(24, 291);
  ctx.lineTo(36, 291);
  ctx.moveTo(27, 281);
  ctx.lineTo(27, 288);
  ctx.lineTo(34, 288);
  ctx.stroke();
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new KeepsakeExportError("blob", "Canvas toBlob returned null"));
        }
      }, "image/png");
    } catch {
      reject(new KeepsakeExportError("blob", "Canvas toBlob threw an error"));
    }
  });
}

export async function exportKeepsake(options: ExportKeepsakeOptions): Promise<void> {
  const capturedName = options.name.trim() || ar.studio.defaultName;
  const capturedStyle = options.style;
  const fontConfig = STYLE_FONTS[capturedStyle];
  const captionLine1 = ar.studio.captionLine1;
  const captionLine2 = ar.studio.captionLine2;

  await waitForFonts(fontConfig, capturedName, `${captionLine1} ${captionLine2}`);

  const canvas = document.createElement("canvas");
  canvas.width = PHYSICAL_WIDTH;
  canvas.height = PHYSICAL_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new KeepsakeExportError("context", "Could not obtain 2D canvas context");
  }

  ctx.scale(SCALE, SCALE);
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Paper background
  ctx.fillStyle = "#FBF6EC";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Outer 3px physical gold frame inset 24px physical (1.5 logical / 12 logical inset)
  ctx.strokeStyle = "#B4882F";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, LOGICAL_WIDTH - 24, LOGICAL_HEIGHT - 24);

  // Inner softer gold rule 8px physical inside outer frame (16 logical inset)
  ctx.strokeStyle = "#E3C87E";
  ctx.lineWidth = 0.75;
  ctx.strokeRect(16, 16, LOGICAL_WIDTH - 32, LOGICAL_HEIGHT - 32);

  // Two corner brackets matching preview
  drawCornerBrackets(ctx);

  // Fit name from 140px physical down to 28px physical in 1px physical steps
  let chosenPhysicalSize = 28;
  let chosenBounds = { width: 0, ascent: 10, descent: 4 };

  for (let physicalSize = 140; physicalSize >= 28; physicalSize -= 1) {
    const logicalSize = physicalSize / SCALE;
    ctx.font = `${fontConfig.weight} ${logicalSize}px ${fontConfig.stack}`;
    const bounds = measureTextBounds(ctx, capturedName, logicalSize);
    const totalHeight = bounds.ascent + bounds.descent;
    const topEdge = OPTICAL_CENTER_Y - totalHeight / 2;
    const bottomEdge = OPTICAL_CENTER_Y + totalHeight / 2;

    chosenPhysicalSize = physicalSize;
    chosenBounds = bounds;

    if (
      bounds.width <= SAFE_LOGICAL_WIDTH &&
      topEdge >= NAME_TOP_LIMIT &&
      bottomEdge <= NAME_BOTTOM_LIMIT
    ) {
      break;
    }
  }

  const finalLogicalNameSize = chosenPhysicalSize / SCALE;
  ctx.font = `${fontConfig.weight} ${finalLogicalNameSize}px ${fontConfig.stack}`;
  ctx.fillStyle = "#171310";

  let nameBaselineY = OPTICAL_CENTER_Y + (chosenBounds.ascent - chosenBounds.descent) / 2;
  if (nameBaselineY - chosenBounds.ascent < NAME_TOP_LIMIT - 4) {
    nameBaselineY = NAME_TOP_LIMIT - 4 + chosenBounds.ascent;
  }
  if (nameBaselineY + chosenBounds.descent > NAME_BOTTOM_LIMIT + 4) {
    nameBaselineY = NAME_BOTTOM_LIMIT + 4 - chosenBounds.descent;
  }

  if (chosenBounds.width > SAFE_LOGICAL_WIDTH) {
    ctx.fillText(capturedName, CENTER_X, nameBaselineY, SAFE_LOGICAL_WIDTH);
  } else {
    ctx.fillText(capturedName, CENTER_X, nameBaselineY);
  }

  // Captions in Noto Naskh Arabic at 34px physical (17 logical)
  ctx.fillStyle = "#4A423B";
  ctx.font = `400 ${34 / SCALE}px ${CAPTION_FONT_STACK}`;
  ctx.fillText(captionLine1, CENTER_X, CAPTION_LINE_1_Y, SAFE_LOGICAL_WIDTH);

  let caption2PhysicalSize = 34;
  for (let physicalSize = 34; physicalSize >= 26; physicalSize -= 1) {
    const logicalSize = physicalSize / SCALE;
    ctx.font = `400 ${logicalSize}px ${CAPTION_FONT_STACK}`;
    const bounds = measureTextBounds(ctx, captionLine2, logicalSize);
    caption2PhysicalSize = physicalSize;
    if (bounds.width <= SAFE_LOGICAL_WIDTH) {
      break;
    }
  }

  ctx.font = `400 ${caption2PhysicalSize / SCALE}px ${CAPTION_FONT_STACK}`;
  ctx.fillText(captionLine2, CENTER_X, CAPTION_LINE_2_Y, SAFE_LOGICAL_WIDTH);

  const blob = await canvasToPngBlob(canvas);

  let objectUrl: string;
  try {
    objectUrl = URL.createObjectURL(blob);
  } catch {
    throw new KeepsakeExportError("url", "Could not create object URL for PNG blob");
  }

  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "ismi.png";
  link.rel = "noopener";
  link.style.display = "none";

  try {
    document.body.appendChild(link);
    link.click();
  } catch {
    URL.revokeObjectURL(objectUrl);
    throw new KeepsakeExportError("download", "Could not trigger keepsake download");
  } finally {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, REVOKE_DELAY_MS);
}

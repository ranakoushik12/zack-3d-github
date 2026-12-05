import * as THREE from "three";
import { BRAND_COLORS, BRAND_NAME } from "./brand";

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export type SurfaceKind =
  | "plaster"
  | "wood"
  | "brick"
  | "asphalt"
  | "tile"
  | "fabric"
  | "denim";

export function createPBRSurface(
  kind: SurfaceKind,
  opts: {
    baseColor?: string;
    secondaryColor?: string;
    repeat?: [number, number];
    seed?: number;
  } = {}
): PBRTextureSet {
  const size = 512;
  const [rx, ry] = opts.repeat ?? [2, 2];
  const rand = mulberry32(opts.seed ?? 1337);

  const [cColor, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);

  const fillBase = (hex: string, bumpGray = 128, roughGray = 180) => {
    ctxC.fillStyle = hex;
    ctxC.fillRect(0, 0, size, size);
    ctxB.fillStyle = `rgb(${bumpGray},${bumpGray},${bumpGray})`;
    ctxB.fillRect(0, 0, size, size);
    ctxR.fillStyle = `rgb(${roughGray},${roughGray},${roughGray})`;
    ctxR.fillRect(0, 0, size, size);
  };

  if (kind === "plaster") {
    fillBase(opts.baseColor ?? BRAND_COLORS.terracottaWall, 128, 195);
    for (let i = 0; i < 3200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 5;
      const light = rand() > 0.5;
      ctxC.fillStyle = light ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.04)";
      ctxC.beginPath();
      ctxC.arc(x, y, r, 0, Math.PI * 2);
      ctxC.fill();

      const g = Math.round(115 + rand() * 26);
      ctxB.fillStyle = `rgb(${g},${g},${g})`;
      ctxB.fillRect(x, y, r, r);

      const rg = Math.round(175 + rand() * 45);
      ctxR.fillStyle = `rgb(${rg},${rg},${rg})`;
      ctxR.fillRect(x, y, r * 1.4, r * 1.4);
    }
  } else if (kind === "wood") {
    fillBase(opts.baseColor ?? "#6E472B", 128, 155);
    const grain = opts.secondaryColor ?? "#4C2E19";
    for (let y = 0; y < size; y += 3) {
      const wave = Math.sin(y * 0.05) * 6;
      ctxC.strokeStyle = grain;
      ctxC.globalAlpha = 0.08 + rand() * 0.16;
      ctxC.lineWidth = 1 + rand() * 2;
      ctxC.beginPath();
      ctxC.moveTo(0, y);
      ctxC.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
      ctxC.stroke();

      const b = Math.round(110 + rand() * 35);
      ctxB.strokeStyle = `rgb(${b},${b},${b})`;
      ctxB.lineWidth = 1.5;
      ctxB.beginPath();
      ctxB.moveTo(0, y);
      ctxB.lineTo(size, y);
      ctxB.stroke();
    }
    ctxC.globalAlpha = 1;
    // Plank seams
    for (let px = 0; px < size; px += 128) {
      ctxC.fillStyle = "rgba(0,0,0,0.28)";
      ctxC.fillRect(px, 0, 2, size);
      ctxB.fillStyle = "rgb(55,55,55)";
      ctxB.fillRect(px, 0, 3, size);
    }
  } else if (kind === "brick") {
    fillBase(opts.secondaryColor ?? "#CBBFB4", 90, 225);
    const brickH = 42;
    const brickW = 104;
    const mortar = 6;
    for (let row = 0; row * brickH < size; row++) {
      const offset = (row % 2) * (brickW / 2);
      for (let col = -1; col * brickW < size; col++) {
        const x = col * brickW + offset + mortar / 2;
        const y = row * brickH + mortar / 2;
        const shade = Math.round((rand() - 0.5) * 26);
        ctxC.fillStyle = opts.baseColor ?? "#8B432C";
        ctxC.fillRect(x, y, brickW - mortar, brickH - mortar);
        ctxC.fillStyle = shade > 0 ? `rgba(255,220,200,${shade / 255})` : `rgba(0,0,0,${-shade / 255})`;
        ctxC.fillRect(x, y, brickW - mortar, brickH - mortar);

        const b = Math.round(145 + rand() * 25);
        ctxB.fillStyle = `rgb(${b},${b},${b})`;
        ctxB.fillRect(x, y, brickW - mortar, brickH - mortar);

        ctxR.fillStyle = "rgb(205,205,205)";
        ctxR.fillRect(x, y, brickW - mortar, brickH - mortar);
      }
    }
  } else if (kind === "asphalt") {
    fillBase(opts.baseColor ?? "#36393F", 128, 220);
    for (let i = 0; i < 6000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 2.2;
      const v = Math.round(35 + rand() * 55);
      ctxC.fillStyle = `rgb(${v},${v},${v + 2})`;
      ctxC.fillRect(x, y, r, r);

      const b = Math.round(90 + rand() * 75);
      ctxB.fillStyle = `rgb(${b},${b},${b})`;
      ctxB.fillRect(x, y, r, r);
    }
  } else if (kind === "tile") {
    fillBase(opts.baseColor ?? "#EAE4DC", 145, 130);
    const step = 128;
    ctxC.strokeStyle = opts.secondaryColor ?? "#C4BCB2";
    ctxC.lineWidth = 4;
    ctxB.strokeStyle = "rgb(75,75,75)";
    ctxB.lineWidth = 5;
    ctxR.strokeStyle = "rgb(220,220,220)";
    ctxR.lineWidth = 5;
    for (let i = 0; i <= size; i += step) {
      for (const ctx of [ctxC, ctxB, ctxR]) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 1200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctxC.fillStyle = "rgba(0,0,0,0.025)";
      ctxC.fillRect(x, y, 3, 3);
    }
  } else if (kind === "denim" || kind === "fabric") {
    const isDenim = kind === "denim";
    fillBase(opts.baseColor ?? (isDenim ? "#38598B" : BRAND_COLORS.charcoal), 128, 225);
    const step = isDenim ? 4 : 5;
    for (let y = 0; y < size; y += step) {
      ctxC.fillStyle = y % (step * 2) === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
      ctxC.fillRect(0, y, size, 2);
      ctxB.fillStyle = y % (step * 2) === 0 ? "rgb(142,142,142)" : "rgb(112,112,112)";
      ctxB.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += step) {
      ctxC.fillStyle = isDenim ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.025)";
      ctxC.fillRect(x, 0, 2, size);
    }
  }

  return {
    map: toTexture(cColor, true, rx, ry),
    bumpMap: toTexture(cBump, false, rx, ry),
    roughnessMap: toTexture(cRough, false, rx, ry),
  };
}

export function createBrandLogoTexture(opts: {
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  withBorder?: boolean;
} = {}): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = opts.bgColor ?? BRAND_COLORS.terracotta;
  ctx.fillRect(0, 0, 1024, 256);

  if (opts.withBorder) {
    ctx.strokeStyle = opts.accentColor ?? BRAND_COLORS.cream;
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, 992, 224);
  }

  ctx.fillStyle = opts.textColor ?? BRAND_COLORS.cream;
  ctx.font = "900 124px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(BRAND_NAME, 512, 134);

  return toTexture(canvas, true, 1, 1);
}

export function createPriceTagTexture(opts: {
  price: string;
  oldPrice?: string;
  subtitle?: string;
}): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 768);
  ctx.fillStyle = BRAND_COLORS.paperWhite;
  ctx.fillRect(0, 0, 512, 768);

  // Subtle paper fibers
  const rand = mulberry32(42);
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = "rgba(0,0,0,0.02)";
    ctx.fillRect(rand() * 512, rand() * 768, 2, 2);
  }

  // Brand header
  ctx.fillStyle = BRAND_COLORS.terracotta;
  ctx.font = "bold 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(BRAND_NAME, 256, 165);

  if (opts.oldPrice) {
    ctx.fillStyle = "#1E293B";
    ctx.font = "900 76px system-ui, sans-serif";
    ctx.fillText(opts.oldPrice, 256, 325);

    // Red strikethrough
    const metrics = ctx.measureText(opts.oldPrice);
    ctx.strokeStyle = BRAND_COLORS.saleRed;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(256 - metrics.width * 0.56, 302);
    ctx.lineTo(256 + metrics.width * 0.56, 294);
    ctx.stroke();

    const priceSize = opts.price.length >= 5 ? 128 : 156;
    ctx.fillStyle = BRAND_COLORS.saleRed;
    ctx.font = `900 ${priceSize}px system-ui, sans-serif`;
    ctx.fillText(opts.price, 256, 515);
  } else {
    const priceSize = opts.price.length >= 5 ? 132 : 164;
    ctx.fillStyle = "#111827";
    ctx.font = `900 ${priceSize}px system-ui, sans-serif`;
    ctx.fillText(opts.price, 256, 440);
  }

  if (opts.subtitle) {
    ctx.fillStyle = "#475569";
    ctx.font = "700 34px system-ui, sans-serif";
    ctx.fillText(opts.subtitle, 256, 650);
  }

  return toTexture(canvas, true, 1, 1);
}

export function createPosterTexture(opts: {
  headline: string;
  oldPrice?: string;
  newPrice: string;
  footer?: string;
}): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 720);
  ctx.fillStyle = BRAND_COLORS.saleRed;
  ctx.fillRect(0, 0, 512, 720);

  ctx.strokeStyle = BRAND_COLORS.paperWhite;
  ctx.lineWidth = 16;
  ctx.strokeRect(20, 20, 472, 680);

  ctx.fillStyle = BRAND_COLORS.paperWhite;
  ctx.textAlign = "center";
  ctx.font = "900 96px system-ui, sans-serif";
  ctx.fillText(opts.headline, 256, 155);

  if (opts.oldPrice) {
    ctx.font = "800 72px system-ui, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(opts.oldPrice, 256, 285);
    const w = ctx.measureText(opts.oldPrice).width;
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(256 - w * 0.58, 263);
    ctx.lineTo(256 + w * 0.58, 255);
    ctx.stroke();
  }

  const newPriceSize = opts.newPrice.length >= 5 ? 132 : 164;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${newPriceSize}px system-ui, sans-serif`;
  ctx.fillText(opts.newPrice, 256, 470);

  ctx.fillStyle = BRAND_COLORS.cream;
  ctx.font = "800 34px system-ui, sans-serif";
  ctx.fillText(opts.footer ?? BRAND_NAME, 256, 635);

  return toTexture(canvas, true, 1, 1);
}

export function createLetterTexture(opts: {
  header: string;
  lines: string[];
  stamp?: string;
}): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 680);
  ctx.fillStyle = BRAND_COLORS.paperWhite;
  ctx.fillRect(0, 0, 512, 680);

  ctx.fillStyle = BRAND_COLORS.terracotta;
  ctx.fillRect(0, 0, 512, 86);

  ctx.fillStyle = BRAND_COLORS.cream;
  ctx.font = "900 36px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(BRAND_NAME, 36, 56);

  ctx.fillStyle = "#111827";
  ctx.font = "900 38px system-ui, sans-serif";
  ctx.fillText(opts.header, 36, 155);

  ctx.fillStyle = "#334155";
  ctx.font = "600 26px system-ui, sans-serif";
  opts.lines.forEach((line, idx) => {
    ctx.fillText(line, 36, 220 + idx * 42);
  });

  if (opts.stamp) {
    ctx.save();
    ctx.translate(256, 515);
    ctx.rotate(-0.14);
    ctx.strokeStyle = BRAND_COLORS.saleRed;
    ctx.lineWidth = 8;
    ctx.strokeRect(-165, -45, 330, 90);
    ctx.fillStyle = BRAND_COLORS.saleRed;
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.stamp, 0, 2);
    ctx.restore();
  }

  return toTexture(canvas, true, 1, 1);
}

export function createCalendarTexture(opts: {
  month: string;
  dayName: string;
  dateNum: string;
}): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = BRAND_COLORS.paperWhite;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = BRAND_COLORS.terracotta;
  ctx.fillRect(0, 0, 512, 130);

  ctx.fillStyle = BRAND_COLORS.cream;
  ctx.textAlign = "center";
  ctx.font = "900 54px system-ui, sans-serif";
  ctx.fillText(opts.month.toUpperCase(), 256, 84);

  ctx.fillStyle = "#475569";
  ctx.font = "800 52px system-ui, sans-serif";
  ctx.fillText(opts.dayName.toUpperCase(), 256, 225);

  ctx.fillStyle = "#111827";
  ctx.font = "900 186px system-ui, sans-serif";
  ctx.fillText(opts.dateNum, 256, 420);

  return toTexture(canvas, true, 1, 1);
}

export function createScreenTexture(opts: {
  bg?: string;
  topLabel?: string;
  mainText: string;
  mainColor?: string;
  buttonText?: string;
  buttonBg?: string;
}): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 440);
  ctx.fillStyle = opts.bg ?? "#0B1F17";
  ctx.fillRect(0, 0, 768, 440);

  ctx.textAlign = "center";
  if (opts.topLabel) {
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText(opts.topLabel, 384, 110);
  }

  ctx.fillStyle = opts.mainColor ?? "#FFFFFF";
  ctx.font = "900 112px system-ui, sans-serif";
  ctx.fillText(opts.mainText, 384, opts.buttonText ? 225 : 265);

  if (opts.buttonText) {
    ctx.fillStyle = opts.buttonBg ?? "#22C55E";
    ctx.beginPath();
    ctx.roundRect(194, 285, 380, 92, 24);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.fillText(opts.buttonText, 384, 346);
  }

  return toTexture(canvas, true, 1, 1);
}

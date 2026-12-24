import { useEffect, useState } from 'react';

const cutoutCache = new Map<string, string>();

/**
 * Strips ONLY the connected pure-white outer studio background surrounding a
 * hand-inked character illustration.
 *
 * Uses a strict white threshold + 1px dilated dark-ink barrier so the fill can
 * never leak inside warm-white fur or make the character translucent.
 */
function stripOuterPaperBackground(img: HTMLImageElement): string {
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Sample average pure background RGB from the 4 corners
  const sampleAt = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2]] as const;
  };
  const corners = [
    sampleAt(1, 1),
    sampleAt(width - 2, 1),
    sampleAt(1, height - 2),
    sampleAt(width - 2, height - 2),
  ];
  const bgR = corners.reduce((s, c) => s + c[0], 0) / 4;
  const bgG = corners.reduce((s, c) => s + c[1], 0) / 4;
  const bgB = corners.reduce((s, c) => s + c[2], 0) / 4;

  // Build 1px-dilated dark-ink barrier mask so hairline breaks can never leak
  const ink = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pIdx = y * width + x;
      const i = pIdx * 4;
      const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (lum < 170) {
        ink[pIdx] = 1;
      }
    }
  }
  const barrier = new Uint8Array(ink);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const pIdx = y * width + x;
      if (ink[pIdx]) {
        barrier[pIdx - 1] = 1;
        barrier[pIdx + 1] = 1;
        barrier[pIdx - width] = 1;
        barrier[pIdx + width] = 1;
      }
    }
  }

  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  // Strict outer-background match: near-pure neutral white matching corners
  const isOuterBg = (pIdx: number) => {
    if (barrier[pIdx]) return false;
    const i = pIdx * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const min = Math.min(r, g, b);
    const max = Math.max(r, g, b);
    if (min < 232) return false;
    if (max - min > 18) return false;
    const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
    return dist < 44;
  };

  const enqueue = (x: number, y: number) => {
    const pIdx = y * width + x;
    if (visited[pIdx] || !isOuterBg(pIdx)) return;
    visited[pIdx] = 1;
    queue[tail++] = pIdx;
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const pIdx = queue[head++];
    data[pIdx * 4 + 3] = 0;
    const x = pIdx % width;
    const y = (pIdx - x) / width;

    if (x > 0) {
      const n = pIdx - 1;
      if (!visited[n] && isOuterBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x < width - 1) {
      const n = pIdx + 1;
      if (!visited[n] && isOuterBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = pIdx - width;
      if (!visited[n] && isOuterBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y < height - 1) {
      const n = pIdx + width;
      if (!visited[n] && isOuterBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Clean one-ring white halo right next to removed background without touching inner fur
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const pIdx = y * width + x;
      if (data[pIdx * 4 + 3] === 0) continue;
      if (ink[pIdx]) continue;
      const touchingBg =
        visited[pIdx - 1] ||
        visited[pIdx + 1] ||
        visited[pIdx - width] ||
        visited[pIdx + width];
      if (!touchingBg) continue;
      const i = pIdx * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const min = Math.min(r, g, b);
      const max = Math.max(r, g, b);
      if (min > 226 && max - min < 22) {
        data[i + 3] = 0;
      }
    }
  }

  // Explicitly ensure EVERY interior pixel (not visited as outer bg) is 100% opaque
  for (let pIdx = 0; pIdx < width * height; pIdx++) {
    if (!visited[pIdx] && data[pIdx * 4 + 3] > 0) {
      data[pIdx * 4 + 3] = 255;
    }
  }

  // Safety check: if too much of the center box was erased, abort and keep solid image
  const cx0 = Math.floor(width * 0.36);
  const cx1 = Math.floor(width * 0.64);
  const cy0 = Math.floor(height * 0.25);
  const cy1 = Math.floor(height * 0.75);
  let opaqueCount = 0;
  let totalCount = 0;
  for (let y = cy0; y < cy1; y++) {
    for (let x = cx0; x < cx1; x++) {
      totalCount++;
      if (data[(y * width + x) * 4 + 3] === 255) opaqueCount++;
    }
  }
  if (totalCount > 0 && opaqueCount / totalCount < 0.35) {
    return img.src;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function useTransparentCutout(src: string): string {
  const [cutout, setCutout] = useState<string>(() => cutoutCache.get(src) ?? src);

  useEffect(() => {
    const cached = cutoutCache.get(src);
    if (cached) {
      setCutout(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const result = stripOuterPaperBackground(img);
        cutoutCache.set(src, result);
        setCutout(result);
      } catch {
        setCutout(src);
      }
    };
    img.onerror = () => {
      if (!cancelled) setCutout(src);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return cutout;
}

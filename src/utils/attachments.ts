import type { DraftAttachment } from '../types';

const MAX_IMAGE_DIMENSION = 1080;
const MAX_DATA_URL_LENGTH = 360000;
const MAX_RAW_FILE_BYTES = 240000;
const MAX_LOCAL_VIDEO_BYTES = 20 * 1024 * 1024;

const ALLOWED_FILE_MIMES = new Set([
  'application/pdf',
  'text/plain',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/webm',
]);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function normalizeSafeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString().slice(0, 500);
  } catch {
    return null;
  }
}

export function extractEmbedVideo(
  rawUrl: string
): { kind: 'youtube' | 'vimeo' | 'direct-video'; src: string } | null {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id) {
        return {
          kind: 'youtube',
          src: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0`,
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = u.searchParams.get('v');
      if (v) {
        return {
          kind: 'youtube',
          src: `https://www.youtube.com/embed/${encodeURIComponent(v)}?rel=0`,
        };
      }
      const shortsMatch = u.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/);
      if (shortsMatch?.[1]) {
        return {
          kind: 'youtube',
          src: `https://www.youtube.com/embed/${encodeURIComponent(shortsMatch[1])}?rel=0`,
        };
      }
      const embedMatch = u.pathname.match(/^\/embed\/([a-zA-Z0-9_-]+)/);
      if (embedMatch?.[1]) {
        return {
          kind: 'youtube',
          src: `https://www.youtube.com/embed/${encodeURIComponent(embedMatch[1])}?rel=0`,
        };
      }
    }

    if (host === 'vimeo.com') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^\d+$/.test(id)) {
        return {
          kind: 'vimeo',
          src: `https://player.vimeo.com/video/${id}`,
        };
      }
    }

    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u.pathname)) {
      return {
        kind: 'direct-video',
        src: rawUrl,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function compressImageFile(file: File): Promise<DraftAttachment> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file.'));
      el.src = imageUrl;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
      const ratio = Math.min(
        MAX_IMAGE_DIMENSION / width,
        MAX_IMAGE_DIMENSION / height
      );
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable.');

    let quality = 0.82;
    let scale = 1;
    let dataUrl = '';

    for (let attempt = 0; attempt < 5; attempt++) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
        break;
      }
      quality -= 0.12;
      scale *= 0.82;
    }

    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      throw new Error(
        'Image is still too large after compression. Try a smaller photo.'
      );
    }

    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    const cleanName = (file.name || 'photo.jpg').replace(/\.[^.]+$/, '') + '.jpg';

    return {
      tempId: `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      kind: 'image',
      name: cleanName.slice(0, 140),
      mimeType: 'image/jpeg',
      sizeBytes: Math.min(approxBytes, 350000),
      dataUrl,
      externalUrl: '',
      caption: '',
    };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export async function readLocalVideoAttachment(file: File): Promise<DraftAttachment> {
  if (!file.type.startsWith('video/')) {
    throw new Error('Please choose a video file (MP4, WebM, or MOV).');
  }
  if (file.size > MAX_LOCAL_VIDEO_BYTES) {
    throw new Error(
      `Video is ${formatBytes(file.size)}. Please choose a video under 20 MB, or paste a YouTube link instead.`
    );
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read video.'));
    };
    reader.onerror = () => reject(new Error('Failed to read video file.'));
    reader.readAsDataURL(file);
  });
  return {
    tempId: `vid_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'file',
    name: (file.name || 'music-video.mp4').slice(0, 140),
    mimeType: file.type.slice(0, 100),
    sizeBytes: file.size,
    dataUrl,
    externalUrl: '',
    caption: '',
  };
}

export async function readSmallFileAttachment(file: File): Promise<DraftAttachment> {
  if (file.type.startsWith('image/')) {
    return compressImageFile(file);
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(
      `File "${file.name}" is ${formatBytes(file.size)}. Please choose a file under 230 KB, or attach it as a Link.`
    );
  }

  const mime = file.type || 'application/octet-stream';
  if (!ALLOWED_FILE_MIMES.has(mime)) {
    throw new Error(
      'Supported document/audio formats are PDF, TXT, MP3, WAV, OGG, M4A, and WebM audio. For other files, use a Link attachment.'
    );
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });

  if (dataUrl.length > MAX_DATA_URL_LENGTH) {
    throw new Error('Encoded file exceeds the 350 KB attachment limit.');
  }

  return {
    tempId: `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'file',
    name: (file.name || 'attachment').slice(0, 140),
    mimeType: mime.slice(0, 100),
    sizeBytes: file.size,
    dataUrl,
    externalUrl: '',
    caption: '',
  };
}

export function createDoodleAttachment(
  dataUrl: string,
  title = 'Hand-drawn Birthday Sketch'
): DraftAttachment {
  const approxBytes = Math.round((dataUrl.length * 3) / 4);
  return {
    tempId: `doodle_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'doodle',
    name: `${title.slice(0, 120)}.png`,
    mimeType: 'image/png',
    sizeBytes: Math.min(approxBytes, 350000),
    dataUrl,
    externalUrl: '',
    caption: '',
  };
}

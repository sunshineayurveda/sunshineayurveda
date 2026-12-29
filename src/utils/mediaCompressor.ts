/**
 * Browser-side Image & Video Compressor
 * Runs 100% locally in the browser with zero COOP/COEP headers so Firebase
 * Auth popups, YouTube embeds, and external media continue working smoothly.
 */

export type ImagePresetId = 'light' | 'balanced' | 'sharp';
export type VideoPresetId = 'light' | 'balanced' | 'clear';

export interface ImagePreset {
  id: ImagePresetId;
  label: string;
  hint: string;
  maxWidth: number;
  quality: number;
  targetMaxBytes: number;
}

export interface VideoPreset {
  id: VideoPresetId;
  label: string;
  hint: string;
  maxSide: number;
  videoBitsPerSecond: number;
  audioBitsPerSecond: number;
  fps: number;
}

export interface ImageCompressOptions {
  maxWidth: number;
  quality: number;
  format?: 'image/webp' | 'image/jpeg';
  targetMaxBytes?: number;
}

export interface ImageCompressResult {
  dataUrl: string;
  blob: Blob;
  originalBytes: number;
  compressedBytes: number;
  savedPct: number;
  width: number;
  height: number;
  mimeType: 'image/webp' | 'image/jpeg';
  ext: 'webp' | 'jpg';
}

export interface VideoCompressOptions {
  maxSide: number;
  videoBitsPerSecond: number;
  audioBitsPerSecond: number;
  fps: number;
}

export interface VideoCompressResult {
  blob: Blob;
  objectUrl: string;
  mimeType: string;
  ext: 'mp4' | 'webm';
  originalBytes: number;
  compressedBytes: number;
  savedPct: number;
  width: number;
  height: number;
  durationSec: number;
  hasAudio: boolean;
}

export const IMAGE_PRESETS: ImagePreset[] = [
  {
    id: 'light',
    label: 'Ultra Light',
    hint: '640px · Smallest file (cards & posters)',
    maxWidth: 640,
    quality: 0.62,
    targetMaxBytes: 80000,
  },
  {
    id: 'balanced',
    label: 'Balanced',
    hint: '960px · Best mix of speed & clarity',
    maxWidth: 960,
    quality: 0.74,
    targetMaxBytes: 165000,
  },
  {
    id: 'sharp',
    label: 'Sharp HD',
    hint: '1280px · Higher detail for gallery/banners',
    maxWidth: 1280,
    quality: 0.84,
    targetMaxBytes: 260000,
  },
];

export const VIDEO_PRESETS: VideoPreset[] = [
  {
    id: 'light',
    label: 'Small File (360p)',
    hint: 'Fastest loading on mobile data',
    maxSide: 640,
    videoBitsPerSecond: 550_000,
    audioBitsPerSecond: 64_000,
    fps: 24,
  },
  {
    id: 'balanced',
    label: 'Balanced (480p)',
    hint: 'Smooth & clear for patient reels',
    maxSide: 854,
    videoBitsPerSecond: 950_000,
    audioBitsPerSecond: 96_000,
    fps: 24,
  },
  {
    id: 'clear',
    label: 'Clear (720p)',
    hint: 'High clarity with smaller bitrate',
    maxSide: 1280,
    videoBitsPerSecond: 1_700_000,
    audioBitsPerSecond: 128_000,
    fps: 30,
  },
];

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(2) : mb.toFixed(1)} MB`;
}

export function getDataUrlByteSize(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

export function formatSavingsLabel(originalBytes: number, compressedBytes: number): string {
  const pct =
    originalBytes > 0
      ? Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100))
      : 0;
  if (compressedBytes >= originalBytes && originalBytes > 0) {
    return `${formatFileSize(originalBytes)} → ${formatFileSize(compressedBytes)} (already compact)`;
  }
  return `${formatFileSize(originalBytes)} → ${formatFileSize(compressedBytes)} (${pct}% smaller)`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const header = parts[0] || '';
  const b64 = parts[1] || '';
  const mimeMatch = header.match(/data:([^;]+);base64/i);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function encodeCanvasBestFormat(
  canvas: HTMLCanvasElement,
  preferred: 'image/webp' | 'image/jpeg',
  quality: number
): { dataUrl: string; mimeType: 'image/webp' | 'image/jpeg' } {
  const q = Math.min(0.95, Math.max(0.25, quality));
  if (preferred === 'image/webp') {
    const webp = canvas.toDataURL('image/webp', q);
    if (webp.startsWith('data:image/webp')) {
      return { dataUrl: webp, mimeType: 'image/webp' };
    }
  }
  return { dataUrl: canvas.toDataURL('image/jpeg', q), mimeType: 'image/jpeg' };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

export async function compressImageAdvanced(
  source: File | Blob | string,
  options: ImageCompressOptions
): Promise<ImageCompressResult> {
  const preferred = options.format || 'image/webp';
  const originalBytes = typeof source === 'string' ? getDataUrlByteSize(source) : source.size;
  const srcUrl = typeof source === 'string' ? source : await readFileAsDataUrl(source);
  const img = await loadImageElement(srcUrl);

  const maxSide = Math.max(120, options.maxWidth || 960);
  let scale = Math.min(1, maxSide / Math.max(img.width, img.height, 1));
  let w = Math.max(1, Math.round(img.width * scale));
  let h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable in this browser.');

  const draw = (dw: number, dh: number) => {
    canvas.width = dw;
    canvas.height = dh;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dw, dh);
    ctx.drawImage(img, 0, 0, dw, dh);
  };

  draw(w, h);

  let q = Math.min(0.95, Math.max(0.25, options.quality));
  let encoded = encodeCanvasBestFormat(canvas, preferred, q);
  const targetMax = options.targetMaxBytes;

  // Step down quality & size smoothly if targetMaxBytes is set (for Firestore docs)
  if (targetMax && encoded.dataUrl.length > targetMax) {
    const attempts = [0.68, 0.56, 0.46];
    for (const nextQ of attempts) {
      if (encoded.dataUrl.length <= targetMax) break;
      if (nextQ >= q) continue;
      q = nextQ;
      encoded = encodeCanvasBestFormat(canvas, preferred, q);
    }
    let resizePass = 0;
    while (encoded.dataUrl.length > targetMax && resizePass < 2 && Math.max(w, h) > 280) {
      w = Math.max(1, Math.round(w * 0.78));
      h = Math.max(1, Math.round(h * 0.78));
      draw(w, h);
      encoded = encodeCanvasBestFormat(canvas, preferred, Math.min(q, 0.58));
      resizePass += 1;
    }
  }

  // If WebP ended up larger than JPEG on a rare browser/photo, pick the smaller one
  if (encoded.mimeType === 'image/webp') {
    const jpegCheck = canvas.toDataURL('image/jpeg', q);
    if (jpegCheck.length < encoded.dataUrl.length) {
      encoded = { dataUrl: jpegCheck, mimeType: 'image/jpeg' };
    }
  }

  const blob = dataUrlToBlob(encoded.dataUrl);
  const compressedBytes = blob.size;
  const savedPct =
    originalBytes > 0
      ? Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100))
      : 0;

  return {
    dataUrl: encoded.dataUrl,
    blob,
    originalBytes,
    compressedBytes,
    savedPct,
    width: w,
    height: h,
    mimeType: encoded.mimeType,
    ext: encoded.mimeType === 'image/webp' ? 'webp' : 'jpg',
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function getSupportedVideoMimeType(): { mimeType: string; ext: 'mp4' | 'webm' } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: '', ext: 'webm' };
  }
  const candidates: Array<{ mimeType: string; ext: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
    } catch {
      // continue
    }
  }
  return { mimeType: '', ext: 'webm' };
}

export function isVideoCompressionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof MediaRecorder === 'undefined') return false;
  const testCanvas = document.createElement('canvas');
  return typeof testCanvas.captureStream === 'function';
}

export function captureVideoPoster(
  file: File,
  seekSec = 0.5,
  maxWidth = 480
): Promise<ImageCompressResult> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    const cleanup = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    video.onerror = () => {
      cleanup();
      reject(new Error('Could not read video frame.'));
    };

    video.onloadedmetadata = () => {
      const targetTime = Math.min(Math.max(0.05, seekSec), Math.max(0.05, (video.duration || 1) - 0.1));
      try {
        video.currentTime = targetTime;
      } catch {
        video.currentTime = 0;
      }
    };

    video.onseeked = async () => {
      try {
        const vw = video.videoWidth || 480;
        const vh = video.videoHeight || 854;
        const scale = Math.min(1, maxWidth / Math.max(vw, vh, 1));
        const w = Math.max(1, Math.round(vw * scale));
        const h = Math.max(1, Math.round(vh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.drawImage(video, 0, 0, w, h);
        const rawUrl = canvas.toDataURL('image/jpeg', 0.88);
        cleanup();
        const res = await compressImageAdvanced(rawUrl, {
          maxWidth,
          quality: 0.72,
          format: 'image/webp',
          targetMaxBytes: 58000,
        });
        resolve(res);
      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    video.src = objectUrl;
  });
}

export async function compressVideoInBrowser(
  file: File,
  options: VideoCompressOptions,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal
): Promise<VideoCompressResult> {
  if (!isVideoCompressionSupported()) {
    throw new Error('Your browser does not support in-browser video compression. Please use Chrome, Edge, or Firefox.');
  }
  if (signal?.aborted) {
    throw new Error('Compression cancelled.');
  }

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = objectUrl;
  video.playsInline = true;
  video.preload = 'auto';
  video.crossOrigin = 'anonymous';
  // Muted via gain node if AudioContext is used, otherwise keep unmuted=false so audio tracks stream
  video.muted = false;
  video.volume = 1;

  const waitLoaded = new Promise<void>((resolve, reject) => {
    const onMeta = () => {
      cleanupListeners();
      resolve();
    };
    const onErr = () => {
      cleanupListeners();
      reject(new Error('Could not decode this video file. Try MP4 or WebM format.'));
    };
    const cleanupListeners = () => {
      video.removeEventListener('loadedmetadata', onMeta);
      video.removeEventListener('error', onErr);
    };
    video.addEventListener('loadedmetadata', onMeta);
    video.addEventListener('error', onErr);
  });

  await waitLoaded;

  const durationSec = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  const origW = video.videoWidth || 640;
  const origH = video.videoHeight || 360;
  const maxSide = Math.max(240, options.maxSide || 854);
  const scale = Math.min(1, maxSide / Math.max(origW, origH, 1));
  // Ensure even dimensions for H.264/VP8/VP9 encoders
  const outW = Math.max(2, Math.round((origW * scale) / 2) * 2);
  const outH = Math.max(2, Math.round((origH * scale) / 2) * 2);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    URL.revokeObjectURL(objectUrl);
    throw new Error('Canvas 2D context unavailable.');
  }

  const fps = Math.max(15, Math.min(30, options.fps || 24));
  const canvasStream = canvas.captureStream(fps);
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  let audioCtx: AudioContext | null = null;
  let hasAudio = false;

  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) {
      audioCtx = new AC();
      const sourceNode = audioCtx.createMediaElementSource(video);
      const destNode = audioCtx.createMediaStreamDestination();
      sourceNode.connect(destNode);
      // Do NOT connect to audioCtx.destination so it stays silent during compression
      const audioTracks = destNode.stream.getAudioTracks();
      if (audioTracks.length > 0) {
        combinedTracks.push(...audioTracks);
        hasAudio = true;
      }
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => {});
      }
    }
  } catch {
    // Fallback to video captureStream audio if available
    const maybeCap = video as HTMLVideoElement & {
      captureStream?: () => MediaStream;
      mozCaptureStream?: () => MediaStream;
    };
    try {
      const vStream = maybeCap.captureStream?.() || maybeCap.mozCaptureStream?.();
      const aTracks = vStream?.getAudioTracks() || [];
      if (aTracks.length > 0) {
        combinedTracks.push(...aTracks);
        hasAudio = true;
      }
      video.muted = true;
    } catch {
      video.muted = true;
    }
  }

  const combinedStream = new MediaStream(combinedTracks);
  const chosen = getSupportedVideoMimeType();
  const recorderOptions: MediaRecorderOptions = {
    videoBitsPerSecond: options.videoBitsPerSecond,
    ...(hasAudio ? { audioBitsPerSecond: options.audioBitsPerSecond } : {}),
  };
  if (chosen.mimeType) recorderOptions.mimeType = chosen.mimeType;

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(combinedStream, recorderOptions);
  } catch {
    recorder = new MediaRecorder(combinedStream);
  }

  const chunks: BlobPart[] = [];
  let rafId = 0;
  let finished = false;

  const cleanupAll = () => {
    if (rafId) cancelAnimationFrame(rafId);
    try {
      video.pause();
    } catch {}
    combinedStream.getTracks().forEach((tr) => {
      try {
        tr.stop();
      } catch {}
    });
    if (audioCtx) {
      audioCtx.close().catch(() => {});
    }
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  };

  return new Promise<VideoCompressResult>((resolve, reject) => {
    const abortHandler = () => {
      if (finished) return;
      finished = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {}
      cleanupAll();
      reject(new Error('Compression cancelled.'));
    };

    if (signal) {
      signal.addEventListener('abort', abortHandler, { once: true });
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      if (signal) signal.removeEventListener('abort', abortHandler);
      cleanupAll();
      reject(new Error('Video encoding failed in this browser.'));
    };

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      if (signal) signal.removeEventListener('abort', abortHandler);
      const mimeType = recorder.mimeType || chosen.mimeType || 'video/webm';
      const ext: 'mp4' | 'webm' = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType });
      cleanupAll();
      if (blob.size === 0) {
        reject(new Error('Compressed video was empty. Please try another preset or file.'));
        return;
      }
      onProgress?.(100);
      const savedPct =
        file.size > 0 ? Math.max(0, Math.round(((file.size - blob.size) / file.size) * 100)) : 0;
      resolve({
        blob,
        objectUrl: URL.createObjectURL(blob),
        mimeType,
        ext,
        originalBytes: file.size,
        compressedBytes: blob.size,
        savedPct,
        width: outW,
        height: outH,
        durationSec,
        hasAudio,
      });
    };

    const drawLoop = () => {
      if (finished || video.paused || video.ended) return;
      ctx.drawImage(video, 0, 0, outW, outH);
      if (durationSec > 0 && onProgress) {
        const pct = Math.min(99, Math.round((video.currentTime / durationSec) * 100));
        onProgress(pct);
      }
      rafId = requestAnimationFrame(drawLoop);
    };

    video.onended = () => {
      ctx.drawImage(video, 0, 0, outW, outH);
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {}
    };

    try {
      recorder.start(250);
    } catch {
      cleanupAll();
      reject(new Error('Could not start video recorder.'));
      return;
    }

    video.play().then(() => {
      ctx.drawImage(video, 0, 0, outW, outH);
      drawLoop();
    }).catch(() => {
      // Retry muted if autoplay policy blocks unmuted play
      video.muted = true;
      video.play().then(() => {
        ctx.drawImage(video, 0, 0, outW, outH);
        drawLoop();
      }).catch(() => {
        if (finished) return;
        finished = true;
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {}
        cleanupAll();
        reject(new Error('Could not play video for compression. Try clicking again.'));
      });
    });
  });
}

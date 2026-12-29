import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Minimize2,
  Upload,
  X,
} from 'lucide-react';
import {
  IMAGE_PRESETS,
  type ImagePresetId,
  type ImageCompressResult,
  VIDEO_PRESETS,
  type VideoPresetId,
  type VideoCompressResult,
  captureVideoPoster,
  compressImageAdvanced,
  compressVideoInBrowser,
  formatFileSize,
  isVideoCompressionSupported,
  triggerBlobDownload,
} from '../utils/mediaCompressor';

export const MediaCompressorTab: React.FC = () => {
  const [mode, setMode] = useState<'image' | 'video'>('image');

  // Image compressor state
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [imgPreset, setImgPreset] = useState<ImagePresetId>('balanced');
  const [imgMaxWidth, setImgMaxWidth] = useState<number>(960);
  const [imgQuality, setImgQuality] = useState<number>(74);
  const [imgFormat, setImgFormat] = useState<'image/webp' | 'image/jpeg'>('image/webp');
  const [imgBusy, setImgBusy] = useState(false);
  const [imgResult, setImgResult] = useState<ImageCompressResult | null>(null);
  const [imgError, setImgError] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Video compressor state
  const [vidFile, setVidFile] = useState<File | null>(null);
  const [vidPreset, setVidPreset] = useState<VideoPresetId>('balanced');
  const [vidBusy, setVidBusy] = useState(false);
  const [vidProgress, setVidProgress] = useState(0);
  const [vidResult, setVidResult] = useState<VideoCompressResult | null>(null);
  const [vidError, setVidError] = useState('');
  const [posterBusy, setPosterBusy] = useState(false);
  const [posterResult, setPosterResult] = useState<ImageCompressResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (vidResult?.objectUrl) URL.revokeObjectURL(vidResult.objectUrl);
    };
  }, [vidResult?.objectUrl]);

  const runImageCompress = async (
    file: File,
    opts?: { maxWidth?: number; quality?: number; format?: 'image/webp' | 'image/jpeg' }
  ) => {
    setImgBusy(true);
    setImgError('');
    setCopiedUrl(false);
    try {
      const res = await compressImageAdvanced(file, {
        maxWidth: opts?.maxWidth ?? imgMaxWidth,
        quality: (opts?.quality ?? imgQuality) / 100,
        format: opts?.format ?? imgFormat,
      });
      setImgResult(res);
    } catch (err) {
      setImgResult(null);
      setImgError(err instanceof Error ? err.message : 'Could not compress this image.');
    } finally {
      setImgBusy(false);
    }
  };

  const handleSelectImage = (file: File) => {
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      setImgError('Please choose a JPG, PNG, or WebP image file.');
      return;
    }
    setImgFile(file);
    void runImageCompress(file);
  };

  const handleApplyImagePreset = (presetId: ImagePresetId) => {
    const preset = IMAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setImgPreset(presetId);
    setImgMaxWidth(preset.maxWidth);
    const qPct = Math.round(preset.quality * 100);
    setImgQuality(qPct);
    if (imgFile) {
      void runImageCompress(imgFile, { maxWidth: preset.maxWidth, quality: qPct });
    }
  };

  const handleCopyDataUrl = async () => {
    if (!imgResult?.dataUrl) return;
    try {
      await navigator.clipboard.writeText(imgResult.dataUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      setImgError('Could not copy automatically. Please download the file instead.');
    }
  };

  const handleDownloadImage = () => {
    if (!imgResult || !imgFile) return;
    const base = imgFile.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'image';
    triggerBlobDownload(imgResult.blob, `${base}-compressed.${imgResult.ext}`);
  };

  const handleSelectVideo = (file: File) => {
    if (!file.type.startsWith('video/')) {
      setVidError('Please select a valid video file (MP4, MOV, or WebM).');
      return;
    }
    if (vidResult?.objectUrl) URL.revokeObjectURL(vidResult.objectUrl);
    setVidFile(file);
    setVidResult(null);
    setPosterResult(null);
    setVidError('');
    setVidProgress(0);
  };

  const handleCompressVideo = async () => {
    if (!vidFile) return;
    const preset = VIDEO_PRESETS.find((p) => p.id === vidPreset) || VIDEO_PRESETS[1];
    if (vidResult?.objectUrl) URL.revokeObjectURL(vidResult.objectUrl);
    setVidResult(null);
    setVidError('');
    setVidProgress(0);
    setVidBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await compressVideoInBrowser(
        vidFile,
        {
          maxSide: preset.maxSide,
          videoBitsPerSecond: preset.videoBitsPerSecond,
          audioBitsPerSecond: preset.audioBitsPerSecond,
          fps: preset.fps,
        },
        (pct) => setVidProgress(pct),
        controller.signal
      );
      setVidResult(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Video compression failed.';
      if (msg !== 'Compression cancelled.') setVidError(msg);
    } finally {
      setVidBusy(false);
      abortRef.current = null;
    }
  };

  const handleCancelVideo = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setVidBusy(false);
    setVidProgress(0);
  };

  const handleDownloadVideo = () => {
    if (!vidResult || !vidFile) return;
    const base = vidFile.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'video';
    triggerBlobDownload(vidResult.blob, `${base}-compressed.${vidResult.ext}`);
  };

  const handleCapturePoster = async () => {
    if (!vidFile) return;
    setPosterBusy(true);
    setVidError('');
    try {
      const res = await captureVideoPoster(vidFile, 0.5, 480);
      setPosterResult(res);
    } catch {
      setVidError('Could not capture a poster frame from this video.');
    } finally {
      setPosterBusy(false);
    }
  };

  const handleDownloadPoster = () => {
    if (!posterResult || !vidFile) return;
    const base = vidFile.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'poster';
    triggerBlobDownload(posterResult.blob, `${base}-poster.${posterResult.ext}`);
  };

  const videoSupported = isVideoCompressionSupported();

  return (
    <div className="max-w-4xl space-y-5">
      <div className="rounded-2xl border border-[#e3d9c3] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#143f34]">
              <Minimize2 className="h-5 w-5 text-[#155340]" aria-hidden="true" />
              Media Compressor (Image &amp; Video)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5a7165]">
              Reduce image and video file sizes directly in your browser before uploading so the clinic webpage loads faster and stays smooth. Every image uploaded in Doctors, Gallery, Treatments, and Posters is also compressed automatically.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-[#dfd5be] bg-[#fbf8f0] p-1">
            <button
              type="button"
              onClick={() => setMode('image')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                mode === 'image' ? 'bg-[#155340] text-white' : 'text-[#4c6256] hover:bg-white'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" /> Image
            </button>
            <button
              type="button"
              onClick={() => setMode('video')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                mode === 'video' ? 'bg-[#155340] text-white' : 'text-[#4c6256] hover:bg-white'
              }`}
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" /> Video
            </button>
          </div>
        </div>
      </div>

      {mode === 'image' ? (
        <div className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c9d6cd] bg-[#f7faf8] px-4 py-7 text-center transition-colors hover:border-[#155340] hover:bg-[#edf5f0]">
            <Upload className="h-6 w-6 text-[#155340]" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-[#143f34]">
              {imgFile ? imgFile.name : 'Choose an image to compress (JPG, PNG, WebP)'}
            </span>
            <span className="mt-1 text-xs text-[#5a7165]">
              {imgFile
                ? `Original size: ${formatFileSize(imgFile.size)} · Click to pick another`
                : 'Runs locally in your browser — nothing is sent to external servers'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) handleSelectImage(f);
              }}
            />
          </label>

          {/* Presets */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {IMAGE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyImagePreset(p.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  imgPreset === p.id
                    ? 'border-[#155340] bg-[#edf5f0]'
                    : 'border-[#e3d9c3] bg-[#fbf8f0] hover:bg-white'
                }`}
              >
                <span className="block text-xs font-bold text-[#143f34]">{p.label}</span>
                <span className="mt-0.5 block text-[11px] text-[#5a7165]">{p.hint}</span>
              </button>
            ))}
          </div>

          {/* Fine Controls */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#ece5d5] bg-[#fbf8f0] p-4 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-[#143f34]">
              Quality: <span className="tabular-nums text-[#155340]">{imgQuality}%</span>
              <input
                type="range"
                min={35}
                max={92}
                step={1}
                value={imgQuality}
                onChange={(e) => setImgQuality(Number(e.target.value))}
                className="mt-2 w-full accent-[#155340]"
              />
            </label>
            <label className="block text-xs font-semibold text-[#143f34]">
              Max Dimension
              <select
                value={imgMaxWidth}
                onChange={(e) => setImgMaxWidth(Number(e.target.value))}
                className="mt-1.5 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-normal"
              >
                <option value={480}>480 px (Icons / Cards / Posters)</option>
                <option value={640}>640 px (Doctor Cards)</option>
                <option value={960}>960 px (Gallery / Hero)</option>
                <option value={1280}>1280 px (HD Banner)</option>
              </select>
            </label>
            <label className="block text-xs font-semibold text-[#143f34]">
              Output Format
              <select
                value={imgFormat}
                onChange={(e) => setImgFormat(e.target.value as 'image/webp' | 'image/jpeg')}
                className="mt-1.5 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs font-normal"
              >
                <option value="image/webp">WebP (Smallest &amp; Fastest)</option>
                <option value="image/jpeg">JPEG (Universal)</option>
              </select>
            </label>
          </div>

          {imgFile && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={imgBusy}
                onClick={() => runImageCompress(imgFile)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                {imgBusy ? 'Compressing...' : 'Apply & Re-compress'}
              </button>
            </div>
          )}

          {imgError && (
            <p className="rounded-xl bg-[#fbece7] px-3.5 py-2.5 text-xs font-semibold text-[#8f2d14]">
              {imgError}
            </p>
          )}

          {imgResult && (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#b8dac3] bg-[#edf8f0] p-4 sm:grid-cols-[160px_1fr] sm:items-center">
              <div className="overflow-hidden rounded-xl border border-[#cfe3d4] bg-white">
                <img
                  src={imgResult.dataUrl}
                  alt="Compressed preview"
                  className="aspect-square w-full object-contain"
                />
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <span className="block text-[10px] font-semibold text-[#5a7165]">Original</span>
                    <span className="block text-sm font-bold text-[#143f34] tabular-nums">
                      {formatFileSize(imgResult.originalBytes)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <span className="block text-[10px] font-semibold text-[#5a7165]">Compressed</span>
                    <span className="block text-sm font-bold text-[#155340] tabular-nums">
                      {formatFileSize(imgResult.compressedBytes)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <span className="block text-[10px] font-semibold text-[#5a7165]">Saved</span>
                    <span className="block text-sm font-bold text-[#a95512] tabular-nums">
                      {imgResult.savedPct}%
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <span className="block text-[10px] font-semibold text-[#5a7165]">Size</span>
                    <span className="block text-sm font-bold text-[#143f34] tabular-nums">
                      {imgResult.width}×{imgResult.height}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download .{imgResult.ext}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyDataUrl}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#155340] bg-white px-4 text-xs font-semibold text-[#155340] hover:bg-[#f4f8f5]"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy Data URL
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5">
          {!videoSupported && (
            <p className="rounded-xl border border-[#efd7a8] bg-[#fff7e6] px-3.5 py-2.5 text-xs font-medium text-[#7a4a12]">
              In-browser video compression requires Chrome, Edge, or Firefox on desktop/Android.
            </p>
          )}

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c9d6cd] bg-[#f7faf8] px-4 py-7 text-center transition-colors hover:border-[#155340] hover:bg-[#edf5f0]">
            <Film className="h-6 w-6 text-[#155340]" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-[#143f34]">
              {vidFile ? vidFile.name : 'Choose a video to compress (MP4, MOV, WebM)'}
            </span>
            <span className="mt-1 text-xs text-[#5a7165]">
              {vidFile
                ? `Original size: ${formatFileSize(vidFile.size)} · Click to pick another`
                : 'Re-encodes video in real-time inside your browser with audio preserved'}
            </span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) handleSelectVideo(f);
              }}
            />
          </label>

          {/* Video Presets */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {VIDEO_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={vidBusy}
                onClick={() => setVidPreset(p.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors disabled:opacity-60 ${
                  vidPreset === p.id
                    ? 'border-[#155340] bg-[#edf5f0]'
                    : 'border-[#e3d9c3] bg-[#fbf8f0] hover:bg-white'
                }`}
              >
                <span className="block text-xs font-bold text-[#143f34]">{p.label}</span>
                <span className="mt-0.5 block text-[11px] text-[#5a7165]">{p.hint}</span>
              </button>
            ))}
          </div>

          {vidFile && (
            <div className="flex flex-wrap items-center gap-2.5">
              {!vidBusy ? (
                <>
                  <button
                    type="button"
                    disabled={!videoSupported}
                    onClick={handleCompressVideo}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
                  >
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                    Compress Video Now
                  </button>
                  <button
                    type="button"
                    disabled={posterBusy}
                    onClick={handleCapturePoster}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#155340] bg-white px-4 text-xs font-semibold text-[#155340] hover:bg-[#edf5f0] disabled:opacity-60"
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {posterBusy ? 'Capturing...' : 'Extract Compressed Poster'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelVideo}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e3c8c2] bg-[#fbece7] px-4 text-xs font-semibold text-[#8f2d14]"
                >
                  <X className="h-4 w-4" aria-hidden="true" /> Cancel Compression
                </button>
              )}
              <span className="text-[11px] text-[#5a7165]">
                Keep this tab open until compression reaches 100%.
              </span>
            </div>
          )}

          {vidBusy && (
            <div className="space-y-1.5 rounded-xl border border-[#cfe3d4] bg-[#edf8f0] p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#143f34]">
                <span>Compressing video locally...</span>
                <span className="tabular-nums">{vidProgress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-[#155340] transition-all duration-200"
                  style={{ width: `${Math.max(2, vidProgress)}%` }}
                />
              </div>
            </div>
          )}

          {vidError && (
            <p className="rounded-xl bg-[#fbece7] px-3.5 py-2.5 text-xs font-semibold text-[#8f2d14]">
              {vidError}
            </p>
          )}

          {posterResult && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#e3d9c3] bg-[#fbf8f0] p-3.5">
              <img
                src={posterResult.dataUrl}
                alt="Video poster frame"
                className="h-16 w-16 rounded-lg border border-[#dcd2bc] bg-white object-cover"
              />
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-bold text-[#143f34]">Compressed Poster Ready</p>
                <p className="text-[#5a7165] tabular-nums">
                  {formatFileSize(posterResult.compressedBytes)} · {posterResult.width}×{posterResult.height} ({posterResult.ext.toUpperCase()})
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadPoster}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download Poster
              </button>
            </div>
          )}

          {vidResult && (
            <div className="space-y-4 rounded-2xl border border-[#b8dac3] bg-[#edf8f0] p-4">
              <video
                src={vidResult.objectUrl}
                controls
                playsInline
                className="mx-auto max-h-[320px] w-full rounded-xl bg-black"
              />
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl bg-white p-2.5 text-center">
                  <span className="block text-[10px] font-semibold text-[#5a7165]">Original</span>
                  <span className="block text-sm font-bold text-[#143f34] tabular-nums">
                    {formatFileSize(vidResult.originalBytes)}
                  </span>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center">
                  <span className="block text-[10px] font-semibold text-[#5a7165]">Compressed</span>
                  <span className="block text-sm font-bold text-[#155340] tabular-nums">
                    {formatFileSize(vidResult.compressedBytes)}
                  </span>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center">
                  <span className="block text-[10px] font-semibold text-[#5a7165]">Saved</span>
                  <span className="block text-sm font-bold text-[#a95512] tabular-nums">
                    {vidResult.savedPct}%
                  </span>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center">
                  <span className="block text-[10px] font-semibold text-[#5a7165]">Output</span>
                  <span className="block text-sm font-bold text-[#143f34] tabular-nums">
                    {vidResult.width}×{vidResult.height} · {vidResult.ext.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadVideo}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#155340] px-5 text-xs font-semibold text-white hover:bg-[#103e32]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Compressed Video (.{vidResult.ext})
                </button>
                <span className="text-xs text-[#2c5243]">
                  {vidResult.hasAudio ? 'Audio preserved' : 'Video track only'} · Upload the downloaded file to YouTube or your video host and paste the link in Guide Videos.
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

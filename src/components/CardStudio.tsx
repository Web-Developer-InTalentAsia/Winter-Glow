import React, { useRef, useState } from 'react';
import { Camera, Check, Download, Share2, Trash2, Upload } from 'lucide-react';
import { CardState, CardThemeId, THEME_LIST } from '../types/card';
import { renderGreetingCardCanvas } from '../utils/cardCanvas';
import { CameraModal } from './CameraModal';
import { GreetingCardPreview } from './GreetingCardPreview';

interface CardStudioProps {
  state: CardState;
  setState: React.Dispatch<React.SetStateAction<CardState>>;
}

export const CardStudio: React.FC<CardStudioProps> = ({ state, setState }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [isRemoving, setIsRemoving] = useState(false);
  const [photoStatus, setPhotoStatus] = useState('');
  const [originalPhoto, setOriginalPhoto] = useState<string | null>(null);
  const [cutoutPhoto, setCutoutPhoto] = useState<string | null>(null);
  const photoJob = useRef(0);
  const readPhoto = (blob: Blob) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Cannot read this image.'));
    reader.readAsDataURL(blob);
  });
  const processPhoto = async (source: Blob | string) => {
    const job = ++photoJob.current;
    setIsRemoving(true);
    setCutoutPhoto(null);
    setPhotoStatus('Opening photo...');
    try {
      const original = typeof source === 'string' ? source : await readPhoto(source);
      if (job !== photoJob.current) return;
      setOriginalPhoto(original);
      setState(prev => ({ ...prev, photoDataUrl: original, photoZoom: 1, photoOffsetX: 0, photoOffsetY: 0 }));
      setPhotoStatus('Removing background. The first photo takes a little longer...');
      const { removeBackground } = await import('@imgly/background-removal');
      const blob = await removeBackground(source, {
        model: 'isnet_quint8',
        proxyToWorker: true,
        progress: (key, current, total) => {
          if (job === photoJob.current && key.startsWith('fetch') && total > 0)
            setPhotoStatus('Preparing background remover: ' + Math.round(current / total * 100) + '%');
        },
      });
      const cutout = await readPhoto(blob);
      if (job !== photoJob.current) return;
      setCutoutPhoto(cutout);
      setState(prev => ({ ...prev, photoDataUrl: cutout }));
      setPhotoStatus('Background removed. Your photo is ready.');
    } catch {
      if (job === photoJob.current) setPhotoStatus('Could not remove the background. Your original photo is kept. Check your connection and retry.');
    } finally {
      if (job === photoJob.current) setIsRemoving(false);
    }
  };
  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) { setPhotoStatus('Please choose an image file.'); return; }
    void processPhoto(file);
  };

  const handleDownload = async () => {
    setIsExporting(true);
    setStatusMsg(null);
    try {
      const canvas = await renderGreetingCardCanvas(state, 1200, 1600);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) throw new Error('Could not create the card image.');
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'winter-glow-christmas-card.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setStatusMsg('PNG download started. Check your Downloads folder.');
      }
    } catch {
      setStatusMsg('Could not save card. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    setIsExporting(true);
    setStatusMsg(null);
    try {
      const canvas = await renderGreetingCardCanvas(state, 1200, 1600);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );

      if (blob && typeof navigator.share === 'function') {
        const file = new File([blob], 'winter-glow-christmas-card.png', {
          type: 'image/png',
        });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Winter Glow — Merry Christmas',
            text: state.message || 'Merry Christmas!',
            files: [file],
          });
          setStatusMsg('Card shared.');
          return;
        }
      }

      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'winter-glow-christmas-card.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setStatusMsg('Saved PNG so you can share it anywhere.');
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setStatusMsg('Use Download PNG image to save and share your card.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
      {/* Left: Tactile Card Display */}
      <div className="preview-panel lg:col-span-6 lg:sticky lg:top-6">
        <div className="preview-heading"><span>YOUR CHRISTMAS CARD</span><span className="live-badge">Live preview</span></div>
        <div className="preview-stage">
        <GreetingCardPreview
          state={state}
          onUpdatePan={(offsetX, offsetY) =>
            setState((prev) => ({
              ...prev,
              photoOffsetX: offsetX,
              photoOffsetY: offsetY,
            }))
          }
          onTriggerUpload={() => fileInputRef.current?.click()}
        />
        </div>
        <p className="preview-caption">{state.photoDataUrl ? "Drag your photo to find the perfect position." : "Your photo. Your words. Ready to send."}</p>
        <div className="preview-download-area">
          <button type="button" onClick={handleDownload} disabled={isExporting || isRemoving} className="preview-download-button">
            <Download className="w-4 h-4" />
            {isRemoving ? 'Finishing your photo...' : isExporting ? 'Preparing image...' : 'Download PNG image'}
          </button>
          <span>1200 ? 1600 px ? Photo, greeting and decorations included</span>
          {statusMsg && <p role="status">{statusMsg}</p>}
        </div>
      </div>

      {/* Right: Studio Controls */}
      <div className="studio-controls lg:col-span-6 bg-white/95 rounded-2xl border border-[#E6E0D6] p-6 sm:p-8 shadow-[0_8px_30px_rgba(28,24,18,0.04)] space-y-6">
        {/* Photo */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-2xl font-semibold text-[#1F1C18]">
              <span className="step-number">01</span> Your Photo
            </h2>
            {state.photoDataUrl && (
              <button
                type="button"
                onClick={() =>
                  { photoJob.current++; setIsRemoving(false); setOriginalPhoto(null); setCutoutPhoto(null); setPhotoStatus(''); setState((prev) => ({ ...prev, photoDataUrl: null })); }
                }
                className="text-xs font-medium text-stone-500 hover:text-[#8C1D24] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              className="min-h-[48px] px-4 py-3 rounded-xl bg-[#8C1D24] text-white text-sm font-medium hover:bg-[#73161C] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Take Photo</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-4 py-3 rounded-xl border border-[#D8D0C5] bg-[#FAF8F5] text-[#1F1C18] text-sm font-medium hover:bg-[#F2EDE6] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Photo</span>
            </button>
          </div>

          <p className="photo-auto-note">Automatic background removal is on</p>
          {photoStatus && <p className="photo-processing" role="status" aria-live="polite">{isRemoving && <span className="processing-dot" />}{photoStatus}</p>}
          {originalPhoto && !isRemoving && <div className="photo-options">
            <button type="button" onClick={() => setState(prev => ({ ...prev, photoDataUrl: originalPhoto }))}>Use original</button>
            {cutoutPhoto ? <button type="button" onClick={() => setState(prev => ({ ...prev, photoDataUrl: cutoutPhoto }))}>Use cutout</button> : <button type="button" onClick={() => void processPhoto(originalPhoto)}>Retry removal</button>}
          </div>}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = '';
            }}
          />
        </div>

        <hr className="border-[#ECE7DF]" />

        {/* Templates */}
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1F1C18] mb-3">
            <span className="step-number">02</span> Choose your style
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {THEME_LIST.map((theme) => {
              const selected = state.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      themeId: theme.id as CardThemeId,
                    }))
                  }
                  aria-pressed={selected}
                  className={`template-choice relative text-left rounded-xl p-3 border transition-all cursor-pointer ${
                    selected
                      ? 'border-[#1F3D2B] bg-[#1F3D2B]/[0.04] ring-1 ring-[#1F3D2B]/30'
                      : 'border-[#E6E0D6] hover:border-[#C8BFB2] bg-white'
                  }`}
                >
                  <div className="template-thumbnail" aria-hidden="true">
                    <div className="template-thumbnail-content">
                      <GreetingCardPreview state={{ ...state, themeId: theme.id }} onUpdatePan={() => {}} onTriggerUpload={() => {}} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-3">
                    <span className="block text-xs font-semibold text-[#1F1C18]">{theme.name}</span>
                    <span className={`template-check ${selected ? 'is-selected' : ''}`}>{selected && <Check className="w-3 h-3" />}</span>
                  </div>
                  <span className="block text-[10px] text-[#82796B] mt-1">{theme.subtitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        <hr className="border-[#ECE7DF]" />

        {/* Greeting */}
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#1F1C18]">
            <span className="step-number">03</span> Make it personal
          </h2>

          <div>
            <label
              htmlFor="wg-message"
              className="block text-xs font-medium text-[#5C554C] mb-1"
            >
              Message <span className="float-right font-normal">{state.message.length}/140</span>
            </label>
            <textarea
              id="wg-message"
              rows={2}
              maxLength={140}
              value={state.message}
              onChange={(e) =>
                setState((prev) => ({ ...prev, message: e.target.value }))
              }
              placeholder="Wishing you a season filled with warmth, peace, and joyful memories."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD8CE] bg-[#FAF8F5]/60 text-sm text-[#1F1C18] focus:outline-none focus:border-[#1F3D2B] focus:bg-white resize-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="wg-sender"
              className="block text-xs font-medium text-[#5C554C] mb-1"
            >
              Signed By
            </label>
            <input
              id="wg-sender"
              type="text"
              maxLength={36}
              value={state.sender}
              onChange={(e) =>
                setState((prev) => ({ ...prev, sender: e.target.value }))
              }
              placeholder="With warm wishes"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DFD8CE] bg-[#FAF8F5]/60 text-sm text-[#1F1C18] focus:outline-none focus:border-[#1F3D2B] focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Save & Share */}
        <div className="pt-1 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={isExporting || isRemoving}
            onClick={handleDownload}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#1F3D2B] text-white text-sm font-medium hover:bg-[#162D1F] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Preparing...' : 'Download PNG image'}</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleShare}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-white text-[#1F1C18] border border-[#D8D0C5] text-sm font-medium hover:bg-[#FAF8F5] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>

        {statusMsg && (
          <p
            role="status"
            className="text-xs font-medium text-[#1F3D2B] flex items-center justify-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{statusMsg}</span>
          </p>
        )}
      </div>

      <CameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(dataUrl) => {
          setCameraOpen(false);
          void processPhoto(dataUrl);
        }}
        onFallbackFile={handleFile}
      />
    </div>
  );
};

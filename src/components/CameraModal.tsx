import React, { useEffect, useRef, useState } from 'react';
import { Camera, FlipHorizontal2, RefreshCw, Upload, X } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
  onFallbackFile: (file: File) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  onFallbackFile,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirrored, setMirrored] = useState<boolean>(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReady, setIsReady] = useState<boolean>(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCountdown(null);
      setIsReady(false);
      setErrorMsg(null);
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setErrorMsg(null);
      setIsReady(false);
      stopStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMsg('Live camera preview is not supported in this browser. You can use your device camera or upload a photo below.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsReady(true);
        }
      } catch {
        if (!cancelled) {
          setErrorMsg('Camera access was declined or unavailable. Use the native camera button below or upload a photo.');
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facingMode]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      takeSnapshot();
      setCountdown(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const takeSnapshot = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (mirrored && facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopStream();
    onCapture(dataUrl);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111312]/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Take a Christmas photo"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#171A18] leading-tight">
              Take Your Photo
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Center yourself inside the frame for your Christmas card
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24]"
            aria-label="Close camera"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="relative w-full aspect-[4/4] bg-[#141716] rounded-xl overflow-hidden border border-stone-200 flex items-center justify-center">
            {!errorMsg ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${
                    mirrored && facingMode === 'user' ? '-scale-x-100' : ''
                  }`}
                />
                {/* Subtle portrait framing corners */}
                <div className="pointer-events-none absolute inset-6 border border-white/35 rounded-lg" />
                {countdown !== null && countdown > 0 && (
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                    <span className="font-display text-7xl font-semibold text-white tabular-nums">
                      {countdown}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="p-6 text-center max-w-xs">
                <Camera className="w-10 h-10 text-stone-400 mx-auto mb-3" />
                <p className="text-sm text-stone-200 leading-relaxed mb-5">
                  {errorMsg}
                </p>
                <button
                  type="button"
                  onClick={() => fallbackInputRef.current?.click()}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#171A18] text-sm font-medium inline-flex items-center gap-2 hover:bg-stone-100 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Open Device Camera / Gallery</span>
                </button>
              </div>
            )}
          </div>

          <input
            ref={fallbackInputRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onFallbackFile(file);
                onClose();
              }
            }}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Switch Camera</span>
              </button>

              {facingMode === 'user' && (
                <button
                  type="button"
                  onClick={() => setMirrored((v) => !v)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                    mirrored
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  <span>Mirror</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                disabled={!isReady || countdown !== null}
                onClick={() => setCountdown(3)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                3s Timer
              </button>
              <button
                type="button"
                disabled={!isReady}
                onClick={takeSnapshot}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#9E1B24] text-white text-sm font-medium hover:bg-[#82151C] disabled:opacity-40 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Capture Photo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

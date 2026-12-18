import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, X } from 'lucide-react';

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({ isOpen, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  const qrUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}`;
  }, []);

  useEffect(() => {
    if (!isOpen || !canvasRef.current || !qrUrl) return;
    QRCode.toCanvas(canvasRef.current, qrUrl, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#141816', light: '#FFFFFF' },
    }).catch(() => {});
  }, [isOpen, qrUrl]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    const temp = document.createElement('canvas');
    await QRCode.toCanvas(temp, qrUrl, {
      width: 900,
      margin: 3,
      errorCorrectionLevel: 'H',
      color: { dark: '#141816', light: '#FFFFFF' },
    });
    const link = document.createElement('a');
    link.href = temp.toDataURL('image/png');
    link.download = 'christmas-card-qr.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111312]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Scan QR Code"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 shadow-2xl p-6 text-center relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="font-display text-2xl font-semibold text-[#171A18] mt-1">
          Scan QR Code
        </h2>
        <p className="text-xs text-stone-600 mt-1 mb-5">
          Scan with a phone camera to open this card maker and upload or take a photo.
        </p>

        <div className="inline-block p-3 bg-white rounded-xl border border-stone-200 shadow-xs">
          <canvas ref={canvasRef} className="w-[210px] h-[210px] block" />
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#163A2B] text-white text-sm font-medium hover:bg-[#102B20] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download QR</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-[#171A18] text-sm font-medium hover:bg-stone-50 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#163A2B]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

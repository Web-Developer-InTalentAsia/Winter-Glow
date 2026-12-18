import React, { useEffect, useRef, useState } from 'react';
import { CardState } from '../types/card';
import { renderGreetingCardCanvas } from '../utils/cardCanvas';

interface GreetingCardPreviewProps {
  state: CardState;
  onUpdatePan: (offsetX: number, offsetY: number) => void;
  onTriggerUpload: () => void;
  miniature?: boolean;
}

export const GreetingCardPreview: React.FC<GreetingCardPreviewProps> = ({ state, onUpdatePan, onTriggerUpload, miniature = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState(false);
  const drag = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    void renderGreetingCardCanvas(state, miniature ? 300 : 900, miniature ? 400 : 1200)
      .then(rendered => {
        if (cancelled || !canvasRef.current) return;
        const canvas = canvasRef.current;
        canvas.width = rendered.width;
        canvas.height = rendered.height;
        canvas.getContext('2d')?.drawImage(rendered, 0, 0);
      })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [state, miniature]);

  const stopDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    drag.current = null;
  };

  return (
    <div className="w-full max-w-[440px] mx-auto">
      <div className="card-surface relative aspect-[3/4] overflow-hidden rounded-[4px] shadow-[0_12px_28px_-10px_rgba(24,20,16,0.22)]"
        role={miniature ? undefined : state.photoDataUrl ? 'group' : 'button'}
        tabIndex={!miniature && !state.photoDataUrl ? 0 : undefined}
        aria-label={miniature ? undefined : state.photoDataUrl ? 'Card preview. Drag the photo to reposition it.' : 'Add a photo to your Christmas card'}
        onClick={() => { if (!miniature && !state.photoDataUrl) onTriggerUpload(); }}
        onKeyDown={event => {
          if (!miniature && !state.photoDataUrl && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onTriggerUpload(); }
        }}
        onPointerDown={event => {
          if (miniature || !state.photoDataUrl) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width * 1200;
          const y = (event.clientY - bounds.top) / bounds.height * 1600;
          if (x < 190 || x > 1010 || y < 400 || y > 1130) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, offsetX: state.photoOffsetX, offsetY: state.photoOffsetY };
        }}
        onPointerMove={event => {
          if (!drag.current) return;
          const width = event.currentTarget.getBoundingClientRect().width;
          onUpdatePan(
            Math.round(Math.max(-50, Math.min(50, drag.current.offsetX + (event.clientX - drag.current.x) / width * 150))),
            Math.round(Math.max(-50, Math.min(50, drag.current.offsetY + (event.clientY - drag.current.y) / width * 150)))
          );
        }}
        onPointerUp={stopDrag} onPointerCancel={stopDrag}
        style={{ cursor: miniature ? undefined : state.photoDataUrl ? 'grab' : 'pointer', touchAction: !miniature && state.photoDataUrl ? 'none' : 'auto' }}>
        <canvas ref={canvasRef} width={miniature ? 300 : 900} height={miniature ? 400 : 1200} className="block w-full h-full" aria-label="Christmas greeting card" />
        {error && <p role="status" className="absolute inset-0 flex items-center justify-center bg-[#FAF7F0] p-5 text-center text-sm">Could not load this card. Please try another photo or refresh.</p>}
      </div>
    </div>
  );
};

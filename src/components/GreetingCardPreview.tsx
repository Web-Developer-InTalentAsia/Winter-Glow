import React, { useRef } from 'react';
import { ImagePlus } from 'lucide-react';
import { cardLights3d, cardHolly3d, extraCardDecoration, getCardDecorationUrl } from '../utils/cardDecorations';
import { CARD_THEMES, CardState, PhotoTone } from '../types/card';

interface GreetingCardPreviewProps {
  state: CardState;
  onUpdatePan: (offsetX: number, offsetY: number) => void;
  onTriggerUpload: () => void;
}

function getCssFilter(tone: PhotoTone): string {
  switch (tone) {
    case 'warm':
      return 'sepia(0.16) saturate(1.1) contrast(1.03) brightness(1.02)';
    case 'noir':
      return 'grayscale(1) contrast(1.12) brightness(1.02)';
    default:
      return 'none';
  }
}

export const GreetingCardPreview: React.FC<GreetingCardPreviewProps> = ({
  state,
  onUpdatePan,
  onTriggerUpload,
}) => {
  const theme = CARD_THEMES[state.themeId];
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    initOffsetX: number;
    initOffsetY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    initOffsetX: 0,
    initOffsetY: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!state.photoDataUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      initOffsetX: state.photoOffsetX,
      initOffsetY: state.photoOffsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextX = Math.max(-50, Math.min(50, dragRef.current.initOffsetX + dx * 0.35));
    const nextY = Math.max(-50, Math.min(50, dragRef.current.initOffsetY + dy * 0.35));
    onUpdatePan(Math.round(nextX), Math.round(nextY));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      dragRef.current.active = false;
    }
  };

  const renderPhotoSlot = (extraClass = '', placeholderBg = '') => (
    <div
      onClick={() => {
        if (!state.photoDataUrl) onTriggerUpload();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${
        state.photoDataUrl
          ? 'cursor-grab active:cursor-grabbing touch-none'
          : 'cursor-pointer group'
      } ${extraClass}`}
      style={{
        backgroundColor: placeholderBg,
      }}
    >
      {state.photoDataUrl ? (
        <img
          src={state.photoDataUrl}
          alt="Christmas greeting portrait"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none select-none transition-transform duration-100"
          style={{
            filter: getCssFilter(state.photoTone),
            transform: `scale(${state.photoZoom}) translate(${state.photoOffsetX * 0.4}%, ${state.photoOffsetY * 0.4}%)`,
          }}
        />
      ) : (
        <div className="p-4 flex flex-col items-center justify-center text-center opacity-70 group-hover:opacity-100 transition-opacity">
          <ImagePlus
            className="w-7 h-7 mb-2 stroke-[1.5]"
            style={{ color: theme.headlineColor }}
          />
          <span
            className="font-display text-lg font-medium"
            style={{ color: theme.headlineColor }}
          >
            Tap to add photo
          </span>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-[440px] mx-auto">
      <div
        className="card-surface relative w-full aspect-[3/4] rounded-[4px] overflow-hidden shadow-[0_12px_28px_-10px_rgba(24,20,16,0.22)] select-none"
        style={{ backgroundColor: theme.paperBg }}
      >
        <img src={getCardDecorationUrl(state.themeId)} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none z-10" />
        <img src={extraCardDecoration.src} alt="" aria-hidden="true" className="absolute pointer-events-none z-10" style={{ left: '5%', bottom: '7%', width: '20%', aspectRatio: '3 / 2' }} />
        <img src={cardLights3d.src} alt="" aria-hidden="true" className="absolute pointer-events-none z-10" style={{ left: '18.333333%', top: 0, width: '63.333333%', height: '8.75%' }} />
        <div className="card-brand-mark" style={{ color: theme.headlineColor }}><span>Winter Glow</span></div>
        {/* Template 1: Classic Arch */}
        {state.themeId === 'arch' && (
          <div className="relative w-full h-full p-[4.5%] flex flex-col">
            <div
              className="w-full h-full border-[1.5px] p-[1.4%] flex flex-col"
              style={{ borderColor: theme.borderColor }}
            >
              <div
                className="w-full h-full border px-[8%] py-[5.5%] flex flex-col items-center justify-between text-center"
                style={{ borderColor: 'rgba(156, 175, 152, 0.4)' }}
              >
                <p
                  className="text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] uppercase"
                  style={{ color: theme.accentColor }}
                >
                  CHRISTMAS WISHES
                </p>

                <div
                  className="w-[74%] aspect-[66/77] rounded-t-full overflow-hidden border-[1.5px]"
                  style={{ borderColor: '#9CAF98' }}
                >
                  {renderPhotoSlot('rounded-t-full', '#2C4C3C')}
                </div>

                <div className="w-full flex flex-col items-center">
                  <h2
                    className="font-display font-medium leading-[1.12] text-[clamp(1.6rem,3.6vw,2.15rem)]"
                    style={{ color: theme.headlineColor }}
                  >
                    {state.headline.trim() || 'Merry Christmas'}
                  </h2>
                  <div
                    className="w-10 h-[1.5px] my-2"
                    style={{ backgroundColor: '#9CAF98' }}
                  />
                  {state.message.trim() && (
                    <p
                      className="text-[10.5px] sm:text-[11.5px] leading-[1.45] max-w-[92%] line-clamp-3"
                      style={{ color: theme.bodyColor }}
                    >
                      {state.message.trim()}
                    </p>
                  )}
                </div>

                <div className="min-h-[20px]">
                  {state.sender.trim() && (
                    <p
                      className="font-display italic font-semibold text-sm sm:text-base"
                      style={{ color: theme.accentColor }}
                    >
                      {state.sender.trim()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Template 2: Heritage Red */}
        {state.themeId === 'crimson' && (
          <div className="relative w-full h-full p-[4.8%]">
            <div
              className="w-full h-full border px-[8%] py-[5.5%] flex flex-col items-center justify-between text-center"
              style={{ borderColor: 'rgba(191, 201, 180, 0.5)' }}
            >
              <p
                className="text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] uppercase"
                style={{ color: theme.accentColor }}
              >
                  CHRISTMAS WISHES
              </p>

              {/* Classic White Photo Mat */}
              <div className="w-[84%] bg-[#FAF7F0] p-[7px] pb-[15px]">
                <div className="w-full aspect-[76/72]">
                  {renderPhotoSlot('', '#EAE5DA')}
                </div>
              </div>

              <div className="w-full flex flex-col items-center">
                <h2
                  className="font-display font-semibold leading-[1.05] text-[clamp(1.6rem,3.6vw,2.15rem)]"
                  style={{ color: theme.headlineColor }}
                >
                  {state.headline.trim() || 'Merry Christmas'}
                </h2>
                <img src={cardHolly3d} alt="" aria-hidden="true" className="w-[8%] aspect-[3/2] object-contain my-1" />
                {state.message.trim() && (
                  <p
                    className="text-[10.5px] sm:text-[11.5px] leading-[1.45] max-w-[92%] line-clamp-3"
                    style={{ color: theme.bodyColor }}
                  >
                    {state.message.trim()}
                  </p>
                )}
              </div>

              <div className="min-h-[20px]">
                {state.sender.trim() && (
                  <p
                    className="font-display italic font-semibold text-sm sm:text-base"
                    style={{ color: theme.accentColor }}
                  >
                    {state.sender.trim()}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Template 3: Modern Print */}
        {state.themeId === 'editorial' && (
          <div className="relative w-full h-full p-[6%] flex flex-col items-center justify-between text-center">
            <div className="w-full aspect-[1056/880]">
              {renderPhotoSlot('', '#E4E7DD')}
            </div>

            <div className="w-full flex-1 flex flex-col items-center justify-center px-3 pt-4">
              <h2
                className="font-display font-medium leading-[1.12] text-[clamp(1.7rem,3.8vw,2.25rem)]"
                style={{ color: theme.headlineColor }}
              >
                {state.headline.trim() || 'Merry Christmas'}
              </h2>
              {state.message.trim() && (
                <p
                  className="mt-2.5 text-[10.5px] sm:text-[11.5px] leading-[1.5] max-w-[90%] line-clamp-3"
                  style={{ color: theme.bodyColor }}
                >
                  {state.message.trim()}
                </p>
              )}
            </div>

            <p
              className="font-display italic font-semibold text-sm sm:text-base pb-1"
              style={{ color: theme.accentColor }}
            >
              {state.sender.trim()}
            </p>
          </div>
        )}

        {/* Template 4: Midnight Pine */}
        {state.themeId === 'midnight' && (
          <div className="relative w-full h-full p-[5.3%]">
            {/* Brass Corner Brackets */}
            <span
              aria-hidden="true"
              className="absolute top-[4%] left-[5.3%] w-5 h-5 border-t-[1.5px] border-l-[1.5px]"
              style={{ borderColor: theme.borderColor }}
            />
            <span
              aria-hidden="true"
              className="absolute top-[4%] right-[5.3%] w-5 h-5 border-t-[1.5px] border-r-[1.5px]"
              style={{ borderColor: theme.borderColor }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[4%] left-[5.3%] w-5 h-5 border-b-[1.5px] border-l-[1.5px]"
              style={{ borderColor: theme.borderColor }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[4%] right-[5.3%] w-5 h-5 border-b-[1.5px] border-r-[1.5px]"
              style={{ borderColor: theme.borderColor }}
            />

            <div className="w-full h-full px-[6%] py-[3.5%] flex flex-col items-center justify-between text-center">
              <p
                className="text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] uppercase"
                style={{ color: theme.accentColor }}
              >
                  CHRISTMAS WISHES
              </p>

              <div
                className="w-[78%] aspect-[72/74] p-[4px] border"
                style={{ borderColor: theme.borderColor }}
              >
                {renderPhotoSlot('', '#303731')}
              </div>

              <div className="w-full flex flex-col items-center">
                <h2
                  className="font-display font-semibold leading-[1.05] text-[clamp(1.6rem,3.6vw,2.15rem)]"
                  style={{ color: theme.headlineColor }}
                >
                  {state.headline.trim() || 'Merry Christmas'}
                </h2>
                <div
                  className="w-10 h-[1px] my-2 opacity-65"
                  style={{ backgroundColor: theme.borderColor }}
                />
                {state.message.trim() && (
                  <p
                    className="text-[10.5px] sm:text-[11.5px] leading-[1.45] max-w-[92%] line-clamp-3"
                    style={{ color: theme.bodyColor }}
                  >
                    {state.message.trim()}
                  </p>
                )}
              </div>

              <div className="min-h-[20px]">
                {state.sender.trim() && (
                  <p
                    className="font-display italic font-semibold text-sm sm:text-base"
                    style={{ color: theme.accentColor }}
                  >
                    {state.sender.trim()}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

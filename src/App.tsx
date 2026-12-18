import christmasHolly3d from './assets/images/christmas-holly-bell-3d.png';
import christmasLights3d from './assets/images/christmas-lights-3d.png';
import christmasWreathGifts3d from './assets/images/christmas-wreath-gifts-3d.png';
import christmasCorners3d from './assets/images/christmas-corners-3d.png';
import christmasTree3d from './assets/images/christmas-tree-gifts-3d.png';
import { useState } from 'react';
import { Pause, Play, QrCode } from 'lucide-react';
import { CardStudio } from './components/CardStudio';
import { QrModal } from './components/QrModal';
import {
  CARD_THEMES,
  CardState,
  CardThemeId,
  DEFAULT_CARD_STATE,
} from './types/card';

function isValidThemeId(val: string | null): val is CardThemeId {
  return val !== null && val in CARD_THEMES;
}

function parseInitialCard(): CardState {
  if (typeof window === 'undefined') return DEFAULT_CARD_STATE;
  const params = new URLSearchParams(window.location.search);
  const themeParam = params.get('theme');
  const fromParam = params.get('from');
  const wishParam = params.get('wish');

  return {
    ...DEFAULT_CARD_STATE,
    themeId: isValidThemeId(themeParam) ? themeParam : 'arch',
    sender: fromParam || DEFAULT_CARD_STATE.sender,
    message: wishParam || DEFAULT_CARD_STATE.message,
  };
}

export default function App() {
  const [cardState, setCardState] = useState<CardState>(parseInitialCard);
  const [qrOpen, setQrOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(() => {
    try { return localStorage.getItem('winter-glow-motion') === 'paused'; }
    catch { return false; }
  });
  const toggleMotion = () => {
    setMotionPaused(previous => {
      const next = !previous;
      try { localStorage.setItem('winter-glow-motion', next ? 'paused' : 'playing'); } catch {}
      return next;
    });
  };

  return (
    <div className="site-shell min-h-screen flex flex-col text-[#1F1C18]" data-motion={motionPaused ? 'paused' : 'playing'}>
      <div className="season-strip">A PHOTO. A FEW WORDS. A CHRISTMAS TO REMEMBER.</div>
      <header className="site-header">
        <div className="christmas-lights lights-3d" aria-hidden="true">{[0, 1, 2].map(i => <img key={i} src={christmasLights3d} alt="" />)}</div>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <span className="site-wordmark font-display text-lg sm:text-2xl font-semibold tracking-wide whitespace-nowrap shrink-0">
            WINTER GLOW
          </span>

          <div className="header-actions">
          <button type="button" className="motion-toggle" onClick={toggleMotion} aria-pressed={motionPaused} aria-label={motionPaused ? 'Resume decorative animations' : 'Pause decorative animations'} title={motionPaused ? 'Resume animations' : 'Pause animations'}>{motionPaused ? <Play size={16} /> : <Pause size={16} />}</button>
          <button
            type="button"
            aria-label="Share site QR code"
            onClick={() => setQrOpen(true)}
            className="header-share min-h-[40px] px-4 py-2 rounded-xl border border-[#D8D0C5] bg-white text-[#1F1C18] text-xs sm:text-sm font-medium hover:bg-[#FAF8F5] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-[#1F3D2B]" />
            <span className="hidden sm:inline">Share QR</span>
          </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <section className="studio-hero">
          <div className="hero-copy">
            <img className="hero-holly holly-3d" src={christmasHolly3d} alt="" aria-hidden="true" />
            <p className="hero-eyebrow">THE CHRISTMAS CARD STUDIO</p>
            <h1 className="font-display">Good moments.<br /><em>Warm wishes.</em></h1>
            <p className="hero-description">Turn a favourite photo into a Christmas card.<br className="hidden sm:block" /> Make it yours, then send a little joy.</p>
            <div className="hero-steps"><span><b>01</b> Add a photo</span><span><b>02</b> Pick a card</span><span><b>03</b> Send your wishes</span></div>
          </div>
          <div className="hero-art hero-art-3d">
            <img className="christmas-tree-3d" src={christmasTree3d} alt="Christmas tree with red ornaments, a gold star and ribbon-wrapped gifts" fetchPriority="high" />
            <span className="hero-art-caption">A LITTLE CHRISTMAS, JUST FOR YOU.</span>
          </div>
        </section>

        <div className="christmas-section-label"><img src={christmasHolly3d} alt="" aria-hidden="true" />Make a little Christmas magic<img src={christmasHolly3d} alt="" aria-hidden="true" /></div>
        <CardStudio state={cardState} setState={setCardState} />
        <div className="christmas-closing"><img className="closing-wreath-3d" src={christmasWreathGifts3d} alt="" aria-hidden="true" loading="lazy" /><div className="christmas-keepsake" aria-hidden="true"><img src={christmasCorners3d} alt="" loading="lazy" /><span className="font-display">Merry<br /><em>Christmas</em></span></div><p className="font-display">A little joy, wrapped in a Christmas wish.</p><span>MAKE IT PERSONAL. SEND IT WITH LOVE.</span></div>
      </main>

      <footer className="site-footer"><span className="font-display">Winter Glow</span><p>A little note. A lasting memory.</p><img className="footer-holly-3d" src={christmasHolly3d} alt="" aria-hidden="true" loading="lazy" /></footer>

      <QrModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}

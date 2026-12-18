import christmasWreathGifts3d from './assets/images/christmas-wreath-gifts-3d.png';
import christmasCorners3d from './assets/images/christmas-corners-3d.png';
import christmasTree3d from './assets/images/christmas-tree-gifts-3d.png';
import { useState } from 'react';
import { QrCode } from 'lucide-react';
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

  return (
    <div className="site-shell min-h-screen flex flex-col text-[#1F1C18]">
      <div className="season-strip">A PHOTO. A FEW WORDS. A CHRISTMAS TO REMEMBER.</div>
      <header className="site-header">
        <div className="christmas-lights" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} />)}</div>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <span className="site-wordmark font-display text-2xl font-semibold tracking-wide whitespace-nowrap shrink-0">
            WINTER GLOW
          </span>

          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="header-share min-h-[40px] px-4 py-2 rounded-xl border border-[#D8D0C5] bg-white text-[#1F1C18] text-xs sm:text-sm font-medium hover:bg-[#FAF8F5] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-[#1F3D2B]" />
            <span>Share QR</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <section className="studio-hero">
          <div className="hero-copy">
            <svg className="hero-holly" viewBox="0 0 160 110" aria-hidden="true"><path d="M72 71C42 77 25 45 12 20C39 24 59 27 72 59C71 31 99 17 128 10C122 40 106 60 81 69" fill="#2d7444"/><path d="M22 28L76 71L119 20" fill="none" stroke="#8bb271" strokeWidth="2"/><g fill="#c82e42" stroke="#fff1ce" strokeWidth="1.5"><circle cx="70" cy="72" r="11"/><circle cx="87" cy="68" r="10"/><circle cx="84" cy="85" r="10"/></g></svg>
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

        <div className="christmas-section-label"><span />Make a little Christmas magic<span /></div>
        <CardStudio state={cardState} setState={setCardState} />
        <div className="christmas-closing"><img className="closing-wreath-3d" src={christmasWreathGifts3d} alt="" aria-hidden="true" loading="lazy" /><div className="christmas-keepsake" aria-hidden="true"><img src={christmasCorners3d} alt="" loading="lazy" /><span className="font-display">Merry<br /><em>Christmas</em></span></div><p className="font-display">A little joy, wrapped in a Christmas wish.</p><span>MAKE IT PERSONAL. SEND IT WITH LOVE.</span></div>
      </main>

      <footer className="site-footer"><span className="font-display">Winter Glow</span><p>A little note. A lasting memory.</p><span className="footer-palette" aria-hidden="true"><i /><i /><i /></span></footer>

      <QrModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}

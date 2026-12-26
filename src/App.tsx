import { useCallback, useEffect, useRef, useState } from 'react';
import { useTypewriter } from './hooks/useTypewriter';

const VIDEO_URL =
  '/assets/aistudio/Character_head_rotation_animation_e17c3124_1d0081e3.mp4';

const VIDEO_END_PADDING = 0.04;
const LERP_FACTOR = 0.22;
const CONTACT_EMAIL = 'hello@mainframe.co';
const INITIAL_MESSAGE =
  'Glad you stopped in. Good taste tends to find us. Now, what are we building?';

const NAV_LINKS = [
  { label: 'Labs', href: '#labs' },
  { label: 'Studio', href: '#studio' },
  { label: 'Openings', href: '#openings' },
  { label: 'Shop', href: '#shop' },
] as const;

const ACTION_PILLS = [
  {
    label: 'Pitch us an idea',
    response:
      'Send the rough version, the ambitious version, or both to hello@mainframe.co. We read everything.',
  },
  {
    label: 'Come work here',
    response:
      'We hire designers, engineers, and directors who care about the last five percent. Drop your work at hello@mainframe.co.',
  },
  {
    label: 'Send a brief hello',
    response:
      'Always glad to meet thoughtful people. Reach us anytime at hello@mainframe.co.',
  },
  {
    label: 'See how we operate',
    response:
      'Small senior teams, direct collaboration, and work built to hold up past the launch week.',
  },
] as const;

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const desiredTimeRef = useRef<number>(0);
  const smoothedTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | undefined>(undefined);

  const [menuOpen, setMenuOpen] = useState(false);
  const [pillsVisible, setPillsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [messageConfig, setMessageConfig] = useState({
    text: INITIAL_MESSAGE,
    startDelay: 600,
    speed: 38,
  });

  const { displayed, done } = useTypewriter(
    messageConfig.text,
    messageConfig.speed,
    messageConfig.startDelay,
  );

  // Trigger action pills fade-in 400ms after mount, independent of typewriter
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPillsVisible(true);
    }, 400);

    return () => window.clearTimeout(timer);
  }, []);

  // Clean up copied feedback timer on unmount
  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== undefined) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const getSafeDuration = useCallback((video: HTMLVideoElement) => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      return 0;
    }
    return Math.max(0, video.duration - VIDEO_END_PADDING);
  }, []);

  const stopScrubLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const runScrubFrame = useCallback(() => {
    rafIdRef.current = null;
    const video = videoRef.current;
    if (!video) return;

    const safeDuration = getSafeDuration(video);
    if (safeDuration <= 0) return;

    const desired = Math.max(0, Math.min(safeDuration, desiredTimeRef.current));
    const currentSmooth = smoothedTimeRef.current;
    const delta = desired - currentSmooth;

    if (Math.abs(delta) < 0.004) {
      smoothedTimeRef.current = desired;
    } else {
      smoothedTimeRef.current = currentSmooth + delta * LERP_FACTOR;
    }

    const nextTime = Math.max(0, Math.min(safeDuration, smoothedTimeRef.current));

    if (!isSeekingRef.current && Math.abs(video.currentTime - nextTime) > 0.015) {
      isSeekingRef.current = true;
      video.currentTime = nextTime;
    }

    const stillMoving =
      Math.abs(desired - smoothedTimeRef.current) >= 0.004 ||
      Math.abs(desired - video.currentTime) > 0.02;

    if (stillMoving) {
      rafIdRef.current = window.requestAnimationFrame(runScrubFrame);
    }
  }, [getSafeDuration]);

  const scheduleScrub = useCallback(() => {
    if (rafIdRef.current === null) {
      rafIdRef.current = window.requestAnimationFrame(runScrubFrame);
    }
  }, [runScrubFrame]);

  const handleSeeked = useCallback(() => {
    isSeekingRef.current = false;
    const video = videoRef.current;
    if (!video) return;

    if (Math.abs(desiredTimeRef.current - video.currentTime) > 0.02) {
      scheduleScrub();
    }
  }, [scheduleScrub]);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const safeDuration = getSafeDuration(video);
    // Start centered so the character looks straight ahead on initial load
    const initialTime = safeDuration * 0.5;
    desiredTimeRef.current = initialTime;
    smoothedTimeRef.current = initialTime;
    if (Math.abs(video.currentTime - initialTime) > 0.005) {
      isSeekingRef.current = true;
      video.currentTime = initialTime;
    }
  }, [getSafeDuration]);

  // Direct inverted cursor-to-video tracking:
  // Video plays RIGHT (t=0) -> CENTER (t=duration/2) -> LEFT (t=duration),
  // so invert normalized X so the character always looks toward the cursor.
  useEffect(() => {
    const updateTargetFromX = (clientX: number) => {
      const video = videoRef.current;
      if (!video) return;

      const safeDuration = getSafeDuration(video);
      if (safeDuration <= 0) return;

      const width = window.innerWidth || 1;
      const normalizedX = Math.max(0, Math.min(1, clientX / width));
      desiredTimeRef.current = (1 - normalizedX) * safeDuration;
      scheduleScrub();
    };

    const handlePointerMove = (event: PointerEvent) => {
      updateTargetFromX(event.clientX);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      stopScrubLoop();
    };
  }, [getSafeDuration, scheduleScrub, stopScrubLoop]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.setAttribute('readonly', '');
      textarea.className = 'fixed -left-[9999px] opacity-0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }

    setCopied(true);
    if (copiedTimerRef.current !== undefined) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  }, []);

  const handleResetGreeting = useCallback(() => {
    setMessageConfig({
      text: INITIAL_MESSAGE,
      startDelay: 0,
      speed: 28,
    });
    setMenuOpen(false);
  }, []);

  const handlePillClick = useCallback((response: string) => {
    setMessageConfig({
      text: response,
      startDelay: 0,
      speed: 24,
    });
  }, []);

  const handleNavClick = useCallback((label: string) => {
    const messages: Record<string, string> = {
      Labs: 'Experimental tools, prototypes, and internal research built when curiosity outruns the brief.',
      Studio:
        'Brand systems, digital products, and interactive films crafted by a tight team of makers.',
      Openings:
        'Looking for design engineers, art directors, and creative technologists. Write to hello@mainframe.co.',
      Shop: 'Limited-run prints, objects, and typographic experiments. Next release drops soon.',
    };
    const nextText = messages[label] ?? INITIAL_MESSAGE;
    setMessageConfig({
      text: nextText,
      startDelay: 0,
      speed: 24,
    });
    setMenuOpen(false);
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Full-screen mouse-scrubbed background video */}
      <video
        ref={videoRef}
        src={VIDEO_URL}
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        onSeeked={handleSeeked}
        aria-hidden="true"
        className="fixed inset-0 z-0 h-full w-full object-cover object-center pointer-events-none"
      />

      {/* Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-10 w-full px-5 sm:px-8 py-4 sm:py-5 flex justify-between items-center">
        {/* Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleResetGreeting();
          }}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612] rounded-sm"
        >
          <span className="font-heading text-[21px] sm:text-[26px] tracking-tight text-[#1C1612] leading-none">
            Mainframe{'\u00AE'}
          </span>
          <span
            aria-hidden="true"
            className="text-[25px] sm:text-[30px] text-[#CD322F] select-none tracking-[-0.02em] leading-none"
          >
            ✳︎
          </span>
        </a>

        {/* Desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center text-[23px] text-[#1C1612] whitespace-nowrap"
        >
          {NAV_LINKS.map((link, idx) => (
            <span key={link.label} className="inline-flex items-center">
              <a
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.label);
                }}
                className="hover:opacity-60 transition-opacity whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612] rounded-sm"
              >
                {link.label}
              </a>
              {idx < NAV_LINKS.length - 1 && (
                <span aria-hidden="true" className="select-none">
                  ,{'\u00A0'}
                </span>
              )}
            </span>
          ))}
        </nav>

        {/* Desktop CTA */}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="hidden md:inline-block text-[23px] text-[#1C1612] underline underline-offset-2 hover:opacity-60 transition-opacity whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612] rounded-sm"
        >
          Get in touch
        </a>

        {/* Mobile hamburger button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="md:hidden flex flex-col justify-center items-center gap-[5px] p-2 -mr-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612] rounded-sm"
        >
          <span
            className={`w-6 h-[2px] bg-[#1C1612] transition-all duration-300 origin-center ${
              menuOpen ? 'rotate-45 translate-y-[7px]' : ''
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-[#1C1612] transition-all duration-300 ${
              menuOpen ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-[#1C1612] transition-all duration-300 origin-center ${
              menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
            }`}
          />
        </button>
      </header>

      {/* Mobile navigation overlay */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[9] bg-[#FBE153]/95 backdrop-blur-sm flex flex-col justify-center items-start px-8 gap-8 md:hidden transition-opacity duration-300 ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            tabIndex={menuOpen ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(link.label);
            }}
            className="text-[32px] font-medium text-[#1C1612] hover:opacity-60 transition-opacity leading-tight"
          >
            {link.label}
          </a>
        ))}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => setMenuOpen(false)}
          className="text-[32px] font-medium text-[#1C1612] underline underline-offset-4 hover:opacity-60 transition-opacity leading-tight"
        >
          Get in touch
        </a>
      </div>

      {/* Hero section */}
      <main className="relative z-[1] h-screen flex flex-col justify-end pb-12 md:justify-center md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden">
        <div className="max-w-xl relative z-10">
          {/* 1. Blurred intro label */}
          <p
            aria-hidden="true"
            className="pointer-events-none select-none mb-5 sm:mb-6 text-[clamp(18px,4vw,26px)] leading-[1.3] font-normal text-[#1C1612]/80 blur-[4px]"
          >
            Hey there, meet A.R.I.A,
            <br />
            Mainframe&apos;s Adaptive Response Interface Agent
          </p>

          {/* 2. Typewriter text */}
          <p
            aria-live="polite"
            className="text-[#1C1612] mb-5 sm:mb-6 text-[clamp(18px,4vw,26px)] leading-[1.35] font-normal min-h-[54px]"
          >
            {displayed}
            {!done && (
              <span
                aria-hidden="true"
                className="inline-block w-[2px] h-[1.1em] bg-[#1C1612] align-middle ml-[2px] cursor-blink"
              />
            )}
          </p>

          {/* 3. Action pill buttons */}
          <div
            className={`flex flex-wrap gap-y-1 transition-[opacity,transform] duration-[400ms] ease-[ease] ${
              pillsVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2'
            }`}
          >
            {ACTION_PILLS.map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={() => handlePillClick(pill.response)}
                className="inline-flex items-center justify-center bg-[#FFFDF5] text-[#1C1612] border border-[#1C1612]/15 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-[#1C1612] hover:text-[#FBE153] hover:border-[#1C1612] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612]"
              >
                {pill.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={
                copied
                  ? 'Email address copied to clipboard'
                  : `Copy ${CONTACT_EMAIL} to clipboard`
              }
              className="inline-flex items-center justify-center gap-2 sm:gap-3 text-[#1C1612] bg-transparent border border-[#1C1612]/80 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-[#1C1612] hover:text-[#FBE153] hover:border-[#1C1612] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612]"
            >
              <span>
                Reach us:{' '}
                <span className="underline underline-offset-1">
                  {CONTACT_EMAIL}
                </span>
              </span>
              {copied ? (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    d="M2 6.2L4.7 9L10 3"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect
                    x="4"
                    y="1"
                    width="7"
                    height="7"
                    rx="1"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="1"
                    y="4"
                    width="7"
                    height="7"
                    rx="1"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

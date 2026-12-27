import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Footer } from './components/Footer/Footer';
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { FloatingNav, type NavSectionId } from './components/Navigation/FloatingNav';
import { Header } from './components/Navigation/Header';
import { RegistrationSection } from './components/Registration/RegistrationSection';
import { AboutSection } from './components/Sections/AboutSection';
import { AmenitiesSection } from './components/Sections/AmenitiesSection';
import { GallerySection } from './components/Sections/GallerySection';
import { HighlightsSection } from './components/Sections/HighlightsSection';
import { PhilosophySection } from './components/Sections/PhilosophySection';
import { ProjectsSection } from './components/Sections/ProjectsSection';
import { TourCanvas } from './components/TourCanvas/TourCanvas';
import { TowerOpening } from './components/TowerOpening/TowerOpening';
import { useFramePreloader } from './hooks/useFramePreloader';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { computeCoverTransform, imageToViewport } from './lib/coordinates';
import { loadFloorsData, type ParsedFloorsData } from './lib/floors';

/**
 * Strict one-way state machine for the floor-to-tour transition:
 * tower -> floorSelected -> zoomingToFloor -> tourReady -> tourActive
 *
 * Once the home tour starts, scrolling up reverses frames back to the
 * first interior frame and never transitions back to the exterior tower.
 */
export type TourState =
  | 'tower'
  | 'floorSelected'
  | 'zoomingToFloor'
  | 'tourReady'
  | 'tourActive';

export function App() {
  const preloader = useFramePreloader();
  const reducedMotion = usePrefersReducedMotion();
  const [floorsData, setFloorsData] = useState<ParsedFloorsData | null>(null);
  const [floorsError, setFloorsError] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number>(8);
  const [tourState, setTourState] = useState<TourState>('tower');

  // Synchronous ref guard prevents duplicate clicks / duplicate GSAP timelines
  const tourStateRef = useRef<TourState>('tower');
  const cameraRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const isZoomingRef = useRef(false);

  const transitionTo = useCallback((next: TourState) => {
    tourStateRef.current = next;
    setTourState(next);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadFloorsData(controller.signal)
      .then((floorData) => {
        setFloorsData(floorData);
        const midIndex = Math.floor(floorData.floors.length / 2);
        const defaultFloor = floorData.floors[midIndex]?.level ?? floorData.firstLevel;
        setSelectedLevel(defaultFloor);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setFloorsError(err instanceof Error ? err.message : 'Unable to load architectural data.');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      activeTweenRef.current?.kill();
      activeTweenRef.current = null;
    };
  }, []);

  const levels = useMemo(
    () => floorsData?.floors.map((f) => f.level) ?? [],
    [floorsData]
  );

  const scrollToTourStart = useCallback(() => {
    const tourEl = document.getElementById('tour');
    if (tourEl) {
      window.scrollTo({ top: tourEl.offsetTop, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleNavigate = useCallback(
    (id: NavSectionId) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reducedMotion]
  );

  const handleEnterFloor = useCallback(
    (level: number) => {
      // Prevent duplicate simultaneous zoom animations
      if (!floorsData || isZoomingRef.current) return;

      setSelectedLevel(level);

      const floor = floorsData.floors.find((f) => f.level === level);
      const cameraEl = cameraRef.current;
      const flashEl = flashRef.current;

      if (reducedMotion || !floor || !cameraEl || !flashEl) {
        setTourState('tourActive');
        scrollToTourStart();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw <= 768;
      const transform = computeCoverTransform(
        floorsData.imageWidth,
        floorsData.imageHeight,
        vw,
        vh,
        isMobile ? 0.37 : 0.42,
        isMobile ? 0.38 : 0.5
      );
      const [cx, cy] = imageToViewport(floor.center, transform);

      const zoomScale = isMobile ? 2.15 : 2.5;
      const targetX = vw / 2 - cx * zoomScale;
      const targetY = vh / 2 - cy * zoomScale;

      isZoomingRef.current = true;
      transitionTo('zoomingToFloor');
      activeTweenRef.current?.kill();

      const tl = gsap.timeline({
        onComplete: () => {
          activeTweenRef.current = null;
          isZoomingRef.current = false;
          // Scroll naturally to the top of #tour (first interior frame)
          transitionTo('tourActive');
          scrollToTourStart();
          // Reset tower camera quietly offscreen so scrolling back up reveals normal tower
          gsap.set(cameraEl, { x: 0, y: 0, scale: 1 });
          gsap.to(flashEl, { opacity: 0, duration: 0.38, ease: 'power2.out' });
        },
      });

      tl.to(cameraEl, {
        x: targetX,
        y: targetY,
        scale: zoomScale,
        duration: 1.5,
        ease: 'power3.inOut',
      }).to(
        flashEl,
        {
          opacity: 0.42,
          duration: 0.35,
          ease: 'power2.in',
        },
        '-=0.35'
      );

      activeTweenRef.current = tl;
    },
    [floorsData, reducedMotion, scrollToTourStart, transitionTo]
  );

  const isReady = preloader.ready && floorsData !== null;
  const combinedError = preloader.error ?? floorsError;

  return (
    <>
      <LoadingScreen
        progress={preloader.progress}
        ready={isReady}
        error={combinedError}
        onRetry={preloader.retry}
      />

      {import.meta.env.DEV && tourState === 'tower' && floorsData?.isSample && (
        <div className="calibration-banner" role="note">
          <span>Sample floor geometry — calibrate via </span>
          <a href="/mark-floors.html">/mark-floors.html</a>
        </div>
      )}

      <div ref={flashRef} className="golden-flash" aria-hidden="true" />

      {floorsData && (
        <main>
          <div className="tower-wrapper">
            <Header onRegisterClick={() => handleNavigate('register')} />
            <TowerOpening
              floorsData={floorsData}
              selectedLevel={selectedLevel}
              isActive={tourState !== 'zoomingToFloor'}
              isTransitioning={tourState === 'zoomingToFloor'}
              cameraRef={cameraRef}
              onSelectLevel={setSelectedLevel}
              onEnterFloor={handleEnterFloor}
            />
          </div>

          {preloader.manifest && (
            <TourCanvas
              manifest={preloader.manifest}
              selectedLevel={selectedLevel}
              reducedMotion={reducedMotion}
            />
          )}

          <AboutSection />

          <ProjectsSection
            onExploreRooms={() => handleNavigate('gallery' as NavSectionId)}
            onExploreTower={() => handleNavigate('tower')}
          />

          <AmenitiesSection />

          <GallerySection />

          <HighlightsSection />

          <PhilosophySection />

          <RegistrationSection levels={levels} prefilledLevel={selectedLevel} />
        </main>
      )}

      <Footer />

      {isReady && <FloatingNav onNavigate={handleNavigate} />}
    </>
  );
}

import { Component, onMount, onCleanup, createSignal } from 'solid-js';
import gsap from 'gsap';
import { useI18n } from '../../i18n/I18nContext';

const Hero: Component = () => {
  const { t } = useI18n();
  let heroRef!: HTMLElement;
  let titleRef!: HTMLHeadingElement;
  let descRef!: HTMLDivElement;
  let actionsRef!: HTMLDivElement;
  let diagramRef!: HTMLDivElement;
  let ctx: gsap.Context | undefined;

  const [isMobile, setIsMobile] = createSignal(false);

  onMount(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from(titleRef.querySelectorAll('.hero__title-line'), {
        y: 80,
        opacity: 0,
        duration: 1.1,
        stagger: 0.14,
        ease: 'power4.out',
      })
        .from(descRef, {
          y: 30,
          opacity: 0,
          duration: 0.8,
        }, '-=0.7')
        .from(actionsRef.querySelectorAll('.btn'), {
          y: 24,
          opacity: 0,
          scale: 0.96,
          duration: 0.6,
          stagger: 0.1,
          ease: 'back.out(1.4)',
        }, '-=0.5')
        .from(diagramRef, {
          x: 100,
          opacity: 0,
          duration: 1.2,
          ease: 'power3.out',
        }, '-=1.1');

      // Subtle floating animation on the entire diagram
      gsap.to(diagramRef, {
        y: -8,
        duration: 3,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 1.5,
      });
    }, heroRef);

    return () => {
      window.removeEventListener('resize', checkMobile);
      ctx?.revert();
    };
  });

  onCleanup(() => ctx?.revert());

  return (
    <section class="hero" ref={heroRef}>
      <div class="hero__content">
        <div class="hero__intro">
          <h1 class="hero__title" ref={titleRef}>
            <span class="hero__title-line">
              {isMobile() ? t().hero.titleLine1Mobile : t().hero.titleLine1}
            </span>
            <span class="hero__title-line">
              {isMobile() ? t().hero.titleLine2Mobile : t().hero.titleLine2}
            </span>
          </h1>
          <div class="hero__description" ref={descRef}>
            <p>
              <strong>Hemo</strong> {t().hero.description1}
            </p>
            <p>
              {t().hero.description2} <strong>Blood</strong>{t().hero.description3}
            </p>
            <p>{t().hero.description4}</p>
          </div>
        </div>
        <div class="hero__actions" ref={actionsRef}>
          <a href="/docs" class="btn btn--primary">
            <span>{t().hero.readDocs}</span>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
          <a
            href="https://github.com/yannouuuu/Hemo"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn--secondary"
          >
            <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-1.02s2.04.75 3 1.02c2.295-1.545 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>{t().hero.viewGithub}</span>
          </a>
        </div>
      </div>

      <div class="hero__diagram" ref={diagramRef}>
        <img
          src="/assets/diagrams/hemo-plan-modules.svg"
          alt="Hemo module architecture diagram: JSON, hemo-core, hemo-scodoc, hemo-moodle"
          class="hero__diagram-svg"
          width={678}
          height={540}
        />
      </div>
    </section>
  );
};

export default Hero;

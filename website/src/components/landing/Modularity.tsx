import { Component, onMount, onCleanup } from 'solid-js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../i18n/I18nContext';

gsap.registerPlugin(ScrollTrigger);

const Modularity: Component = () => {
  const { t } = useI18n();
  let sectionRef!: HTMLElement;
  let ctx: gsap.Context | undefined;

  onMount(() => {
    ctx = gsap.context(() => {
      gsap.from(sectionRef.querySelectorAll('.modularity__reveal'), {
        scrollTrigger: {
          trigger: sectionRef,
          start: 'top 75%',
          toggleActions: 'play none none none',
        },
        y: 50,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from(sectionRef.querySelectorAll('.modularity__step'), {
        scrollTrigger: {
          trigger: sectionRef.querySelector('.modularity__steps'),
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        x: 40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, sectionRef);
  });

  onCleanup(() => ctx?.revert());

  return (
    <section class="modularity" ref={sectionRef}>
      <div class="modularity__grid">
        <div class="modularity__content">
          <div class="modularity__reveal">
            <h2 class="section-title">
              <p>{t().modularity.title1}</p>
              <p>{t().modularity.title2}</p>
            </h2>
            <p class="section-desc">{t().modularity.description}</p>
          </div>

          <div class="modularity__packages modularity__reveal">
            <div class="modularity__package-row">
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={1.5}>
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
              </svg>
              <span class="mono">packages/</span>
            </div>
            <div class="modularity__package-row modularity__package-row--nested">
              <svg width={22} height={29} viewBox="0 0 22 29" fill="none" stroke="currentColor" stroke-width={1.5}>
                <path d="M6 0v22a4 4 0 0 0 4 4h8" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={1.5}>
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
              </svg>
              <span class="mono">hemo-edt</span>
              <span class="modularity__package-desc">{t().modularity.packages.timetables}</span>
            </div>
            <div class="modularity__package-row modularity__package-row--nested">
              <svg width={22} height={29} viewBox="0 0 22 29" fill="none" stroke="currentColor" stroke-width={1.5}>
                <path d="M6 0v22a4 4 0 0 0 4 4h8" />
              </svg>
              <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={1.5}>
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
              </svg>
              <span class="mono">hemo-izly</span>
              <span class="modularity__package-desc">{t().modularity.packages.payments}</span>
            </div>
          </div>

          <a href="/docs#add-a-service" class="text-link modularity__reveal">
            <span>{t().modularity.readGuide}</span>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>

        <div class="modularity__steps">
          {t().modularity.steps.map((step) => (
            <div class="modularity__step">
              <span class="modularity__step-num mono">{step.num}</span>
              <div class="modularity__step-body">
                <h3 class="modularity__step-title">{step.title}</h3>
                <p class="modularity__step-desc">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Modularity;

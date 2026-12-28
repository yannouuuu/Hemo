import { Component, onMount, onCleanup } from 'solid-js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../i18n/I18nContext';

gsap.registerPlugin(ScrollTrigger);

const Modules: Component = () => {
  const { t } = useI18n();
  let sectionRef!: HTMLElement;
  let ctx: gsap.Context | undefined;

  const modules = () => [
    {
      id: 'hemo-core',
      name: t().modules.core.name,
      description: t().modules.core.description,
      icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
      href: '/docs#hemo-core',
    },
    {
      id: 'hemo-scodoc',
      name: t().modules.scodoc.name,
      description: t().modules.scodoc.description,
      icon: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z',
      href: '/docs#hemo-scodoc',
    },
    {
      id: 'hemo-moodle',
      name: t().modules.moodle.name,
      description: t().modules.moodle.description,
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
      href: '/docs#hemo-moodle',
    },
  ];

  onMount(() => {
    ctx = gsap.context(() => {
      gsap.from(sectionRef.querySelectorAll('.modules__card'), {
        scrollTrigger: {
          trigger: sectionRef,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
      });
    }, sectionRef);
  });

  onCleanup(() => ctx?.revert());

  return (
    <section id="modules" class="modules" ref={sectionRef}>
      <div class="modules__grid">
        {modules().map((mod, i) => (
          <a
            href={mod.href}
            class={`modules__card ${i > 0 ? 'modules__card--bordered' : ''}`}
          >
            <div class="modules__card-header">
              <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={1.5} stroke-linecap="round" stroke-linejoin="round">
                <path d={mod.icon} />
              </svg>
              <svg class="modules__card-arrow" width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </div>
            <div class="modules__card-body">
              <h3 class="modules__card-title mono">{mod.name}</h3>
              <p class="modules__card-desc">{mod.description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default Modules;

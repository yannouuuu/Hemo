import { Component, onMount } from 'solid-js';
import gsap from 'gsap';

const Hero: Component = () => {
  let heroRef!: HTMLDivElement;
  let titleRef!: HTMLDivElement;
  let descRef!: HTMLDivElement;
  let actionsRef!: HTMLDivElement;
  let diagramRef!: HTMLDivElement;

  onMount(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from(titleRef.querySelectorAll('p'), {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
      })
        .from(descRef, {
          y: 30,
          opacity: 0,
          duration: 0.8,
        }, '-=0.6')
        .from(actionsRef.children, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
        }, '-=0.4')
        .from(diagramRef, {
          x: 80,
          opacity: 0,
          duration: 1.2,
        }, '-=1');

      // Floating animation for diagram layers
      gsap.to(diagramRef.querySelectorAll('[data-float]'), {
        y: -8,
        duration: 2.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        stagger: 0.3,
      });
    }, heroRef);

    return () => ctx.revert();
  });

  return (
    <section class="hero" ref={heroRef}>
      <div class="hero__content">
        <div class="hero__intro">
          <h1 class="hero__title" ref={titleRef}>
            <p>University APIs.</p>
            <p>One CLI.</p>
          </h1>
          <div class="hero__description" ref={descRef}>
            <p>
              <strong>Hemo</strong> is a modular toolkit for French universities.
            </p>
            <p>
              Built in <strong>Blood</strong>, it turns ScoDoc grades and Moodle
            </p>
            <p>courses into normalized JSON.</p>
          </div>
        </div>
        <div class="hero__actions" ref={actionsRef}>
          <a href="/docs" class="btn btn--primary">
            <span>Read the docs</span>
            <img src="/assets/icons/arrow-right.svg" alt="" width={18} height={18} />
          </a>
          <a
            href="https://github.com/yannouuuu/Hemo"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn--secondary"
          >
            <img src="/assets/icons/github-mark-small.svg" alt="" width={18} height={18} />
            <span>View on GitHub</span>
          </a>
        </div>
      </div>

      <div class="hero__diagram" ref={diagramRef}>
        <div class="hero__diagram-inner">
          <img src="/assets/diagrams/axes-de-montage.svg" alt="" class="hero__diagram-axes" />
          <div data-float class="hero__diagram-layer hero__diagram-layer--json">
            <img src="/assets/diagrams/json-format.svg" alt="JSON format" />
            <span class="hero__diagram-label hero__diagram-label--json">JSON</span>
          </div>
          <div data-float class="hero__diagram-layer hero__diagram-layer--core">
            <img src="/assets/diagrams/hemo-core-effets.svg" alt="hemo-core" />
            <span class="hero__diagram-label hero__diagram-label--core">hemo-core</span>
          </div>
          <div data-float class="hero__diagram-layer hero__diagram-layer--scodoc">
            <img src="/assets/diagrams/hemo-scodoc-matrice.svg" alt="hemo-scodoc" />
            <span class="hero__diagram-label hero__diagram-label--scodoc">hemo-scodoc</span>
          </div>
          <div data-float class="hero__diagram-layer hero__diagram-layer--moodle">
            <img src="/assets/diagrams/hemo-moodle-trame.svg" alt="hemo-moodle" />
            <span class="hero__diagram-label hero__diagram-label--moodle">hemo-moodle</span>
          </div>
          <img src="/assets/diagrams/renvois-modules.svg" alt="" class="hero__diagram-arrows" />
        </div>
      </div>
    </section>
  );
};

export default Hero;

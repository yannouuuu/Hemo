import { Component, onMount } from 'solid-js';
import gsap from 'gsap';

const steps = [
  {
    num: '01',
    title: 'Create the package',
    desc: 'Register the service and depend on hemo-core.',
  },
  {
    num: '02',
    title: 'Define the types',
    desc: 'Model the data your app needs, not the upstream fields.',
  },
  {
    num: '03',
    title: 'Parse the response',
    desc: 'Convert raw payloads into normalized Blood types.',
  },
  {
    num: '04',
    title: 'Connect the client',
    desc: 'Reuse the shared HTTP, auth, cache, and retry effects.',
  },
  {
    num: '05',
    title: 'Wire up the CLI and test',
    desc: 'Add the command and verify it with offline fixtures.',
  },
];

const Modularity: Component = () => {
  let sectionRef!: HTMLElement;

  onMount(() => {
    const ctx = gsap.context(() => {
      gsap.from(sectionRef.querySelectorAll('.modularity__reveal'), {
        scrollTrigger: {
          trigger: sectionRef,
          start: 'top 70%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from(sectionRef.querySelectorAll('.modularity__step'), {
        scrollTrigger: {
          trigger: sectionRef.querySelector('.modularity__steps'),
          start: 'top 75%',
        },
        x: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, sectionRef);
    return () => ctx.revert();
  });

  return (
    <section class="modularity" ref={sectionRef}>
      <div class="modularity__grid">
        <div class="modularity__content">
          <div class="modularity__reveal">
            <h2 class="section-title">
              <p>Plug-and-play</p>
              <p>modularity.</p>
            </h2>
            <p class="section-desc">
              Add a service in five steps. Keep hemo-core and the existing clients unchanged.
            </p>
          </div>

          <div class="modularity__packages modularity__reveal">
            <div class="modularity__package-row">
              <img src="/assets/icons/folder.svg" alt="" width={18} height={18} />
              <span class="mono">packages/</span>
            </div>
            <div class="modularity__package-row modularity__package-row--nested">
              <img src="/assets/icons/tree-branch.svg" alt="" width={22} height={29} />
              <img src="/assets/icons/folder-small.svg" alt="" width={17} height={17} />
              <span class="mono">hemo-edt</span>
              <span class="modularity__package-desc">Timetables</span>
            </div>
            <div class="modularity__package-row modularity__package-row--nested">
              <img src="/assets/icons/tree-branch-small.svg" alt="" width={22} height={29} />
              <img src="/assets/icons/folder-small.svg" alt="" width={17} height={17} />
              <span class="mono">hemo-izly</span>
              <span class="modularity__package-desc">Campus payments</span>
            </div>
          </div>

          <a href="/docs#add-a-service" class="text-link modularity__reveal">
            <span>Read the service guide</span>
            <img src="/assets/icons/arrow-right-small.svg" alt="" width={18} height={18} />
          </a>
        </div>

        <div class="modularity__steps">
          {steps.map((step) => (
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

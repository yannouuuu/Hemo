import { Component } from 'solid-js';

interface Module {
  id: string;
  name: string;
  description: string;
  icon: string;
  href: string;
}

const modules: Module[] = [
  {
    id: 'hemo-core',
    name: 'hemo-core',
    description: 'Shared effects for every service: Http, Auth, Cache, Retry, and I18n.',
    icon: '/assets/icons/layers.svg',
    href: '/docs#hemo-core',
  },
  {
    id: 'hemo-scodoc',
    name: 'hemo-scodoc',
    description: 'Normalized teaching units (UE), grades, ranks, and absences from Scodoc_Notes.',
    icon: '/assets/icons/package.svg',
    href: '/docs#hemo-scodoc',
  },
  {
    id: 'hemo-moodle',
    name: 'hemo-moodle',
    description: 'A clean wrapper for courses, assignments, and files from legacy Moodle REST endpoints.',
    icon: '/assets/icons/database.svg',
    href: '/docs#hemo-moodle',
  },
];

const Modules: Component = () => {
  return (
    <section id="modules" class="modules">
      <div class="modules__grid">
        {modules.map((mod, i) => (
          <a
            href={mod.href}
            class={`modules__card ${i > 0 ? 'modules__card--bordered' : ''}`}
          >
            <div class="modules__card-header">
              <img src={mod.icon} alt="" width={34} height={34} />
              <img src="/assets/icons/open-guide.svg" alt="" width={19} height={19} class="modules__card-arrow" />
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

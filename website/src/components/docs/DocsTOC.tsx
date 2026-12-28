import { Component, For } from 'solid-js';
import { useI18n } from '../../i18n/I18nContext';

interface TocItem {
  id: string;
  label: string;
}

interface DocsTOCProps {
  items: TocItem[];
  activeId?: string;
}

const DocsTOC: Component<DocsTOCProps> = (props) => {
  const { t } = useI18n();

  return (
    <aside class="docs-toc">
      <div class="docs-toc__header">
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
        <span>{t().docs.onThisPage}</span>
      </div>
      <nav class="docs-toc__nav">
        <For each={props.items}>
          {(item, i) => (
            <a
              href={`#${item.id}`}
              class={`docs-toc__item ${props.activeId === item.id || (!props.activeId && i() === 0) ? 'docs-toc__item--active' : ''}`}
            >
              {item.label}
            </a>
          )}
        </For>
      </nav>
      <a
        href="https://github.com/yannouuuu/Hemo/edit/main/docs"
        target="_blank"
        rel="noopener noreferrer"
        class="docs-toc__edit"
      >
        <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        <span>{t().docs.editOnGithub}</span>
      </a>
    </aside>
  );
};

export default DocsTOC;

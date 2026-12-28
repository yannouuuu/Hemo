import { Component, For } from 'solid-js';

interface TocItem {
  id: string;
  label: string;
}

interface DocsTOCProps {
  items: TocItem[];
  activeId?: string;
}

const DocsTOC: Component<DocsTOCProps> = (props) => {
  return (
    <aside class="docs-toc">
      <div class="docs-toc__header">
        <img src="/assets/icons/list.svg" alt="" width={16} height={16} />
        <span>On this page</span>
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
        <img src="/assets/icons/edit.svg" alt="" width={15} height={15} />
        <span>Edit on GitHub</span>
      </a>
    </aside>
  );
};

export default DocsTOC;

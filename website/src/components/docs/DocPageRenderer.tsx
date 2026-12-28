import { Component, For, Show } from 'solid-js';
import type { DocPage as DocPageType, BlockType } from '../../docs';
import CodeBlock from '../CodeBlock';

interface DocPageRendererProps {
  page: DocPageType;
}

const DocPageRenderer: Component<DocPageRendererProps> = (props) => {
  return (
    <article class="docs-article">
      <header class="docs-article__header">
        <div class="docs-article__title-block">
          <h1 class="docs-article__title">{props.page.title}</h1>
          <p class="docs-article__summary">{props.page.description}</p>
        </div>
      </header>

      <div class="docs-article__content">
        <For each={props.page.blocks}>
          {(block) => <Block block={block} />}
        </For>
      </div>
    </article>
  );
};

const Block: Component<{ block: BlockType }> = (props) => {
  const block = () => props.block;

  return (
    <>
      <Show when={block().type === 'paragraph'}>
        <p class="docs-paragraph">{(block() as any).text}</p>
      </Show>

      <Show when={block().type === 'heading'}>
        {(block() as any).level === 2 ? (
          <h2 id={(block() as any).id} class="docs-heading docs-heading--2">
            {(block() as any).text}
          </h2>
        ) : (
          <h3 id={(block() as any).id} class="docs-heading docs-heading--3">
            {(block() as any).text}
          </h3>
        )}
      </Show>

      <Show when={block().type === 'code'}>
        <div class="docs-code-block">
          <Show when={(block() as any).title}>
            <div class="docs-code-block__title">{(block() as any).title}</div>
          </Show>
          <CodeBlock
            code={(block() as any).code}
            lang={(block() as any).lang}
            showLines={(block() as any).lang !== 'json' && (block() as any).lang !== 'text'}
          />
        </div>
      </Show>

      <Show when={block().type === 'table'}>
        <div class="docs-table-wrapper">
          <table class="docs-table">
            <thead>
              <tr>
                <For each={(block() as any).headers}>
                  {(header) => <th>{header}</th>}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={(block() as any).rows}>
                {(row) => (
                  <tr>
                    <For each={row}>{(cell) => <td>{cell}</td>}</For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>

      <Show when={block().type === 'callout'}>
        <div class={`docs-callout docs-callout--${(block() as any).variant}`}>
          <div class="docs-callout__icon">
            <Show when={(block() as any).variant === 'info'}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <circle cx={12} cy={12} r={10} />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </Show>
            <Show when={(block() as any).variant === 'warning'}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <path d="M12 9v4M12 17h.01" />
              </svg>
            </Show>
            <Show when={(block() as any).variant === 'tip'}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
              </svg>
            </Show>
          </div>
          <div class="docs-callout__body">
            <strong class="docs-callout__title">{(block() as any).title}</strong>
            <p class="docs-callout__text">{(block() as any).text}</p>
          </div>
        </div>
      </Show>

      <Show when={block().type === 'list'}>
        <Show
          when={(block() as any).ordered}
          fallback={
            <ul class="docs-list">
              <For each={(block() as any).items}>{(item) => <li>{item}</li>}</For>
            </ul>
          }
        >
          <ol class="docs-list docs-list--ordered">
            <For each={(block() as any).items}>{(item) => <li>{item}</li>}</For>
          </ol>
        </Show>
      </Show>

      <Show when={block().type === 'cards'}>
        <div class="docs-cards">
          <For each={(block() as any).items}>
            {(card) => (
              <div class="docs-card">
                <h3 class="docs-card__title">{card.title}</h3>
                <p class="docs-card__desc">{card.description}</p>
              </div>
            )}
          </For>
        </div>
      </Show>
    </>
  );
};

export default DocPageRenderer;

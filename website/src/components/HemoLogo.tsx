import { Component, onMount, onCleanup } from 'solid-js';

interface HemoLogoProps {
  size?: 'sm' | 'md' | 'lg';
  class?: string;
}

// H mark SVG path from Figma (Logo/text Noir Blanc & Blanc noir)
const H_MARK_PATH = 'M24.0918 15.4727C24.0919 17.301 25.574 18.7831 27.4023 18.7832H44.4639C46.2923 18.7832 47.7753 17.3011 47.7754 15.4727V0H60.0254V49H47.7754V33.5273C47.7753 31.6989 46.2923 30.2168 44.4639 30.2168H27.4023C25.574 30.2169 24.0919 31.699 24.0918 33.5273V49H11.8418V33.5273C11.8417 31.699 10.3596 30.2169 8.53125 30.2168H0V18.7832H8.93945C10.7679 18.7831 12.2499 17.3011 12.25 15.4727V0H24.0918V15.4727Z';

const HemoLogo: Component<HemoLogoProps> = (props) => {
  const size = () => props.size ?? 'md';

  const dimensions = () => {
    switch (size()) {
      case 'sm': return { markW: 22, markH: 18, fontSize: 22, gap: 8 };
      case 'lg': return { markW: 60, markH: 49, fontSize: 60, gap: 16 };
      default: return { markW: 28, markH: 23, fontSize: 28, gap: 10 };
    }
  };

  const d = dimensions();

  return (
    <a
      href="/"
      class={`hemo-logo hemo-logo--${size()} ${props.class ?? ''}`}
      style={{
        display: 'inline-flex',
        'align-items': 'center',
        gap: `${d.gap}px`,
        'text-decoration': 'none',
        color: 'var(--color-fg)',
      }}
      aria-label="Hemo home"
    >
      <svg
        width={d.markW}
        height={d.markH}
        viewBox="0 0 60.0254 49"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', 'flex-shrink': 0 }}
      >
        <path d={H_MARK_PATH} fill="currentColor" />
      </svg>
      <span
        class="hemo-logo__text"
        style={{
          'font-family': 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
          'font-weight': 800,
          'font-size': `${d.fontSize}px`,
          'letter-spacing': '-0.05em',
          'line-height': 1,
          'user-select': 'none',
          color: 'currentColor',
        }}
      >
        hemo
      </span>
    </a>
  );
};

export default HemoLogo;

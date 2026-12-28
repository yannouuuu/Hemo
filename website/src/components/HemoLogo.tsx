import { Component } from 'solid-js';

interface HemoLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'gradient';
}

const HemoLogo: Component<HemoLogoProps> = (props) => {
  const size = () => props.size ?? 'md';
  const variant = () => props.variant ?? 'default';

  const dimensions = () => {
    switch (size()) {
      case 'sm': return { mark: 22, text: 22, gap: 26 };
      case 'lg': return { mark: 138, text: 138, gap: 0 };
      default: return { mark: 28, text: 28, gap: 32 };
    }
  };

  const d = dimensions();

  if (variant() === 'gradient') {
    return (
      <div class="hemo-logo hemo-logo--gradient" style={{
        position: 'relative',
        display: 'inline-flex',
        'align-items': 'center',
      }}>
        <img
          src="/assets/brand/hemo-logo-gradient.svg"
          alt="Hemo"
          style={{ width: `${d.mark}px`, height: 'auto' }}
        />
        <span
          style={{
            'font-family': 'var(--font-display)',
            'font-weight': 800,
            'font-size': `${d.text}px`,
            'letter-spacing': '-0.05em',
            'margin-left': size() === 'lg' ? '0' : `${d.gap}px`,
            background: 'linear-gradient(90deg, rgb(255, 75, 72) -44.304%, rgb(237, 41, 60) -7.1139%, rgb(207, 22, 56) 31.506%, rgb(158, 14, 47) 65.835%, rgb(101, 11, 38) 98.734%)',
            '-webkit-background-clip': 'text',
            'background-clip': 'text',
            color: 'transparent',
            position: size() === 'lg' ? 'absolute' : 'relative',
            left: size() === 'lg' ? '50%' : 'auto',
            transform: size() === 'lg' ? 'translateX(-30%)' : 'none',
          }}
        >
          hemo
        </span>
      </div>
    );
  }

  return (
    <a href="/" class="hemo-logo" style={{
      display: 'inline-flex',
      'align-items': 'center',
      gap: `${d.gap}px`,
    }}>
      <img
        src="/assets/brand/hemo-mark.svg"
        alt=""
        style={{ width: `${d.mark}px`, height: 'auto' }}
      />
      <span
        style={{
          'font-family': 'var(--font-display)',
          'font-weight': 800,
          'font-size': `${d.text}px`,
          'letter-spacing': '-0.05em',
          color: 'var(--color-fg)',
          'line-height': 1,
        }}
      >
        hemo
      </span>
    </a>
  );
};

export default HemoLogo;

import type { HTMLAttributes } from 'react';

export type LogoVariant = 'lockup' | 'mark' | 'stacked' | 'full';

type LogoProps = Pick<HTMLAttributes<HTMLSpanElement>, 'className' | 'id' | 'style' | 'title'> & {
  alt?: string;
  variant?: LogoVariant;
};

const MARK_SRC = '/branding/insurnex-shield-mark.png';
const FULL_LOGO_SRC = '/branding/insurnex-logo.png';

export default function Logo({
  alt = 'InsurNex',
  variant = 'lockup',
  className,
  ...rest
}: LogoProps) {
  const logoClassName = [
    'inx-logo-lockup',
    variant === 'mark' ? 'inx-logo-mark' : '',
    variant === 'stacked' ? 'inx-logo-stacked' : '',
    className ?? '',
  ].filter(Boolean).join(' ');
  const imageSrc = variant === 'full' || variant === 'stacked' ? FULL_LOGO_SRC : MARK_SRC;

  return (
    <span className={logoClassName} data-logo-variant={variant} role="img" aria-label={alt} {...rest}>
      <img
        className={variant === 'mark' ? 'inx-logo-mark-image' : 'inx-logo-image'}
        src={imageSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
      />
      {variant === 'lockup' && <span className="inx-logo-wordmark-text">InsurNex</span>}
    </span>
  );
}

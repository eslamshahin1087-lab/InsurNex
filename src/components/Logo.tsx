import type { HTMLAttributes } from 'react';

export type LogoVariant = 'lockup' | 'mark' | 'stacked' | 'full';

type LogoProps = Pick<HTMLAttributes<HTMLSpanElement>, 'className' | 'id' | 'style' | 'title'> & {
  alt?: string;
  variant?: LogoVariant;
};

export default function Logo({
  alt = 'InsurNex',
  variant = 'lockup',
  className,
  ...rest
}: LogoProps) {
  const logoClassName = [
    'inx-logo-lockup',
    'inx-logo-wordmark',
    variant === 'stacked' ? 'inx-logo-stacked' : '',
    className ?? '',
  ].filter(Boolean).join(' ');

  return (
    <span
      className={logoClassName}
      data-logo-variant={variant}
      aria-label={alt}
      {...rest}
    >
      InsurNex
    </span>
  );
}

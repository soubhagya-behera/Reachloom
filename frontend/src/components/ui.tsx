import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'default' | 'lg';
};

export function Button({ variant = 'primary', size = 'default', className = '', children, ...props }: ButtonProps) {
  const styles = {
    primary: 'bg-ink text-white shadow-sm hover:bg-ink/90 hover:shadow-panel disabled:bg-ink/40',
    secondary: 'border border-line bg-surface-solid text-ink shadow-sm hover:border-ink/25 hover:bg-white',
    ghost: 'text-ink-2 hover:bg-accent-wash hover:text-ink',
    danger: 'text-danger-ink hover:bg-danger-bg',
  }[variant];
  const sizes = {
    sm: 'h-8 px-3 text-[13px]',
    default: 'h-9 px-4 text-sm',
    lg: 'h-11 px-5 text-[15px]',
  }[size];
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-[transform,background-color,box-shadow,border-color,color] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0 ${styles} ${sizes} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Shared workspace page heading: landing-style eyebrow + compact editorial
 * title + description, with optional right-aligned actions. Keeps every
 * screen's hierarchy identical without repeating markup.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="ws-halo min-w-0 max-w-2xl">
        <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink-3">
          <span aria-hidden="true" className="h-px w-6 bg-ink/50" />
          {eyebrow}
        </p>
        <h1 className="mt-2 text-[26px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[30px]">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 pt-1">{actions}</div>}
    </header>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-panel border border-line-soft bg-surface p-4 shadow-panel sm:p-5 ${className}`}>{children}</section>
  );
}

export function Section({
  title,
  caption,
  children,
  className = '',
}: {
  title: ReactNode;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-panel border border-line-soft bg-surface p-4 shadow-panel sm:p-6 ${className}`}>
      <div className="border-b border-line-soft pb-3">
        <h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">{title}</h2>
        {caption && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-2">{caption}</p>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'info' }) {
  const tones = {
    neutral: 'border border-line-soft bg-surface-solid/70 text-ink-2',
    success: 'border border-success-ink/20 bg-success-bg text-success-ink',
    warning: 'border border-warning-ink/20 bg-warning-bg text-warning-ink',
    info: 'border border-accent/20 bg-accent-wash text-accent',
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11.5px] font-medium ${tones}`}>{children}</span>;
}

const FIELD =
  'w-full min-w-0 rounded-control border border-line bg-surface-solid px-3.5 py-2.5 text-base text-ink shadow-sm transition-[border-color,box-shadow] duration-200 ease-out placeholder:text-ink-3 hover:border-ink/25 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10 disabled:bg-surface-sunk disabled:text-ink-3 sm:text-[15px]';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${FIELD} ${className}`} {...props} />;
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${FIELD} leading-relaxed ${className}`} {...props} />;
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium text-ink-2">{children}</label>;
}

export function StateMessage({ children, tone = 'error' }: { children: ReactNode; tone?: 'error' | 'empty' }) {
  return (
    <p
      role={tone === 'empty' ? 'status' : undefined}
      className={`rounded-control border px-3 py-2.5 text-sm leading-relaxed ${
        tone === 'error' ? 'border-danger-ink/20 bg-danger-bg text-danger-ink' : 'border-line-soft bg-surface-sunk text-ink-2'
      }`}
    >
      {children}
    </p>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-label="Loading" aria-busy="true">
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} aria-hidden="true" className="h-4 animate-pulse rounded-md bg-ink/[0.08]" />
      ))}
    </div>
  );
}

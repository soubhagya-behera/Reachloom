import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'default' | 'lg';
};

export function Button({ variant = 'primary', size = 'default', className = '', children, ...props }: ButtonProps) {
  const styles = {
    primary: 'bg-[linear-gradient(180deg,#3A3F5C_0%,#1E2033_100%)] text-white shadow-[0_1px_2px_rgb(23_23_26/0.18)] hover:brightness-110',
    secondary: 'border border-line bg-[linear-gradient(180deg,#FFFFFF_0%,#F0F1F5_100%)] text-ink hover:bg-accent-wash',
    ghost: 'text-ink-2 hover:bg-accent-wash hover:text-ink',
    danger: 'text-danger-ink hover:bg-danger-bg',
  }[variant];
  const sizes = {
    sm: 'h-8 px-3 text-[13px]',
    default: 'h-10 px-4 text-[15px]',
    lg: 'h-11 px-6 text-base',
  }[size];
  return (
    <button
      className={`group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-medium transition-[transform,background-color,filter,box-shadow,opacity] duration-[250ms] ease-emil focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0 ${styles} ${sizes} ${className}`}
      {...props}
    >
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-[250ms] ease-emil group-hover:opacity-100 [background:radial-gradient(80px_at_50%_0%,rgb(255_255_255/0.16),transparent)]"
        />
      )}
      {children}
    </button>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-panel border border-line bg-surface p-4 shadow-panel sm:p-5 ${className}`}>{children}</section>;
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
    <section className={className}>
      <div className="border-b border-line-soft pb-3">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {caption && <p className="mt-1 text-sm text-ink-2">{caption}</p>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'info' }) {
  const tones = {
    neutral: 'bg-surface-sunk text-ink-2',
    success: 'bg-success-bg text-success-ink',
    warning: 'bg-warning-bg text-warning-ink',
    info: 'bg-accent-wash text-accent',
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${tones}`}>{children}</span>;
}

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full min-w-0 rounded-control border border-line bg-surface px-3.5 py-2.5 text-base text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-accent disabled:bg-surface-sunk disabled:text-ink-3 sm:text-[15px] ${className}`}
      {...props}
    />
  );
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full min-w-0 rounded-control border border-line bg-surface px-3.5 py-2.5 text-base leading-relaxed text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-accent disabled:bg-surface-sunk disabled:text-ink-3 sm:text-[15px] ${className}`}
      {...props}
    />
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-ink">{children}</label>;
}

export function StateMessage({ children, tone = 'error' }: { children: ReactNode; tone?: 'error' | 'empty' }) {
  return (
    <p
      role={tone === 'empty' ? 'status' : undefined}
      className={`rounded-control px-3 py-2 text-sm ${tone === 'error' ? 'bg-danger-bg text-danger-ink' : 'bg-surface-sunk text-ink-2'}`}
    >
      {children}
    </p>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-label="Loading" aria-busy="true">
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} aria-hidden="true" className="h-4 animate-pulse rounded-md bg-line-soft" />
      ))}
    </div>
  );
}

const VARIANT_STYLES = {
  primary:
    'bg-brand-700 text-white hover:bg-brand-800 shadow-sm border border-transparent',
  secondary:
    'bg-surface text-ink border border-border-strong hover:bg-surface-muted shadow-xs',
  ghost:
    'bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-ink border border-transparent',
  danger:
    'bg-status-urgent-dot text-white hover:brightness-95 shadow-sm border border-transparent',
}

const SIZE_STYLES = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-lg',
  lg: 'px-6 py-3 text-base rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const variantClasses = VARIANT_STYLES[variant] ?? VARIANT_STYLES.primary
  const sizeClasses = SIZE_STYLES[size] ?? SIZE_STYLES.md

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

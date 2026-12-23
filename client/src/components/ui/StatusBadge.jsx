const STATUS_CONFIG = {
  reported: {
    label: 'Reported',
    badge: 'bg-status-reported-bg text-status-reported-fg',
    dot: 'bg-status-reported-dot',
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-status-progress-bg text-status-progress-fg',
    dot: 'bg-status-progress-dot',
  },
  resolved: {
    label: 'Resolved',
    badge: 'bg-status-resolved-bg text-status-resolved-fg',
    dot: 'bg-status-resolved-dot',
  },
  urgent: {
    label: 'Urgent',
    badge: 'bg-status-urgent-bg text-status-urgent-fg',
    dot: 'bg-status-urgent-dot',
  },
}

export function StatusBadge({ status = 'reported', label, className = '' }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.reported

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${config.badge} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
        aria-hidden="true"
      />
      {label ?? config.label}
    </span>
  )
}

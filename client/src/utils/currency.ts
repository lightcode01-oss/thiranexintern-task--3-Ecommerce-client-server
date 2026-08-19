export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (dateString?: string): string => {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};

export const getStatusBadgeColor = (status: string): string => {
  switch (status.toUpperCase()) {
    case 'DELIVERED':
    case 'PAID':
    case 'CONFIRMED':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'SHIPPED':
    case 'OUT_FOR_DELIVERY':
    case 'PROCESSING':
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    case 'PENDING':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'CANCELLED':
    case 'FAILED':
    case 'REFUNDED':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

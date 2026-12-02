// Owner: Dev 5 - coloured pill shared by catalog, product and admin pages
const COLOURS = {
  'Like New': 'bg-sage text-sage-dark',
  Good: 'bg-neutral-200 text-neutral-800',
  Fair: 'bg-amber-100 text-amber-900',
  Active: 'bg-sage text-sage-dark',
  Sold: 'bg-amber-200 text-amber-950',
  Hidden: 'bg-neutral-700 text-white',
  Processing: 'bg-amber-200 text-amber-950',
  Shipped: 'bg-sage text-sage-dark',
  Delivered: 'bg-neutral-200 text-neutral-800',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${COLOURS[status] || 'bg-neutral-200'}`}>
      {status}
    </span>
  )
}

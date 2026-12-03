// Owner: Dev 5
export default function Pagination({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null
  const button = 'rounded border border-hairline px-3 py-1 disabled:opacity-40'
  return (
    <div className="flex items-center justify-end gap-3 border-t border-hairline px-4 py-3 text-sm">
      <button className={button} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</button>
      <span>Page {meta.page} of {meta.pages}</span>
      <button className={button} disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}>Next</button>
    </div>
  )
}

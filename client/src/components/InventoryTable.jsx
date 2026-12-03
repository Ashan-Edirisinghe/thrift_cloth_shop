// Owner: Dev 5 - FR-4.1 and FR-4.3
import StatusBadge from './StatusBadge'
import Pagination from './Pagination'

export default function InventoryTable({ products, meta, filters, onFilter, onAdd, onEdit, onToggle, onDelete, busyId }) {
  const action = 'underline underline-offset-2 disabled:no-underline disabled:opacity-40'
  return (
    <section id="inventory" className="scroll-mt-4 rounded-lg border border-hairline bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-hairline p-4">
        <h2 className="mr-auto font-semibold">Inventory Management</h2>
        <input
          type="search" aria-label="Search inventory" placeholder="Search title or brand" value={filters.q} maxLength={100}
          onChange={(e) => onFilter({ q: e.target.value, page: 1 })}
          className="rounded border border-hairline px-3 py-1.5 text-sm"
        />
        <select
          aria-label="Filter by listing status" value={filters.status}
          onChange={(e) => onFilter({ status: e.target.value, page: 1 })}
          className="rounded border border-hairline px-3 py-1.5 text-sm"
        >
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Sold</option>
          <option>Hidden</option>
        </select>
        <button onClick={onAdd} className="rounded bg-ink px-4 py-1.5 text-sm text-white">+ Add Listing</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs text-neutral-600">
            <tr>
              <th className="px-4 py-3">Item Name</th><th className="px-4">Size</th><th className="px-4">Grade</th>
              <th className="px-4">Price</th><th className="px-4">Status</th><th className="px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const locked = p.status === 'Sold' || busyId === p._id
              return (
                <tr key={p._id} className="border-t border-hairline">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      <img src={p.photos[0]?.url} alt="" className="h-12 w-10 bg-studio object-cover" />
                      <div>
                        <div className="text-xs uppercase text-neutral-500">{p.brand}</div>
                        <div className="font-medium">{p.title}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4">{p.size}</td>
                  <td className="px-4"><StatusBadge status={p.conditionGrade} /></td>
                  <td className="px-4">${p.price.toFixed(2)}</td>
                  <td className="px-4"><StatusBadge status={p.status} /></td>
                  <td className="px-4">
                    <div className="flex justify-end gap-3" title={p.status === 'Sold' ? 'Sold items are locked' : undefined}>
                      <button className={action} disabled={locked} onClick={() => onEdit(p)}>Edit</button>
                      <button className={action} disabled={locked} onClick={() => onToggle(p)}>{p.status === 'Hidden' ? 'Show' : 'Hide'}</button>
                      <button className={`${action} text-red-700`} disabled={locked} onClick={() => onDelete(p)}>Delete</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {products.length === 0 && <p className="border-t border-hairline p-6 text-center text-sm text-neutral-600">No listings found.</p>}
      <Pagination meta={meta} onPage={(page) => onFilter({ page })} />
    </section>
  )
}

// Owner: Dev 5 - FR-4.2
import { useState } from 'react'
import { readError, updateTracking } from '../api/adminApi'
import Pagination from './Pagination'
import StatusBadge from './StatusBadge'

function OrderRow({ order, onSaved }) {
  const [status, setStatus] = useState(order.orderStatus)
  const [tracking, setTracking] = useState(order.trackingNumber || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const changed = status !== order.orderStatus || tracking.trim() !== (order.trackingNumber || '')
  const code = order._id.slice(-6).toUpperCase()

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      await updateTracking(order._id, { orderStatus: status, trackingNumber: tracking.trim() })
      onSaved()
    } catch (err) {
      const problem = readError(err)
      setError(Object.values(problem.fields)[0] || problem.message)
    }
    setSaving(false)
  }

  const address = order.shippingAddress
  return (
    <tr className="border-t border-hairline align-top">
      <td className="px-4 py-3">
        <div className="font-medium">#RT-{code}</div>
        <div className="text-xs text-neutral-500">{new Date(order.createdAt).toLocaleDateString()}</div>
      </td>
      <td className="px-4 py-3">
        <div>{order.buyer?.fullName || address?.fullName || 'Unknown buyer'}</div>
        <div className="text-xs text-neutral-500">{order.buyer?.email}</div>
        {address && (
          <div className="text-xs text-neutral-500">
            {address.street}, {address.city} {address.postalCode} · {address.phone}
          </div>
        )}
      </td>
      <td className="px-4 py-3">{order.items.map((i) => i.titleSnapshot).join(', ')}</td>
      <td className="px-4 py-3">${order.totalAmount.toFixed(2)}</td>
      <td className="px-4 py-3">
        <StatusBadge status={order.orderStatus} />
        <select
          aria-label={`Status of order ${code}`} value={status} onChange={(e) => setStatus(e.target.value)}
          className="mt-2 block rounded border border-hairline px-2 py-1"
        >
          <option>Processing</option>
          <option>Shipped</option>
          <option>Delivered</option>
        </select>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <input
            aria-label={`Tracking number of order ${code}`} placeholder="Tracking number" value={tracking} maxLength={40}
            onChange={(e) => setTracking(e.target.value)}
            className="w-36 rounded border border-hairline px-2 py-1"
          />
          <button onClick={save} disabled={!changed || saving} className="rounded bg-ink px-3 py-1 text-white disabled:bg-neutral-200 disabled:text-neutral-600">
            {saving ? 'Saving…' : changed ? 'Save' : 'Saved'}
          </button>
        </div>
        {error && <p role="alert" className="mt-1 max-w-52 text-xs text-red-700">{error}</p>}
      </td>
    </tr>
  )
}

export default function OrderTrackingTable({ orders, meta, filters, onFilter, onSaved }) {
  return (
    <section id="orders" className="scroll-mt-4 rounded-lg border border-hairline bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-hairline p-4">
        <h2 className="mr-auto font-semibold">Incoming Orders</h2>
        <select
          aria-label="Filter by order status" value={filters.status}
          onChange={(e) => onFilter({ status: e.target.value, page: 1 })}
          className="rounded border border-hairline px-3 py-1.5 text-sm"
        >
          <option value="">All orders</option>
          <option>Processing</option>
          <option>Shipped</option>
          <option>Delivered</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="text-xs text-neutral-600">
            <tr>
              <th className="px-4 py-3">Order ID</th><th className="px-4">Buyer</th><th className="px-4">Items</th>
              <th className="px-4">Total</th><th className="px-4">Status</th><th className="px-4">Tracking Number</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => <OrderRow key={order._id} order={order} onSaved={onSaved} />)}
          </tbody>
        </table>
      </div>
      {orders.length === 0 && <p className="border-t border-hairline p-6 text-center text-sm text-neutral-600">No orders found.</p>}
      <Pagination meta={meta} onPage={(page) => onFilter({ page })} />
    </section>
  )
}

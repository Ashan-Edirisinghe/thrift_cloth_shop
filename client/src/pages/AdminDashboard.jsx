// Owner: Dev 5 - /admin (FR-4.1, FR-4.2, FR-4.3)
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteProduct, getOrders, getProducts, getStats, readError, updateStatus } from '../api/adminApi'
import InventoryTable from '../components/InventoryTable'
import ListingFormModal from '../components/ListingFormModal'
import OrderTrackingTable from '../components/OrderTrackingTable'

const NO_FILTERS = {}
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const withoutEmpty = (filters) => Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))

// Loads data again whenever its filters or refreshKey change. Late answers to
// older requests are ignored, so fast typing cannot show the wrong results.
function useLoad(load, filters, refreshKey, setFilters) {
  const [state, setState] = useState({ result: null, error: null })
  const key = JSON.stringify(filters)
  useEffect(() => {
    let current = true
    const timer = setTimeout(() => {
      load(withoutEmpty(JSON.parse(key)))
        .then((result) => {
          if (!current) return
          // Happens after deleting the last row of the last page.
          if (result.meta && result.meta.page > 1 && result.meta.page > result.meta.pages) {
            setFilters((old) => ({ ...old, page: Math.max(result.meta.pages, 1) }))
          } else {
            setState({ result, error: null })
          }
        })
        .catch((err) => current && setState((old) => ({ ...old, error: readError(err) })))
    }, 200)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [load, key, refreshKey, setFilters])
  return state
}

export default function AdminDashboard() {
  const [productFilters, setProductFilters] = useState({ q: '', status: '', page: 1 })
  const [orderFilters, setOrderFilters] = useState({ status: '', page: 1 })
  const [refreshKey, setRefreshKey] = useState(0)
  const [modal, setModal] = useState(null) // null, or { product } (no product when adding)
  const [notice, setNotice] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const changeProducts = (change) => setProductFilters((old) => ({ ...old, ...change }))
  const changeOrders = (change) => setOrderFilters((old) => ({ ...old, ...change }))
  const refresh = () => setRefreshKey((n) => n + 1)

  const stats = useLoad(getStats, NO_FILTERS, refreshKey)
  const products = useLoad(getProducts, productFilters, refreshKey, setProductFilters)
  const orders = useLoad(getOrders, orderFilters, refreshKey, setOrderFilters)
  const loadError = stats.error || products.error || orders.error

  const run = async (id, work, message) => {
    setBusyId(id)
    try {
      await work()
      setNotice({ text: message })
    } catch (err) {
      setNotice({ text: readError(err).message, bad: true })
    }
    setBusyId(null)
    refresh()
  }

  const toggle = (p) => {
    const status = p.status === 'Hidden' ? 'Active' : 'Hidden'
    run(p._id, () => updateStatus(p._id, status), status === 'Hidden' ? 'Listing hidden from the shop' : 'Listing is back in the shop')
  }

  const remove = (p) => {
    if (window.confirm(`Delete "${p.title}" for good? Use Hide if you may need it again.`)) {
      run(p._id, () => deleteProduct(p._id), 'Listing deleted')
    }
  }

  if (loadError?.status === 401 || loadError?.status === 403) {
    return (
      <main className="grid min-h-svh place-items-center bg-studio p-4 text-center">
        <div>
          <h1 className="font-display text-3xl">Admins only</h1>
          <p className="mt-2 text-sm text-neutral-600">{loadError.message}.</p>
          <Link to="/login" className="mt-5 inline-block rounded bg-ink px-5 py-2 text-sm text-white">Log in</Link>
        </div>
      </main>
    )
  }

  const s = stats.result?.data
  const cards = [
    ['Active Listings', s?.activeListings],
    ['Sold Items', s?.soldItems],
    ['Pending Orders', s?.pendingOrders],
    ['Total Revenue', s && money.format(s.totalRevenue)],
  ]
  const nav = 'rounded px-3 py-2 text-left hover:bg-neutral-200'

  return (
    <div className="min-h-svh bg-studio md:flex">
      <aside className="border-b border-hairline p-4 md:sticky md:top-0 md:h-svh md:w-56 md:shrink-0 md:border-b-0 md:border-r">
        <div className="px-3 font-display text-2xl">ReThread</div>
        <nav aria-label="Admin" className="mt-3 flex flex-wrap gap-1 text-sm md:mt-6 md:flex-col">
          <a href="#dashboard" className={nav}>Dashboard</a>
          <a href="#inventory" className={nav}>Inventory Listings</a>
          <button className={nav} onClick={() => setModal({})}>Add New Item</button>
          <a href="#orders" className={nav}>Order Tracking</a>
        </nav>
      </aside>

      <main id="dashboard" className="min-w-0 flex-1 space-y-6 p-4 md:p-8">
        <header>
          <h1 className="font-display text-3xl">Inventory &amp; Order Manager</h1>
          <p className="mt-1 text-sm text-neutral-600">Home / Dashboard</p>
        </header>

        {loadError && <p role="alert" className="rounded bg-red-50 px-4 py-3 text-sm text-red-800">{loadError.message}</p>}
        {notice && (
          <div role="status" className={`flex justify-between rounded px-4 py-3 text-sm ${notice.bad ? 'bg-red-50 text-red-800' : 'bg-sage text-sage-dark'}`}>
            {notice.text}
            <button aria-label="Dismiss message" onClick={() => setNotice(null)}>×</button>
          </div>
        )}

        <section aria-label="Key figures" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {cards.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-hairline bg-white p-4">
              <div className="text-xs font-medium text-neutral-600">{label}</div>
              <div className="mt-1 text-2xl font-semibold">{value ?? '–'}</div>
            </div>
          ))}
        </section>

        {products.result && (
          <InventoryTable
            products={products.result.data} meta={products.result.meta} busyId={busyId}
            filters={productFilters} onFilter={changeProducts}
            onAdd={() => setModal({})} onEdit={(product) => setModal({ product })}
            onToggle={toggle} onDelete={remove}
          />
        )}
        {orders.result && (
          <OrderTrackingTable
            orders={orders.result.data} meta={orders.result.meta}
            filters={orderFilters} onFilter={changeOrders} onSaved={refresh}
          />
        )}
        {!products.result && !orders.result && !loadError && <p className="text-sm text-neutral-600">Loading…</p>}
      </main>

      {modal && (
        <ListingFormModal
          product={modal.product}
          onClose={() => setModal(null)}
          onSaved={(text) => { setModal(null); setNotice({ text }); refresh() }}
        />
      )}
    </div>
  )
}

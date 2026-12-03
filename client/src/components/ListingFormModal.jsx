// Owner: Dev 5 - add or edit a listing (FR-4.1)
import { useEffect, useRef, useState } from 'react'
import { createProduct, readError, updateProduct } from '../api/adminApi'

const CATEGORIES = ['Dresses', 'Tops', 'Outerwear', 'Bottoms', 'Knitwear', 'Accessories']
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const GRADES = ['Like New', 'Good', 'Fair']
const MEASUREMENTS = [
  ['chestCm', 'Chest (cm)', true],
  ['waistCm', 'Waist (cm)', false],
  ['lengthCm', 'Length (cm)', true],
  ['sleeveCm', 'Sleeve (cm)', false],
]
const MAX_PHOTOS = 6
const MAX_BYTES = 5 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const NO_ERROR = { message: '', fields: {} }

const inputStyle = 'mt-1 w-full rounded border border-hairline bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none'

function Field({ label, error, children, wide }) {
  return (
    <label className={`block text-sm ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  )
}

export default function ListingFormModal({ product, onClose, onSaved }) {
  const dialog = useRef(null)
  const [form, setForm] = useState(() => ({
    title: product?.title ?? '',
    brand: product?.brand ?? '',
    description: product?.description ?? '',
    category: product?.category ?? CATEGORIES[0],
    size: product?.size ?? 'M',
    price: product ? String(product.price) : '',
    conditionGrade: product?.conditionGrade ?? 'Good',
    conditionNotes: product?.conditionNotes ?? '',
  }))
  const [measurements, setMeasurements] = useState(() =>
    Object.fromEntries(MEASUREMENTS.map(([key]) => [key, product?.measurements?.[key] ?? '']))
  )
  // Saved photos have { publicId, url }; new ones have { file, url }.
  const [photos, setPhotos] = useState(() => product?.photos ?? [])
  const [error, setError] = useState(NO_ERROR)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const element = dialog.current
    if (!element.open) element.showModal()
  }, [])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const showError = (message) => setError({ message, fields: {} })

  const addPhotos = (e) => {
    const files = [...e.target.files]
    e.target.value = '' // lets the same file be picked again
    const bad = files.find((f) => !PHOTO_TYPES.includes(f.type) || f.size > MAX_BYTES)
    if (bad) return showError(`"${bad.name}" must be a JPG, PNG or WebP photo of 5 MB or less`)
    if (photos.length + files.length > MAX_PHOTOS) return showError(`You can add up to ${MAX_PHOTOS} photos`)
    setError(NO_ERROR)
    setPhotos([...photos, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))])
  }

  const removePhoto = (photo) => {
    if (photo.file) URL.revokeObjectURL(photo.url)
    setPhotos(photos.filter((p) => p !== photo))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (photos.length === 0) return showError('Add at least one photo')

    const listing = {
      ...form,
      measurements: Object.fromEntries(
        Object.entries(measurements).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)])
      ),
      newPhotos: photos.filter((p) => p.file).map((p) => p.file),
    }
    if (product) listing.keepPhotos = photos.filter((p) => !p.file).map((p) => p.publicId)

    setSaving(true)
    try {
      await (product ? updateProduct(product._id, listing) : createProduct(listing))
      onSaved(product ? 'Listing updated' : 'Listing added')
    } catch (err) {
      setError(readError(err))
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label={product ? 'Edit listing' : 'Add listing'}
      onCancel={(e) => { e.preventDefault(); if (!saving) onClose() }}
      className="m-auto w-full max-w-2xl rounded-lg p-0 backdrop:bg-black/40"
    >
      <form onSubmit={submit} className="p-6">
        <h2 className="font-display text-2xl">{product ? 'Edit listing' : 'Add listing'}</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Title" error={error.fields.title}>
            <input className={inputStyle} name="title" value={form.title} onChange={change} required minLength={2} maxLength={120} />
          </Field>
          <Field label="Brand" error={error.fields.brand}>
            <input className={inputStyle} name="brand" value={form.brand} onChange={change} required maxLength={60} />
          </Field>
          <Field label="Description" error={error.fields.description} wide>
            <textarea className={inputStyle} name="description" rows="3" value={form.description} onChange={change} required minLength={10} maxLength={2000} />
          </Field>
          <Field label="Category" error={error.fields.category}>
            <select className={inputStyle} name="category" value={form.category} onChange={change}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Size" error={error.fields.size}>
            <select className={inputStyle} name="size" value={form.size} onChange={change}>
              {SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Price ($)" error={error.fields.price}>
            <input className={inputStyle} name="price" type="number" min="0.5" max="99999.99" step="0.01" value={form.price} onChange={change} required />
          </Field>
          <Field label="Condition grade" error={error.fields.conditionGrade}>
            <select className={inputStyle} name="conditionGrade" value={form.conditionGrade} onChange={change}>
              {GRADES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </Field>
          <Field label="Condition notes" error={error.fields.conditionNotes} wide>
            <textarea className={inputStyle} name="conditionNotes" rows="2" value={form.conditionNotes} onChange={change} maxLength={1000} placeholder="Marks, repairs or signs of wear" />
          </Field>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Exact measurements</legend>
          <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {MEASUREMENTS.map(([key, label, required]) => (
              <Field key={key} label={required ? `${label} *` : label} error={error.fields[`measurements.${key}`]}>
                <input
                  className={inputStyle} name={key} type="number" min="0.1" max="300" step="0.1" required={required}
                  value={measurements[key]}
                  onChange={(e) => setMeasurements({ ...measurements, [key]: e.target.value })}
                />
              </Field>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Photos ({photos.length}/{MAX_PHOTOS})</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {photos.map((photo, i) => (
              <div key={photo.url} className="relative h-28 w-21 bg-studio">
                <img src={photo.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => removePhoto(photo)}
                  className="absolute right-1 top-1 h-6 w-6 rounded-full bg-ink text-sm text-white"
                >×</button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className="relative grid h-28 w-21 cursor-pointer place-items-center border border-dashed border-neutral-400 text-center text-xs text-neutral-600 focus-within:border-ink">
                + Add photos
                <input type="file" className="sr-only" accept={PHOTO_TYPES.join(',')} multiple onChange={addPhotos} />
              </label>
            )}
          </div>
        </fieldset>

        {error.message && <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">{error.message}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={saving} className="rounded border border-hairline px-4 py-2 text-sm">Cancel</button>
          <button disabled={saving} className="rounded bg-ink px-5 py-2 text-sm text-white disabled:opacity-50">
            {saving ? 'Saving…' : 'Save listing'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

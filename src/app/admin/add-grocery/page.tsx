'use client'

import { useState, useRef, useEffect, ChangeEvent, FormEvent, DragEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  UploadCloud,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  ArrowLeft,
} from 'lucide-react'

const CATEGORIES = [
  'Fruits & Vegetables',
  'Dairy & Eggs',
  'Bakery & Snacks',
  'Meat & Seafood',
  'Beverages',
  'Rice, Dal & Spices',
  'Household & Cleaning',
  'Others',
] as const

interface FormState {
  name: string
  quantity: string
  price: string
  category: string
}

const INITIAL_FORM: FormState = {
  name: '',
  quantity: '',
  price: '',
  category: CATEGORIES[0],
}

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

export default function AddGroceryPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const redirectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Form & Image states
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Submission & Feedback states
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Cleanup object URLs and timeouts on unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current)
      }
    }
  }, [imagePreview])

  // Handle generic text/select input changes
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Process & validate uploaded image
  const processImage = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid image file (PNG, JPG, or WEBP).')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg('Image size must be 5MB or less.')
      return
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setErrorMsg('')
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processImage(file)
  }

  // Drag and drop handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processImage(file)
  }

  // Remove current image selection
  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Submit form payload
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    const { name, quantity, price, category } = formData

    if (!name.trim() || !quantity || !price || !category) {
      setErrorMsg('Please fill in all required fields.')
      return
    }

    try {
      setLoading(true)

      const payload = new FormData()
      payload.append('name', name.trim())
      payload.append('quantity', String(quantity))
      payload.append('price', String(price))
      payload.append('category', category)
      if (imageFile) {
        payload.append('image', imageFile)
      }

      const res = await fetch('/api/admin/add-grosary', {
        method: 'POST',
        body: payload,
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to add grocery item.')
      }

      setSuccessMsg('Grocery item successfully added!')
      setFormData(INITIAL_FORM)
      removeImage()

      redirectTimeoutRef.current = setTimeout(() => {
        router.push('/view-grocery')
      }, 1500)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('An unexpected error occurred. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Navigation Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {/* Card Container */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 border-b border-gray-800 pb-5 mb-6">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">
                Add New Grocery
              </h1>
              <p className="text-xs sm:text-sm text-gray-400">
                List new stock items with details, pricing, and images.
              </p>
            </div>
          </div>

          {/* Alert Notifications */}
          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-3.5 mb-6 text-sm text-red-300 bg-red-950/40 border border-red-800/60 rounded-xl"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-center gap-2.5 p-3.5 mb-6 text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-800/60 rounded-xl"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Product Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-300 mb-1.5"
              >
                Product Name <span className="text-emerald-500">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Fresh Organic Banana"
                className="w-full px-4 py-2.5 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm"
              />
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-300 mb-1.5"
              >
                Category <span className="text-emerald-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-gray-800/80 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity and Price Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quantity"
                  className="block text-sm font-medium text-gray-300 mb-1.5"
                >
                  Stock Quantity <span className="text-emerald-500">*</span>
                </label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  required
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="e.g., 50"
                  className="w-full px-4 py-2.5 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-300 mb-1.5"
                >
                  Unit Price ($ / ৳) <span className="text-emerald-500">*</span>
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="e.g., 12.50"
                  className="w-full px-4 py-2.5 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm"
                />
              </div>
            </div>

            {/* Product Image Dropzone */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Product Image
              </label>

              {!imagePreview ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      fileInputRef.current?.click()
                    }
                  }}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${isDragging
                      ? 'border-emerald-400 bg-emerald-500/10'
                      : 'border-gray-700 hover:border-emerald-500/80 bg-gray-800/40 hover:bg-gray-800/70'
                    }`}
                >
                  <div className="p-3 bg-gray-700/60 rounded-full text-emerald-400">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-gray-300">
                    Click or drag and drop to upload
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, or WEBP (Max 5MB)
                  </p>
                </div>
              ) : (
                <div className="relative w-full h-52 rounded-xl overflow-hidden border border-gray-700 bg-gray-900 group">
                  <Image
                    src={imagePreview}
                    alt="Product preview"
                    fill
                    sizes="(max-width: 768px) 100vw, 600px"
                    className="object-contain p-2"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-3 right-3 p-1.5 bg-gray-900/80 hover:bg-red-600 text-white rounded-lg shadow-md transition"
                    title="Remove image"
                    aria-label="Remove image"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                name="image"
                id="image-upload"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition duration-150 shadow-lg shadow-emerald-900/40"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Saving Product...</span>
                  </>
                ) : (
                  <span>Add Product</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import ShopHeader from '../components/ShopHeader'
import { api, errorMessage } from '../lib/api'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const CATEGORIES = ['Electronics', 'Household', 'Bottle', 'Furniture', 'Other']
const FILE_RULES = {
  image: { pattern: /\.(png|jpe?g|webp)$/i, error: 'Please select a PNG, JPG or WEBP image' },
  glbModel: { pattern: /\.glb$/i, error: 'Please select a valid GLB file' },
  usdzModel: { pattern: /\.usdz$/i, error: 'Please select a valid USDZ file' },
}

const INPUT_CLASS =
  'w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition'

const Field = ({ label, children }) => (
  <label className="block">
    <span className="block text-sm font-bold text-gray-900 mb-2">{label}</span>
    {children}
  </label>
)

const FilePicker = ({ title, hint, accept, file, onSelect, preview }) => (
  <div>
    <p className="text-sm font-bold text-gray-900 mb-2">{title} *</p>
    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-white hover:bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500 transition overflow-hidden p-4 text-center">
      {preview && <img src={preview} alt="Selected product" className="min-h-0 flex-1 object-contain mb-2" />}
      <span className={`text-sm font-semibold break-all ${file ? 'text-green-700' : 'text-gray-700'}`}>
        {file ? file.name : 'Choose a file'}
      </span>
      <span className="text-xs text-gray-500">{file ? 'Click to replace' : hint}</span>
      <input type="file" className="sr-only" accept={accept} aria-label={title} onChange={onSelect} />
    </label>
  </div>
)

const CreateProduct = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({ name: '', category: '', price: '', description: '', isNew: false })
  const [files, setFiles] = useState({ image: null, glbModel: null, usdzModel: null })
  const [imagePreview, setImagePreview] = useState(null)

  useEffect(() => () => URL.revokeObjectURL(imagePreview), [imagePreview])

  const handleInputChange = ({ target }) => {
    const value = target.type === 'checkbox' ? target.checked : target.value
    setFormData((prev) => ({ ...prev, [target.name]: value }))
  }

  const selectFile = (kind) => (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return
    if (!FILE_RULES[kind].pattern.test(file.name)) {
      toast.error(FILE_RULES[kind].error)
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error('File is too large (maximum 10MB)')
      return
    }
    setFiles((prev) => ({ ...prev, [kind]: file }))
    if (kind === 'image') setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (Object.values(files).some((file) => !file)) {
      toast.error('Please upload all required files (image, GLB, USDZ)')
      return
    }

    const body = new FormData()
    Object.entries({ ...formData, ...files }).forEach(([key, value]) => body.append(key, value))

    setIsSubmitting(true)
    try {
      const { data } = await api.post('/api/products/create', body)
      toast.success('Product created successfully!')
      navigate(`/product-explore?product=${data.product.id}`)
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to create product'))
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <ShopHeader />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Create New Product</h1>
        <p className="text-gray-600 mb-8">Add a new product with AR preview support</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FilePicker
            title="Product image"
            hint="PNG, JPG or WEBP, up to 10MB"
            accept="image/png,image/jpeg,image/webp"
            file={files.image}
            preview={imagePreview}
            onSelect={selectFile('image')}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FilePicker
              title="Android model (GLB)"
              hint="For ARCore, up to 10MB"
              accept=".glb"
              file={files.glbModel}
              onSelect={selectFile('glbModel')}
            />
            <FilePicker
              title="iOS model (USDZ)"
              hint="For ARKit, up to 10MB"
              accept=".usdz"
              file={files.usdzModel}
              onSelect={selectFile('usdzModel')}
            />
          </div>
          <p className="text-sm text-gray-600">Export models at real size (1 unit = 1 metre) so they appear true to scale in AR.</p>

          <Field label="Product name *">
            <input name="name" value={formData.name} onChange={handleInputChange} maxLength={120} placeholder="e.g. Thermos Bottle" className={INPUT_CLASS} required />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Category *">
              <select name="category" value={formData.category} onChange={handleInputChange} className={INPUT_CLASS} required>
                <option value="">Select category</option>
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </Field>
            <Field label="Price (₹) *">
              <input type="number" name="price" value={formData.price} onChange={handleInputChange} placeholder="900" min="0" step="0.01" className={INPUT_CLASS} required />
            </Field>
          </div>
          <Field label="Description *">
            <textarea name="description" value={formData.description} onChange={handleInputChange} maxLength={2000} rows="4" placeholder="Describe your product..." className={`${INPUT_CLASS} resize-none`} required />
          </Field>
          <label className="flex items-center gap-3 text-sm font-medium text-gray-900 cursor-pointer">
            <input type="checkbox" name="isNew" checked={formData.isNew} onChange={handleInputChange} className="w-5 h-5" />
            Mark as &quot;New Arrival&quot;
          </label>

          <div className="flex gap-4 pt-4">
            <Link
              to="/product-explore"
              className="flex-1 py-4 text-center text-gray-900 border-2 border-gray-300 rounded-full font-semibold hover:border-gray-400 transition text-lg"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-4 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition text-lg"
            >
              {isSubmitting ? 'Uploading...' : 'Create Product'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default CreateProduct

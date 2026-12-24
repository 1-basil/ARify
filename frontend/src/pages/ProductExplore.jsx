import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import ShopHeader from '../components/ShopHeader'
import { useApp } from '../context/AppContext'
import { FEATURED_PRODUCTS } from '../data/products'
import { api, backendUrl } from '../lib/api'

const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`

const withAbsoluteUrls = (product) => ({
  ...product,
  image: backendUrl + product.image,
  modelUrl: backendUrl + product.modelUrl,
  iosModelUrl: backendUrl + product.iosModelUrl,
})

const Hero = () => (
  <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
    <div className="space-y-8">
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-gray-900 leading-[0.95]">
        Elevate Your <br />
        <span className="text-blue-600">Everyday.</span>
      </h1>
      <p className="text-lg md:text-xl text-gray-600 max-w-md leading-relaxed">
        Place any product in your own room with AR, and see how it fits before you buy.
      </p>
      <a
        href="#shop-feed"
        className="inline-block px-8 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-blue-600 transition"
      >
        Shop Collection
      </a>
    </div>
    <img
      src={FEATURED_PRODUCTS[2].image}
      alt="Rocking chair"
      className="w-full h-[320px] md:h-[480px] rounded-2xl object-contain bg-gray-50"
    />
  </section>
)

const ProductCard = ({ product }) => (
  <Link to={`?product=${product.id}`} className="group block">
    <div className="w-full aspect-square bg-gray-50 rounded-xl overflow-hidden mb-4 relative shadow-sm group-hover:shadow-md transition">
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.03]"
        loading="lazy"
      />
      {product.isNew && (
        <span className="absolute top-3 left-3 bg-white text-blue-600 text-xs font-bold px-2 py-1 rounded-sm shadow-sm">
          New
        </span>
      )}
    </div>
    <div className="px-1">
      <p className="text-sm text-gray-500 mb-1">{product.category}</p>
      <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-1 leading-tight group-hover:text-blue-600 transition-colors">
        {product.name}
      </h3>
      <p className="text-base sm:text-lg font-semibold text-blue-600">{formatPrice(product.price)}</p>
    </div>
  </Link>
)

const ProductDetail = ({ product }) => {
  const { addToCart } = useApp()

  const handleAddToCart = () => {
    addToCart()
    toast.success('Added to cart!')
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        to="/product-explore"
        className="inline-block text-sm font-medium text-gray-600 hover:text-blue-600 transition mb-6 sm:mb-8"
      >
        &larr; Back to Shop
      </Link>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
        <div className="w-full aspect-square sm:aspect-auto sm:h-[500px] bg-gray-50 rounded-2xl overflow-hidden shadow-sm">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="space-y-6 sm:space-y-8">
          <div>
            <p className="text-sm text-gray-500 mb-2">{product.category}</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-gray-900 mb-4">
              {product.name}
            </h1>
            <p className="text-3xl font-bold text-blue-600">{formatPrice(product.price)}</p>
          </div>
          <div className="pt-6 border-t border-gray-100">
            <h2 className="font-bold text-gray-900 mb-3">Description</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full sm:flex-1 py-4 text-white bg-gray-900 rounded-full font-semibold hover:bg-blue-600 transition text-lg"
            >
              Add to Cart
            </button>
            <Link
              to="/ar-preview"
              state={{ product }}
              className="w-full sm:flex-1 py-4 text-center text-gray-900 bg-white border border-gray-300 rounded-full font-semibold hover:border-gray-500 transition text-lg"
            >
              AR Preview
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

const ProductExplore = () => {
  const [searchParams] = useSearchParams()
  const [uploaded, setUploaded] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const selectedId = searchParams.get('product')

  useEffect(() => {
    let active = true
    api
      .get('/api/products')
      .then(({ data }) => active && setUploaded(data.products.map(withAbsoluteUrls)))
      .catch(() => active && toast.error('Could not load the latest products. Showing featured items only.'))
      .finally(() => active && setIsLoading(false))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [selectedId])

  const products = useMemo(() => [...FEATURED_PRODUCTS, ...uploaded], [uploaded])
  const selected = products.find((product) => product.id === selectedId)

  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-900 antialiased">
      <ShopHeader />
      {selected && <ProductDetail product={selected} />}
      {!selected && selectedId && (
        <div className="py-24 text-center text-gray-600">
          <p className="mb-4">{isLoading ? 'Loading product...' : 'This product is no longer available.'}</p>
          <Link to="/product-explore" className="text-blue-600 underline">
            Back to Shop
          </Link>
        </div>
      )}
      {!selectedId && (
        <>
          <Hero />
          <section id="shop-feed" className="scroll-mt-16 bg-gray-50/50 border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-12">Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
      <footer className="mt-auto py-10 border-t border-gray-100 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} ARify
      </footer>
    </div>
  )
}

export default ProductExplore

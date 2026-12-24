import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FEATURED_PRODUCTS } from '../data/products'

const MODEL_VIEWER_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js'

const STEPS = [
  ['Rotate and zoom', 'Drag and pinch, or use your mouse, to explore the 3D model.'],
  ['View in AR', 'Tap "View in Your Space" on a supported phone.'],
  ['Place the object', 'Point your camera at a flat surface and tap to place it.'],
]

const ARPreview = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const product = state?.product ?? FEATURED_PRODUCTS[0]
  const viewerRef = useRef(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [arSupported, setArSupported] = useState(false)

  useEffect(() => {
    if (customElements.get('model-viewer')) return
    const script = document.createElement('script')
    script.type = 'module'
    script.src = MODEL_VIEWER_SRC
    script.onerror = () => {
      setError('Failed to load the 3D viewer. Please check your internet connection.')
      setIsLoading(false)
    }
    document.head.appendChild(script)
  }, [])

  useEffect(() => {
    const viewer = viewerRef.current

    const handleLoad = () => {
      setIsLoading(false)
      setError(null)
      // model-viewer knows whether WebXR, Scene Viewer or Quick Look can run here.
      setArSupported(viewer.canActivateAR)
    }
    const handleError = () => {
      setError(`Failed to load the 3D model for ${product.name}.`)
      setIsLoading(false)
    }
    const handleArStatus = ({ detail }) => {
      if (detail.status === 'failed') {
        setError('AR could not start. Allow camera access, hold the phone still and point it at a flat surface.')
      }
    }

    viewer.addEventListener('load', handleLoad)
    viewer.addEventListener('error', handleError)
    viewer.addEventListener('ar-status', handleArStatus)
    return () => {
      viewer.removeEventListener('load', handleLoad)
      viewer.removeEventListener('error', handleError)
      viewer.removeEventListener('ar-status', handleArStatus)
    }
  }, [product])

  const scale = product.scale ?? 1

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-30 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-16">
          <button
            type="button"
            onClick={() => (state?.product ? navigate(-1) : navigate('/product-explore'))}
            className="text-sm font-medium text-gray-600 hover:text-blue-600 transition"
          >
            &larr; Back
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">AR Preview</h1>
        <p className="text-gray-600 mb-6">
          View <span className="font-semibold text-blue-600">{product.name}</span> in your space
        </p>

        {error && (
          <p role="alert" className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 text-sm">
            {error}
          </p>
        )}

        <div className="bg-gray-50 rounded-2xl overflow-hidden shadow-lg relative">
          {isLoading && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 z-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mb-4" />
              <p className="text-gray-600 font-medium">Loading 3D model...</p>
            </div>
          )}
          <model-viewer
            ref={viewerRef}
            src={product.modelUrl}
            ios-src={product.iosModelUrl}
            alt={`3D model of ${product.name}`}
            scale={`${scale} ${scale} ${scale}`}
            ar
            ar-modes="webxr scene-viewer quick-look"
            camera-controls
            auto-rotate
            shadow-intensity="1"
            exposure="0.8"
            environment-image="neutral"
            loading="eager"
            style={{ width: '100%', height: '70vh', minHeight: '500px', backgroundColor: '#f9fafb' }}
          >
            <button
              type="button"
              slot="ar-button"
              className="absolute bottom-8 left-1/2 -translate-x-1/2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold shadow-lg"
            >
              View in Your Space
            </button>
          </model-viewer>
        </div>

        {!isLoading && !error && !arSupported && (
          <p className="mt-4 text-sm text-gray-700">
            AR isn&apos;t available on this device or browser. Open this page in Chrome on an ARCore Android phone, or in
            Safari on an iPhone.
          </p>
        )}

        <section className="mt-8 bg-blue-50 rounded-xl p-6 text-gray-700">
          <h2 className="text-lg font-bold text-gray-900 mb-4">How to use AR</h2>
          <ol className="space-y-3 list-decimal list-inside">
            {STEPS.map(([title, text]) => (
              <li key={title}>
                <span className="font-semibold">{title}:</span> {text}
              </li>
            ))}
          </ol>
          <p className="mt-4 pt-4 border-t border-blue-100 text-sm text-gray-600">
            Needs Chrome with Google Play Services for AR on Android, or Safari on iOS 12 or later.
          </p>
        </section>
      </main>
    </div>
  )
}

export default ARPreview

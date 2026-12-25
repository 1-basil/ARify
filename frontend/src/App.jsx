import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import ProtectedRoute from './components/ProtectedRoute'
import ARPreview from './pages/ARPreview'
import CreateProduct from './pages/CreateProduct'
import Home from './pages/Home'
import Login from './pages/Login'
import ProductExplore from './pages/ProductExplore'
import ResetPassword from './pages/ResetPassword'

const App = () => (
  <>
    <ToastContainer position="top-right" autoClose={3000} />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/product-explore" element={<ProductExplore />} />
      <Route path="/ar-preview" element={<ARPreview />} />
      <Route
        path="/create-product"
        element={
          <ProtectedRoute adminOnly>
            <CreateProduct />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </>
)

export default App

import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const Header = () => {
  const { userData } = useApp()

  return (
    <div className="flex flex-col items-center px-4 text-center">
      <h1 className="text-3xl sm:text-5xl font-semibold mb-2 text-gray-800">
        {userData ? `Welcome back, ${userData.username}` : 'Shop with AR preview'}
      </h1>
      <p className="mb-8 max-w-md text-gray-800">
        {userData
          ? 'Explore new products with AR preview tailored for you.'
          : 'Experience products in your space before buying'}
      </p>
      <Link
        to="/product-explore"
        className="border border-gray-600 rounded-full px-8 py-2.5 text-gray-800 hover:border-blue-600 hover:text-blue-600 transition-all"
      >
        Explore Products
      </Link>
    </div>
  )
}

export default Header

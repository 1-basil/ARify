import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Logo from './Logo'
import { useLogout } from './useLogout'
import UserMenu from './UserMenu'

const LINKS = [
  { to: '/product-explore', label: 'Shop' },
  { to: '/create-product', label: 'Create Product', adminOnly: true },
]

const ShopHeader = () => {
  const { userData, cartCount } = useApp()
  const handleLogout = useLogout()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const links = LINKS.filter(({ adminOnly }) => !adminOnly || userData?.isAdmin)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-30 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
        <Logo />

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `transition ${isActive ? 'text-blue-600 font-semibold' : 'hover:text-blue-600'}`
              }
            >
              {label}
            </NavLink>
          ))}
          <span className="font-bold">Cart ({cartCount})</span>
          {userData ? (
            <UserMenu />
          ) : (
            <Link to="/login" className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition">
              Login
            </Link>
          )}
        </nav>

        <button
          type="button"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          className="md:hidden p-2 -mr-2 text-gray-600 hover:text-gray-900"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={isMenuOpen ? 'M18 6 6 18M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {isMenuOpen && (
        <nav className="md:hidden bg-white border-t border-gray-100 absolute w-full left-0 shadow-lg px-4 py-4 space-y-2">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} onClick={closeMenu} className="block py-3 px-4 rounded-lg hover:bg-gray-50">
              {label}
            </Link>
          ))}
          <p className="py-3 px-4 font-bold">Cart ({cartCount})</p>
          {userData ? (
            <div className="border-t border-gray-100 pt-3">
              <p className="text-sm font-semibold text-gray-900 px-4">{userData.username}</p>
              <p className="text-xs text-gray-500 px-4 mb-3">{userData.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="block w-full text-left py-3 px-4 rounded-lg bg-red-50 text-red-600 font-semibold"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className="block py-3 px-4 rounded-lg bg-blue-600 text-white text-center font-semibold"
            >
              Login
            </Link>
          )}
        </nav>
      )}
    </header>
  )
}

export default ShopHeader

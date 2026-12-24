import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useLogout } from './useLogout'

const UserMenu = () => {
  const { userData } = useApp()
  const handleLogout = useLogout()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('click', closeOnOutsideClick)
    return () => document.removeEventListener('click', closeOnOutsideClick)
  }, [isOpen])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={isOpen}
        className="w-9 h-9 flex justify-center items-center rounded-full bg-black text-white cursor-pointer hover:bg-gray-800 transition"
        onClick={() => setIsOpen(!isOpen)}
      >
        {userData.username[0].toUpperCase()}
      </button>

      {isOpen && (
        <div className="absolute top-12 right-0 z-50 bg-white shadow-xl rounded-lg border border-gray-200 min-w-[180px] overflow-hidden">
          <div className="p-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900">{userData.username}</p>
            <p className="text-xs text-gray-500 truncate">{userData.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left py-3 px-4 hover:bg-red-50 cursor-pointer text-sm text-red-600 font-medium"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

export default UserMenu

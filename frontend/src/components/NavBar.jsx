import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useApp } from '../context/AppContext'
import Logo from './Logo'
import UserMenu from './UserMenu'

const NavBar = () => {
  const { userData, isCheckingSession } = useApp()

  return (
    <div className="w-full flex justify-between items-center p-4 sm:p-6 sm:px-24 absolute top-0">
      <Logo />
      {userData && <UserMenu />}
      {!userData && !isCheckingSession && (
        <Link
          to="/login"
          className="flex items-center gap-2 border border-gray-400 rounded-full px-6 py-2 text-gray-800 hover:bg-gray-50 active:bg-zinc-200"
        >
          Login
          <img src={assets.arrow_icon} alt="" />
        </Link>
      )}
    </div>
  )
}

export default NavBar

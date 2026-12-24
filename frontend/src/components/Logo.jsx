import { Link } from 'react-router-dom'

const Logo = ({ className = '' }) => (
  <Link to="/" className={`text-3xl sm:text-5xl font-semibold ${className}`}>
    <span className="text-gray-900 font-sans">AR</span>
    <span className="text-blue-600 font-serif">ify</span>
  </Link>
)

export default Logo

import Logo from './Logo'

export const AuthCard = ({ title, subtitle, children }) => (
  <div className="flex items-center justify-center min-h-screen px-6 sm:px-0">
    <Logo className="absolute top-4 left-6 sm:top-6 sm:left-24" />
    <div className="bg-blue-600 p-10 rounded-lg shadow-lg w-full sm:w-96 text-sm">
      <h1 className="text-3xl font-semibold text-white text-center mb-3">{title}</h1>
      <p className="text-center mb-6 text-gray-200">{subtitle}</p>
      {children}
    </div>
  </div>
)

export const AuthField = ({ icon, label, ...inputProps }) => (
  <label className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-white/90 text-gray-600 focus-within:ring-2 focus-within:ring-white">
    <img src={icon} alt="" />
    <input aria-label={label} placeholder={label} required className="bg-transparent outline-none w-full" {...inputProps} />
  </label>
)

export const AuthButton = ({ isBusy, children }) => (
  <button
    type="submit"
    disabled={isBusy}
    className="w-full bg-white text-blue-600 font-semibold py-2.5 rounded-full hover:bg-blue-50 disabled:opacity-60 transition-all mb-4"
  >
    {isBusy ? 'Please wait...' : children}
  </button>
)

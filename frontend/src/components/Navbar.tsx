import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-20 h-18 bg-white">
      <Link to="/" className="text-3xl font-semibold tracking-tight">
        Quiz<span className="text-primary">pare</span>
      </Link>
    </nav>
  )
}

export default Navbar
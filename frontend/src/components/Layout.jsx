import { Link } from 'react-router-dom'
import './Layout.css'

function Layout({ children }) {
  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="masthead-inner">
          <Link to="/" className="wordmark">
            <span className="wordmark-dot" />
            Style Copy
          </Link>
          <span className="masthead-tag">Remix any image into a new one, same style</span>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}

export default Layout

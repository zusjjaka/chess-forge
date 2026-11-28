import { Link } from 'react-router'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__container">
        <Link to="/" className="footer__brand" aria-label="ChessForge - главная">
          <img
            className="footer__logo"
            src="/light_logo.svg"
            alt=""
          />
          <span>ChessForge</span>
        </Link>

        <p className="footer__copyright">
          © {new Date().getFullYear()} ChessForge
        </p>

        <nav className="footer__links" aria-label="Юридическая информация">
          <Link className="footer__link" to="/privacy">
            Политика конфиденциальности
          </Link>
          <Link className="footer__link" to="/terms">
            Условия использования
          </Link>
          <a
            className="footer__link"
            href="https://github.com/zusjjaka/chess-forge"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
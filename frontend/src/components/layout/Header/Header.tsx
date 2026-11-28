import { Link, useLocation } from 'react-router'
import './Header.css'

type HeaderVariant = 'public' | 'app' | 'auth'

const appRoutes = [
  { path: '/profile', label: 'Профиль' },
  { path: '/repertoires', label: 'Репертуары' },
  { path: '/training', label: 'Тренировка' },
]

function getHeaderVariant(pathname: string): HeaderVariant {
  if (pathname === '/register' ||
      pathname === '/login' ||
      pathname === '/verify-email') {
    return 'auth'
  }

  const isAppPage = appRoutes.some(
    ({ path }) => pathname === path || pathname.startsWith(`${path}/`),
  )

  return isAppPage ? 'app' : 'public'
}

function Header() {
  const { pathname } = useLocation()
  const variant = getHeaderVariant(pathname)

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__brand" aria-label="ChessForge - главная">
          <img
            className="header__logo"
            src="/light_logo.svg"
            alt=""
          />
          <span className="header__brand-name">ChessForge</span>
        </Link>

        {variant === 'auth' ? (
          <div className="header__actions">
            <Link className="header__link" to="/login">
              Войти
            </Link>
            <Link className="header__button" to="/register">
              Регистрация
            </Link>
          </div>
        ) : variant === 'public' ? (
          <>
            <nav className="header__nav" aria-label="Основная навигация">
              <a className="header__link" href="/#features">Возможности</a>
              <a className="header__link" href="/#about">О проекте</a>
            </nav>

            <div className="header__actions">
              <Link className="header__link" to="/login">Войти</Link>
              <Link className="header__button" to="/register">Регистрация</Link>
            </div>
          </>
        ) : (
          <nav
            className="header__nav header__nav--app"
            aria-label="Навигация приложения"
          >
            {appRoutes.map(({ path, label }) => {
              const isActive =
                pathname === path || pathname.startsWith(`${path}/`)

              return (
                <Link
                  key={path}
                  className={`header__link${isActive ? ' header__link--active' : ''}`}
                  to={path}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
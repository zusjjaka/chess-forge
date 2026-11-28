
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import PasswordInput from '../../components/Password/PasswordInput'
import './LoginPage.css'
import type { TokenResponse } from '../../contexts/AuthContext'

function getErrorMessage(data: unknown): string {
  if (
    typeof data === 'object' &&
    data !== null &&
    'detail' in data
  ) {
    const detail = data.detail

    if (typeof detail === 'string') {
      return detail
    }
  }

  return 'Не удалось войти. Проверьте данные и попробуйте снова.'
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { accessToken, isInitializing, setTokens } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isInitializing && accessToken) {
      navigate('/profile', { replace: true })
    }
  }, [accessToken, isInitializing, navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null)
        setError(getErrorMessage(data))
        return
      }

      const data: TokenResponse = await response.json()

      setTokens(data)
      navigate('/profile', { replace: true })
    } catch {
      setError(
        'Не удалось подключиться к серверу. Проверьте соединение и попробуйте снова.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isInitializing || accessToken) {
    return (
      <div className="login-page">
        <Header />
        <main className="login-page__main">
          <p className="login-page__loading">Загрузка...</p>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="login-page">
      <Header />

      <main className="login-page__main">
        <section className="login-card">
          <div className="login-card__heading">
            <span className="login-card__eyebrow">CHESSFORGE</span>
            <h1>С возвращением</h1>
            <p>Войдите, чтобы продолжить изучение дебютов</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="login-form__field">
              <span>Электронная почта</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={isSubmitting}
              />
            </label>

            <div className="login-form__password">
              <PasswordInput
                label="Пароль"
                name="password"
                autoComplete="current-password"
                placeholder="Введите пароль"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={isSubmitting}
              />

              <Link
                className="login-form__forgot"
                to="/password-reset"
              >
                Забыли пароль?
              </Link>
            </div>

            {error && (
              <p className="login-form__error" role="alert">
                {error}
              </p>
            )}

            <button
              className="login-form__submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Входим...' : 'Войти'}
            </button>
          </form>

          <div className="login-card__footer">
            <span>Ещё нет аккаунта?</span>
            <Link to="/register">Зарегистрироваться</Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

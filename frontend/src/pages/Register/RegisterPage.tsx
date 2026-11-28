
import { useState, type FormEventHandler } from 'react'
import { Link, useNavigate } from 'react-router'
import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import { useAuth } from '../../contexts/AuthContext'
import './RegisterPage.css'

interface TokenResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

function isTokenResponse(data: unknown): data is TokenResponse {
  if (typeof data !== 'object' || data === null) {
    return false
  }

  return (
    'access_token' in data &&
    typeof data.access_token === 'string' &&
    'token_type' in data &&
    data.token_type === 'bearer' &&
    'expires_in' in data &&
    typeof data.expires_in === 'number'
  )
}

function getApiError(data: unknown): string {
  if (typeof data === 'object' && data !== null && 'detail' in data) {
    const { detail } = data

    if (typeof detail === 'string') {
      return detail
    }

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => {
          if (
            typeof item === 'object' &&
            item !== null &&
            'msg' in item &&
            typeof item.msg === 'string'
          ) {
            return item.msg
          }

          return null
        })
        .filter((message): message is string => message !== null)

      if (messages.length > 0) {
        return messages.join(' ')
      }
    }
  }

  return 'Не удалось зарегистрироваться. Попробуй ещё раз.'
}

function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()
  const { setTokens } = useAuth()

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Пароль должен содержать минимум 8 символов.')
      return
    }

    if (password !== confirmPassword) {
      setError('Пароли не совпадают.')
      return
    }

    if (!termsAccepted || !privacyAccepted) {
      setError('Необходимо принять оба документа.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password,
          password_repeat: confirmPassword,
        }),
      })

      const data: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        if (response.status === 409) {
          setError('Пользователь с такой почтой уже существует.')
        } else if (response.status >= 500) {
          setError('Внутренняя ошибка сервера. Попробуй позже.')
        } else {
          setError(getApiError(data))
        }

        return
      }

      if (!isTokenResponse(data)) {
        setError('Сервер вернул некорректный ответ.')
        return
      }

      setTokens(data)

      navigate('/verify-email', {
        state: { email },
      })
    } catch {
      setError(
        'Не удалось подключиться к серверу. Проверь подключение и попробуй ещё раз.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="register-page">
      <Header />

      <main className="register">
        <div className="register__container">
          <section className="register-card">
            <div className="register-card__heading">
              <span className="register-card__eyebrow">CHESSFORGE</span>
              <h1>Создай аккаунт</h1>
              <p>
                Начни выстраивать свой дебютный репертуар и отслеживать
                прогресс.
              </p>
            </div>

            <form className="register-form" onSubmit={handleSubmit}>
              <div className="register-form__field">
                <label htmlFor="register-email">Почта</label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="register-form__field">
                <label htmlFor="register-password">Пароль</label>

                <div className="register-form__password">
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Введи пароль"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                  />

                  <button
                    className="register-form__password-toggle"
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? 'Скрыть пароль' : 'Показать пароль'
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.2-2.4 3.3" />
                        <path d="M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.5 4.5 7 9.5 7 1.1 0 2.1-.2 3-.6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                <p className="register-form__hint">
                  Минимум 8 символов. Рекомендуется сочетать заглавные и
                  строчные буквы, цифры и специальные символы.
                </p>
              </div>

              <div className="register-form__field">
                <label htmlFor="register-confirm-password">
                  Повтори пароль
                </label>

                <div className="register-form__password">
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Повтори пароль"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    minLength={8}
                    required
                  />

                  <button
                    className="register-form__password-toggle"
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    aria-label={
                      showConfirmPassword
                        ? 'Скрыть пароль'
                        : 'Показать пароль'
                    }
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.2-2.4 3.3" />
                        <path d="M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.5 4.5 7 9.5 7 1.1 0 2.1-.2 3-.6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="register-form__agreements">
                <label className="register-form__agreement">
                  <input
                    type="checkbox"
                    name="termsAccepted"
                    checked={termsAccepted}
                    onChange={(event) =>
                      setTermsAccepted(event.target.checked)
                    }
                    required
                  />
                  <span>
                    Я принимаю{' '}
                    <Link to="/terms">условия использования</Link>.
                  </span>
                </label>

                <label className="register-form__agreement">
                  <input
                    type="checkbox"
                    name="privacyAccepted"
                    checked={privacyAccepted}
                    onChange={(event) =>
                      setPrivacyAccepted(event.target.checked)
                    }
                    required
                  />
                  <span>
                    Я согласен с{' '}
                    <Link to="/privacy">
                      политикой конфиденциальности
                    </Link>.
                  </span>
                </label>
              </div>

              {error && (
                <p
                  className="register-form__feedback register-form__feedback--error"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <button
                className="register-form__submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Регистрация...' : 'Создать аккаунт'}
              </button>
            </form>

            <p className="register-card__login">
              Уже есть аккаунт? <Link to="/login">Войти</Link>
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default RegisterPage

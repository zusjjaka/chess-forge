
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import PasswordInput from '../../components/Password/PasswordInput'
import './PasswordResetPage.css'

type ResetStep = 'request' | 'confirm' | 'success'

function getErrorMessage(data: unknown): string {
  if (typeof data === 'object' && data !== null && 'detail' in data) {
    const detail = data.detail

    if (typeof detail === 'string') {
      return detail
    }
  }

  return 'Не удалось выполнить запрос. Попробуйте ещё раз.'
}

export default function PasswordResetPage() {
  const navigate = useNavigate()

  const [step, setStep] = useState<ResetStep>('request')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [passwordRepeat, setPasswordRepeat] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleRequestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/v1/auth/password/reset/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      })

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null)
        setError(getErrorMessage(data))
        return
      }

      setStep('confirm')
    } catch {
      setError(
        'Не удалось подключиться к серверу. Проверьте соединение и попробуйте снова.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleConfirmReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    if (password !== passwordRepeat) {
      setError('Пароли не совпадают.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/v1/auth/password/reset/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          password,
          password_repeat: passwordRepeat,
        }),
      })

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null)
        setError(getErrorMessage(data))
        return
      }

      setStep('success')
    } catch {
      setError(
        'Не удалось подключиться к серверу. Проверьте соединение и попробуйте снова.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="password-reset-page">
      <Header />

      <main className="password-reset-page__main">
        <section className="password-reset-card">
          <div className="password-reset-card__heading">
            <span className="password-reset-card__eyebrow">CHESSFORGE</span>

            {step === 'request' && (
              <>
                <h1>Восстановление пароля</h1>
                <p>
                  Укажите электронную почту, связанную с аккаунтом. Мы
                  отправим на неё код для сброса пароля.
                </p>
              </>
            )}

            {step === 'confirm' && (
              <>
                <h1>Создайте новый пароль</h1>
                <p>
                  Введите код из письма и придумайте новый пароль для аккаунта.
                </p>
              </>
            )}

            {step === 'success' && (
              <>
                <h1>Пароль изменён</h1>
                <p>
                  Теперь вы можете войти в аккаунт, используя новый пароль.
                </p>
              </>
            )}
          </div>

          {step === 'request' && (
            <form
              className="password-reset-form"
              onSubmit={handleRequestCode}
            >
              <label className="password-reset-form__field">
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

              {error && (
                <p className="password-reset-form__error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="password-reset-form__submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Отправляем...' : 'Отправить код'}
              </button>
            </form>
          )}

          {step === 'confirm' && (
            <form
              className="password-reset-form"
              onSubmit={handleConfirmReset}
            >
              <div className="password-reset-form__email">
                Код отправлен на <strong>{email}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep('request')
                  }}
                  disabled={isSubmitting}
                >
                  Изменить почту
                </button>
              </div>

              <label className="password-reset-form__field">
                <span>Код из письма</span>
                <input
                  type="text"
                  name="code"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  placeholder="Введите код"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </label>

              <PasswordInput
                label="Новый пароль"
                name="password"
                autoComplete="new-password"
                placeholder="Введите новый пароль"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={isSubmitting}
              />

              <PasswordInput
                label="Повторите новый пароль"
                name="password_repeat"
                autoComplete="new-password"
                placeholder="Повторите пароль"
                value={passwordRepeat}
                onChange={(event) => setPasswordRepeat(event.target.value)}
                required
                disabled={isSubmitting}
              />

              {error && (
                <p className="password-reset-form__error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="password-reset-form__submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Сохраняем...' : 'Сбросить пароль'}
              </button>
            </form>
          )}

          {step === 'success' && (
            <button
              className="password-reset-form__submit"
              type="button"
              onClick={() => navigate('/login', { replace: true })}
            >
              Перейти ко входу
            </button>
          )}

          {step !== 'success' && (
            <div className="password-reset-card__footer">
              <Link to="/login">Вернуться ко входу</Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}

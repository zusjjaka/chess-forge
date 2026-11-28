import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { apiFetch } from '../../api/client'
import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import './VerifyEmailPage.css'

function VerifyEmailPage() {
  const navigate = useNavigate()

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!/^\d{6}$/.test(code)) {
      setError('Введите шестизначный код подтверждения.')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      const response = await apiFetch('/email/approval', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      })

      if (!response.ok) {
        let message =
          'Не удалось подтвердить почту. Проверьте код и попробуйте снова.'

        try {
          const data: { detail?: string | { msg?: string }[] } =
            await response.json()

          if (typeof data.detail === 'string') {
            message = data.detail
          } else if (Array.isArray(data.detail)) {
            message = data.detail
              .map((item) => item.msg)
              .filter(Boolean)
              .join(' ')
          }
        } catch {
          // Ответ может не содержать JSON.
        }

        setError(message)
        return
      }

      // Endpoint возвращает 204 No Content.
      navigate('/profile', { replace: true })
    } catch {
      setError('Не удалось связаться с сервером. Попробуйте позже.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="verify-email-page">
      <Header />

      <main className="verify-email">
        <div className="verify-email__card">
          <span className="verify-email__eyebrow">CHESSFORGE</span>

          <div className="verify-email__icon" aria-hidden="true">
            @
          </div>

          <h1 className="verify-email__title">Подтвердите почту</h1>

          <p className="verify-email__description">
            Введите шестизначный код, отправленный на вашу электронную почту.
          </p>

          <form className="verify-email__form" onSubmit={handleSubmit}>
            <label
              className="verify-email__label"
              htmlFor="verification-code"
            >
              Код подтверждения
            </label>

            <input
              id="verification-code"
              className="verify-email__input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                setError('')
              }}
              disabled={isLoading}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'verify-email-error' : undefined}
              required
            />

            {error && (
              <p
                className="verify-email__error"
                id="verify-email-error"
                role="alert"
              >
                {error}
              </p>
            )}

            <button
              className="button button--primary verify-email__submit"
              type="submit"
              disabled={isLoading || code.length !== 6}
            >
              {isLoading ? 'Проверка...' : 'Подтвердить почту'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default VerifyEmailPage

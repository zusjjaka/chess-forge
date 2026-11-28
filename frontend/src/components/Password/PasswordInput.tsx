import { useState, type InputHTMLAttributes } from 'react'
import './PasswordInput.css'

type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> & {
  label: string
}

function PasswordInput({
  label,
  id,
  className,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)
  const inputId = id ?? `password-${label.toLowerCase().replace(/\W+/g, '-')}`

  return (
    <label className="password-field">
      <span className="password-field__label">{label}</span>

      <span className="password-field__control">
        <input
          {...props}
          id={inputId}
          className={['password-field__input', className]
            .filter(Boolean)
            .join(' ')}
          type={isVisible ? 'text' : 'password'}
        />

        <button
          className="password-field__toggle"
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? 'Скрыть пароль' : 'Показать пароль'}
          aria-pressed={isVisible}
        >
          {isVisible ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 3l18 18" />
              <path d="M10.6 10.6a2 2 0 002.8 2.8" />
              <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a14.8 14.8 0 01-3.1 3.8" />
              <path d="M6.2 6.2C3.9 7.7 2 12 2 12s3.5 7 10 7a10 10 0 004-.8" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </span>
    </label>
  )
}

export default PasswordInput

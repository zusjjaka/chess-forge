
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { clearAccessToken } from '../../api/tokenStorage'
import {
  changePassword,
  confirmEmailChange,
  deleteAccount,
  getProfile,
  logoutAll,
  requestEmailChange,
  updateProfile,
  type ProfileUpdate,
  type UserProfile,
} from '../../api/profile'
import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import PasswordInput from '../../components/Password/PasswordInput'
import './ProfilePage.css'

type ProfileForm = ProfileUpdate

function toForm(profile: UserProfile): ProfileForm {
  return {
    display_name: profile.display_name,
    gender: profile.gender,
    country: profile.country,
    birth_date: profile.birth_date,
    bio: profile.bio,
    telegram_alias: profile.telegram_alias,
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Произошла непредвиденная ошибка.'
}

function isUnauthorized(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false
  }

  const value = error as {
    status?: unknown
    statusCode?: unknown
    response?: { status?: unknown }
    message?: unknown
  }

  if (
    value.status === 401 ||
    value.statusCode === 401 ||
    value.response?.status === 401
  ) {
    return true
  }

  return (
    typeof value.message === 'string' &&
    /\b401\b/.test(value.message)
  )
}

function getInitials(name: string | null | undefined): string {
  const normalized = name?.trim()

  if (!normalized) {
    return 'CF'
  }

  return normalized
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function getGenderLabel(gender: UserProfile['gender']): string {
  if (gender === 'M') return 'Мужской'
  if (gender === 'F') return 'Женский'
  return ''
}

function formatDate(value: string | null | undefined): string {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ProfilePage() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [form, setForm] = useState<ProfileForm | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordRepeat, setNewPasswordRepeat] = useState('')

  const [newEmail, setNewEmail] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [emailCode, setEmailCode] = useState('')
  const [awaitingEmailCode, setAwaitingEmailCode] = useState(false)

  const [deletePassword, setDeletePassword] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  function handleRequestError(err: unknown) {
    if (isUnauthorized(err)) {
      clearAccessToken()
      navigate('/login', { replace: true })
      return
    }

    setError(getErrorMessage(err))
  }

  async function loadProfile() {
    setError('')
    setIsLoading(true)

    try {
      const data = await getProfile()
      setProfile(data)
      setForm(toForm(data))
    } catch (err) {
      handleRequestError(err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadProfile()
  }, [])

  function updateField<K extends keyof ProfileForm>(
    field: K,
    value: ProfileForm[K],
  ) {
    setForm((previous) =>
      previous ? { ...previous, [field]: value } : previous,
    )
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return

    setError('')
    setNotice('')
    setIsSaving(true)

    try {
      const updated = await updateProfile(form)
      setProfile(updated)
      setForm(toForm(updated))
      setEditing(false)
      setNotice('Изменения профиля сохранены.')
    } catch (err) {
      handleRequestError(err)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (newPassword !== newPasswordRepeat) {
      setError('Новые пароли не совпадают.')
      return
    }

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        new_password_repeat: newPasswordRepeat,
      })

      setCurrentPassword('')
      setNewPassword('')
      setNewPasswordRepeat('')
      setNotice('Пароль успешно изменён.')
    } catch (err) {
      handleRequestError(err)
    }
  }

  async function handleRequestEmailChange(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError('')
    setNotice('')

    try {
      await requestEmailChange({
        new_email: newEmail,
        password: emailPassword,
      })

      setAwaitingEmailCode(true)
      setEmailPassword('')
      setNotice('Код подтверждения отправлен на новый адрес.')
    } catch (err) {
      handleRequestError(err)
    }
  }

  async function handleConfirmEmailChange(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError('')
    setNotice('')

    try {
      await confirmEmailChange({ code: emailCode })
      setEmailCode('')
      setNewEmail('')
      setAwaitingEmailCode(false)
      await loadProfile()
      setNotice('Адрес электронной почты изменён.')
    } catch (err) {
      handleRequestError(err)
    }
  }

  async function handleLogout() {
    setError('')

    try {
      await logout()
    } catch {
      // Даже если сервер недоступен, завершаем локальную сессию.
    } finally {
      clearAccessToken()
      navigate('/login', { replace: true })
    }
  }

  async function handleLogoutAll() {
    if (
      !window.confirm(
        'Завершить все активные сессии? На этом устройстве потребуется войти заново.',
      )
    ) {
      return
    }

    setError('')

    try {
      await logoutAll()
      clearAccessToken()
      navigate('/login', { replace: true })
    } catch (err) {
      handleRequestError(err)
    }
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      !window.confirm(
        'Аккаунт будет удалён. Это действие нельзя отменить. Продолжить?',
      )
    ) {
      return
    }

    setError('')
    setIsDeleting(true)

    try {
      await deleteAccount({ password: deletePassword })
      clearAccessToken()
      navigate('/', { replace: true })
    } catch (err) {
      handleRequestError(err)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="profile-page">
        <Header />
        <main className="profile-page__main">
          <div className="profile-loading">
            <span className="profile-loading__mark">CF</span>
            <p>Загрузка профиля...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!profile || !form) {
    return (
      <div className="profile-page">
        <Header />
        <main className="profile-page__main">
          <section className="profile-card profile-card--empty">
            <span className="profile-page__eyebrow">CHESSFORGE</span>
            <h1>Не удалось загрузить профиль</h1>
            {error && (
              <p className="profile-message profile-message--error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button--primary"
              type="button"
              onClick={() => void loadProfile()}
            >
              Повторить
            </button>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  const displayName = profile.display_name?.trim() || 'Игрок ChessForge'
  const genderLabel = getGenderLabel(profile.gender)
  const joinedDate = formatDate(profile.created_at)

  return (
    <div className="profile-page">
      <Header />

      <main className="profile-page__main">
        <div className="profile-page__heading">
          <span className="profile-page__eyebrow">CHESSFORGE / PLAYER</span>
          <h1>Профиль игрока</h1>
          <p>Шахматный путь начинается с собственного репертуара.</p>
        </div>

        {error && (
          <p className="profile-message profile-message--error" role="alert">
            {error}
          </p>
        )}

        {notice && (
          <p className="profile-message profile-message--success" role="status">
            {notice}
          </p>
        )}

        <section className="player-card">
          <div className="player-card__top">
            <div className="player-card__identity">
              <div className="player-avatar" aria-hidden="true">
                {getInitials(profile.display_name)}
              </div>

              <div className="player-card__name">
                <span className="player-card__eyebrow">ИГРОК CHESSFORGE</span>
                <h2>{displayName}</h2>
                {joinedDate && (
                  <p className="player-card__joined">
                    На ChessForge с {joinedDate}
                  </p>
                )}
              </div>
            </div>

            {!editing && (
              <button
                className="button button--secondary player-card__edit"
                type="button"
                onClick={() => {
                  setForm(toForm(profile))
                  setEditing(true)
                  setError('')
                  setNotice('')
                }}
              >
                Редактировать профиль
              </button>
            )}
          </div>

          <div className="player-card__divider" />

          <div className="player-card__details">
            <div className="player-detail">
              <span className="player-detail__label">Страна</span>
              <strong>
                {profile.country || 'Не указана'}
              </strong>
            </div>

            <div className="player-detail">
              <span className="player-detail__label">Пол</span>
              <strong>{genderLabel || 'Не указан'}</strong>
            </div>
          </div>

          <div className="player-card__bio">
            <span className="player-detail__label">Об игроке</span>
            <p>
              {profile.bio?.trim() ||
                'Этот игрок пока ничего не рассказал о себе.'}
            </p>
          </div>

          {editing && (
            <form
              className="profile-editor"
              onSubmit={handleSaveProfile}
            >
              <div className="profile-editor__heading">
                <div>
                  <h3>Редактирование профиля</h3>
                  <p>Расскажите другим игрокам немного о себе.</p>
                </div>
              </div>

              <div className="profile-form__grid">
                <label className="profile-field">
                  <span>Отображаемое имя</span>
                  <input
                    value={form.display_name ?? ''}
                    onChange={(event) =>
                      updateField('display_name', event.target.value)
                    }
                    minLength={1}
                    maxLength={25}
                    disabled={isSaving}
                    placeholder="Как к вам обращаться"
                  />
                </label>

                <label className="profile-field">
                  <span>Страна (ISO-код)</span>
                  <input
                    value={form.country ?? ''}
                    onChange={(event) =>
                      updateField(
                        'country',
                        event.target.value.toUpperCase().slice(0, 2),
                      )
                    }
                    pattern="[A-Z]{2}"
                    maxLength={2}
                    disabled={isSaving}
                    placeholder="KZ"
                  />
                </label>

                <label className="profile-field">
                  <span>Пол</span>
                  <select
                    value={form.gender ?? ''}
                    onChange={(event) =>
                      updateField(
                        'gender',
                        (event.target.value || null) as ProfileForm['gender'],
                      )
                    }
                    disabled={isSaving}
                  >
                    <option value="">Не указан</option>
                    <option value="M">Мужской</option>
                    <option value="F">Женский</option>
                  </select>
                </label>

                <label className="profile-field">
                  <span>Дата рождения</span>
                  <input
                    type="date"
                    value={form.birth_date ?? ''}
                    onChange={(event) =>
                      updateField('birth_date', event.target.value || null)
                    }
                    disabled={isSaving}
                  />
                  <small>Не отображается в карточке игрока.</small>
                </label>

                <label className="profile-field">
                  <span>Telegram username</span>
                  <input
                    value={form.telegram_alias ?? ''}
                    onChange={(event) =>
                      updateField(
                        'telegram_alias',
                        event.target.value || null,
                      )
                    }
                    minLength={5}
                    maxLength={32}
                    pattern="[A-Za-z][A-Za-z0-9_]{4,31}"
                    disabled={isSaving}
                    placeholder="username"
                  />
                  <small>Не отображается в карточке игрока.</small>
                </label>

                <label className="profile-field profile-field--wide">
                  <span>О себе</span>
                  <textarea
                    value={form.bio ?? ''}
                    onChange={(event) =>
                      updateField('bio', event.target.value || null)
                    }
                    maxLength={75}
                    rows={3}
                    disabled={isSaving}
                    placeholder="Расскажите о своих шахматных интересах"
                  />
                  <small>{(form.bio ?? '').length}/75</small>
                </label>
              </div>

              <div className="profile-form__actions">
                <button
                  className="button button--primary"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
                </button>
                <button
                  className="button button--secondary"
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    setForm(toForm(profile))
                    setEditing(false)
                    setError('')
                  }}
                >
                  Отмена
                </button>
              </div>
            </form>
          )}
        </section>

        <details className="profile-settings">
          <summary className="profile-settings__summary">
            <span className="profile-settings__icon" aria-hidden="true">
              ⚙
            </span>
            <span className="profile-settings__text">
              <strong>Настройки аккаунта</strong>
              <span>Безопасность, электронная почта и управление сессиями</span>
            </span>
            <span className="profile-settings__chevron" aria-hidden="true">
              +
            </span>
          </summary>

          <div className="profile-settings__content">
            <section className="profile-card">
              <div className="profile-card__heading">
                <div>
                  <h2>Смена пароля</h2>
                  <p>Используйте текущий пароль для подтверждения изменений.</p>
                </div>
              </div>

              <form className="profile-form" onSubmit={handleChangePassword}>
                <label className="profile-field">
                  <PasswordInput
                    label="Текущий пароль"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                  />
                </label>

                <div className="profile-form__grid">
                  <label className="profile-field">
                    <PasswordInput
                      label="Новый пароль"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      required
                    />
                  </label>

                  <label className="profile-field">
                    <PasswordInput
                      label="Повторите новый пароль"
                      autoComplete="new-password"
                      value={newPasswordRepeat}
                      onChange={(event) =>
                        setNewPasswordRepeat(event.target.value)
                      }
                      required
                    />
                  </label>
                </div>

                <div className="profile-form__actions">
                  <button className="button button--primary" type="submit">
                    Изменить пароль
                  </button>
                </div>
              </form>
            </section>

            <section className="profile-card">
              <div className="profile-card__heading">
                <div>
                  <h2>Электронная почта</h2>
                  <p>Текущий адрес используется для входа в аккаунт.</p>
                </div>
              </div>

              <div className="profile-readonly">
                <div className="profile-readonly__item">
                  <span>Текущий email</span>
                  <strong>{profile.email}</strong>
                </div>
              </div>

              {!awaitingEmailCode ? (
                <form
                  className="profile-form"
                  onSubmit={handleRequestEmailChange}
                >
                  <label className="profile-field">
                    <span>Новый email</span>
                    <input
                      type="email"
                      autoComplete="email"
                      value={newEmail}
                      onChange={(event) => setNewEmail(event.target.value)}
                      required
                    />
                  </label>

                  <label className="profile-field">
                    <PasswordInput
                      label="Текущий пароль"
                      autoComplete="current-password"
                      value={emailPassword}
                      onChange={(event) => setEmailPassword(event.target.value)}
                      required
                    />
                  </label>

                  <div className="profile-form__actions">
                    <button className="button button--primary" type="submit">
                      Отправить код
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  className="profile-form"
                  onSubmit={handleConfirmEmailChange}
                >
                  <p className="profile-inline-note">
                    Код отправлен на адрес <strong>{newEmail}</strong>.
                  </p>

                  <label className="profile-field">
                    <span>Код подтверждения</span>
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={emailCode}
                      onChange={(event) =>
                        setEmailCode(
                          event.target.value.replace(/\D/g, '').slice(0, 6),
                        )
                      }
                      required
                    />
                  </label>

                  <div className="profile-form__actions">
                    <button
                      className="button button--primary"
                      type="submit"
                      disabled={!/^\d{6}$/.test(emailCode)}
                    >
                      Подтвердить email
                    </button>
                    <button
                      className="button button--secondary"
                      type="button"
                      onClick={() => {
                        setAwaitingEmailCode(false)
                        setEmailCode('')
                        setError('')
                      }}
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              )}
            </section>

            <section className="profile-card">
              <div className="profile-card__heading">
                <div>
                  <h2>Активные сессии</h2>
                  <p>Завершите текущую сессию или выйдите на всех устройствах.</p>
                </div>
              </div>

              <div className="profile-form__actions">
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => void handleLogout()}
                >
                  Выйти из аккаунта
                </button>

                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => void handleLogoutAll()}
                >
                  Выйти со всех устройств
                </button>
              </div>

              <p className="profile-hint">
                Отдельные access-токены могут оставаться действительными до
                истечения срока их действия.
              </p>
            </section>

            <section className="profile-card profile-card--danger">
              <div className="profile-card__heading">
                <div>
                  <h2>Удаление аккаунта</h2>
                  <p>
                    Это действие необратимо. Для подтверждения потребуется
                    ввести пароль.
                  </p>
                </div>
              </div>

              <form className="profile-form" onSubmit={handleDeleteAccount}>
                <label className="profile-field">
                  <PasswordInput
                    label="Пароль"
                    autoComplete="current-password"
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                    required
                  />
                </label>

                <div className="profile-form__actions">
                  <button
                    className="button button--danger"
                    type="submit"
                    disabled={isDeleting}
                  >
                    {isDeleting ? 'Удаление...' : 'Удалить аккаунт'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </details>
      </main>

      <Footer />
    </div>
  )
}

export default ProfilePage

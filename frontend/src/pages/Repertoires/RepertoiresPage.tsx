
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import {
  createRepertoire,
  deleteRepertoire,
  getRepertoires,
  updateRepertoire,
  type Repertoire,
  type RepertoireListResponse,
} from '../../api/repertoires'
import './RepertoiresPage.css'

type RepertoireSide = 'white' | 'black'

interface RepertoireForm {
  name: string
  description: string
  side: RepertoireSide
}

const INITIAL_FORM: RepertoireForm = {
  name: '',
  description: '',
  side: 'white',
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Произошла непредвиденная ошибка.'
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Неизвестно'
  }

  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function BookOpenIcon() {
  return (
    <svg
      className="repertoire-card__icon-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 7.5C10.2 5.9 7.5 5 3.5 5v13c4 0 6.7.9 8.5 2.5" />
      <path d="M12 7.5C13.8 5.9 16.5 5 20.5 5v13c-4 0-6.7.9-8.5 2.5" />
      <path d="M12 7.5v13" />
      <path d="M6.5 9c1.5.1 2.7.5 3.7 1.1" />
      <path d="M17.5 9c-1.5.1-2.7.5-3.7 1.1" />
      <path d="M6.5 12c1.5.1 2.7.5 3.7 1.1" />
      <path d="M17.5 12c-1.5.1-2.7.5-3.7 1.1" />
    </svg>
  )
}

function RepertoiresPage() {
  const [repertoires, setRepertoires] = useState<Repertoire[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRepertoire, setSelectedRepertoire] =
    useState<Repertoire | null>(null)
  const [form, setForm] = useState<RepertoireForm>(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const loadRepertoires = useCallback(async (requestedPage: number) => {
    setIsLoading(true)
    setError('')

    try {
      const data: RepertoireListResponse =
        await getRepertoires(requestedPage)

      setRepertoires(data.items)
      setPage(data.page)
      setPages(Math.max(1, data.pages))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRepertoires(page)
  }, [loadRepertoires, page])

  function openCreateModal() {
    setSelectedRepertoire(null)
    setForm(INITIAL_FORM)
    setFormError('')
    setError('')
    setIsModalOpen(true)
  }

  function openEditModal(repertoire: Repertoire) {
    setSelectedRepertoire(repertoire)
    setForm({
      name: repertoire.name,
      description: repertoire.description ?? '',
      side: repertoire.side,
    })
    setFormError('')
    setError('')
    setIsModalOpen(true)
  }

  function closeModal() {
    if (isSaving) return

    setIsModalOpen(false)
    setSelectedRepertoire(null)
    setForm(INITIAL_FORM)
    setFormError('')
  }

  function updateFormField<K extends keyof RepertoireForm>(
    field: K,
    value: RepertoireForm[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const name = form.name.trim()
    const description = form.description.trim()

    if (!name) {
      setFormError('Введите название репертуара.')
      return
    }

    if (name.length > 40) {
      setFormError('Название не должно превышать 40 символов.')
      return
    }

    setIsSaving(true)
    setFormError('')
    setError('')
    setNotice('')

    try {
      if (selectedRepertoire) {
        await updateRepertoire(selectedRepertoire.id, {
          name,
          description,
        })

        setNotice('Репертуар обновлён.')
      } else {
        await createRepertoire({
          name,
          description,
          side: form.side,
        })

        setNotice('Репертуар создан.')
      }

      setIsModalOpen(false)
      setSelectedRepertoire(null)
      setForm(INITIAL_FORM)

      if (page !== 1) {
        setPage(1)
      } else {
        await loadRepertoires(1)
      }
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(repertoire: Repertoire) {
    const confirmed = window.confirm(
      `Удалить репертуар «${repertoire.name}»? Это действие нельзя отменить.`,
    )

    if (!confirmed) return

    setError('')
    setNotice('')

    try {
      await deleteRepertoire(repertoire.id)

      setNotice('Репертуар удалён.')

      const targetPage =
        repertoires.length === 1 && page > 1
          ? page - 1
          : page

      if (targetPage !== page) {
        setPage(targetPage)
      } else {
        await loadRepertoires(targetPage)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  function handleOpen(repertoire: Repertoire) {
    window.location.href = `/repertoires/${repertoire.id}`
  }

  return (
    <div className="repertoires-page">
      <Header />

      <main className="repertoires-page__main">
        <section className="repertoires-heading">
          <div className="repertoires-heading__content">
            <span className="repertoires-heading__eyebrow">
              CHESSFORGE
            </span>

            <h1>Мои репертуары</h1>

            <p>
              Управляйте дебютами и готовьте варианты к тренировкам.
            </p>
          </div>

          <button
            className="repertoires-button repertoires-button--primary"
            type="button"
            onClick={openCreateModal}
          >
            <span aria-hidden="true">+</span>
            Создать репертуар
          </button>
        </section>

        {error && (
          <div className="repertoires-message repertoires-message--error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadRepertoires(page)}
            >
              Повторить
            </button>
          </div>
        )}

        {notice && !error && (
          <div className="repertoires-message repertoires-message--success" role="status">
            {notice}
          </div>
        )}

        {isLoading ? (
          <div className="repertoires-state">
            <span className="repertoires-state__spinner" aria-hidden="true" />
            <p>Загрузка репертуаров...</p>
          </div>
        ) : repertoires.length === 0 && !error ? (
          <section className="repertoires-empty">
            <div className="repertoires-empty__icon" aria-hidden="true">
              <BookOpenIcon />
            </div>

            <h2>Пока здесь пусто</h2>

            <p>
              Создайте первый репертуар, чтобы начать собирать
              дебютные варианты.
            </p>

            <button
              className="repertoires-button repertoires-button--primary"
              type="button"
              onClick={openCreateModal}
            >
              Создать репертуар
            </button>
          </section>
        ) : (
          <>
            <div className="repertoires-grid">
              {repertoires.map((repertoire) => (
                <article
                  className="repertoire-card"
                  key={repertoire.id}
                >
                  <div className="repertoire-card__top">
                    <div className="repertoire-card__icon">
                      <BookOpenIcon />
                    </div>

                    <span
                      className={
                        `repertoire-card__side-label ` +
                        `repertoire-card__side-label--${repertoire.side}`
                      }
                    >
                      <span
                        className="repertoire-card__side-dot"
                        aria-hidden="true"
                      />
                      {repertoire.side === 'white'
                        ? 'За белых'
                        : 'За чёрных'}
                    </span>
                  </div>

                  <div className="repertoire-card__body">
                    <h2 className="repertoire-card__title">
                      {repertoire.name}
                    </h2>

                    <p className="repertoire-card__description">
                      {repertoire.description?.trim() ||
                        'Описание не добавлено.'}
                    </p>
                  </div>

                  <div className="repertoire-card__meta">
                    <span>Ревизия {repertoire.revision}</span>
                    <span>
                      Обновлён {formatDate(repertoire.updated_at)}
                    </span>
                  </div>

                  <div className="repertoire-card__actions">
                    <button
                      className="repertoires-button repertoires-button--primary"
                      type="button"
                      onClick={() => handleOpen(repertoire)}
                    >
                      Открыть
                    </button>

                    <button
                      className="repertoires-button repertoires-button--secondary"
                      type="button"
                      onClick={() => openEditModal(repertoire)}
                    >
                      Изменить
                    </button>

                    <button
                      className="repertoires-button repertoires-button--icon"
                      type="button"
                      aria-label={`Удалить репертуар ${repertoire.name}`}
                      title="Удалить"
                      onClick={() => void handleDelete(repertoire)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="m19 6-1 14H6L5 6" />
                        <path d="M10 10v6M14 10v6" />
                      </svg>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {pages > 1 && (
              <nav
                className="repertoires-pagination"
                aria-label="Страницы репертуаров"
              >
                <button
                  className="repertoires-button repertoires-button--secondary"
                  type="button"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((previous) => previous - 1)}
                >
                  Назад
                </button>

                <span className="repertoires-pagination__status">
                  Страница {page} из {pages}
                </span>

                <button
                  className="repertoires-button repertoires-button--secondary"
                  type="button"
                  disabled={page >= pages || isLoading}
                  onClick={() => setPage((previous) => previous + 1)}
                >
                  Далее
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      {isModalOpen && (
        <div
          className="repertoire-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >
          <section
            className="repertoire-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="repertoire-modal-title"
          >
            <div className="repertoire-modal__heading">
              <div>
                <span className="repertoire-modal__eyebrow">
                  РЕПЕРТУАР
                </span>

                <h2 id="repertoire-modal-title">
                  {selectedRepertoire
                    ? 'Изменить репертуар'
                    : 'Новый репертуар'}
                </h2>
              </div>

              <button
                className="repertoire-modal__close"
                type="button"
                aria-label="Закрыть"
                disabled={isSaving}
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            <form
              className="repertoire-form"
              onSubmit={handleSubmit}
            >
              <label className="repertoire-form__field">
                <span>Название</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateFormField('name', event.target.value)
                  }
                  minLength={1}
                  maxLength={40}
                  placeholder="Например, Сицилианская защита"
                  autoFocus
                  required
                  disabled={isSaving}
                />
                <span className="repertoire-form__hint">
                  До 40 символов
                </span>
              </label>

              <label className="repertoire-form__field">
                <span>Описание</span>
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateFormField('description', event.target.value)
                  }
                  rows={3}
                  placeholder="Краткое описание репертуара"
                  disabled={isSaving}
                />
              </label>

              {!selectedRepertoire ? (
                <fieldset className="repertoire-form__side">
                  <legend>Сторона</legend>

                  <div className="repertoire-form__side-options">
                    <label
                      className={
                        `repertoire-form__side-option ` +
                        (form.side === 'white'
                          ? 'repertoire-form__side-option--selected'
                          : '')
                      }
                    >
                      <input
                        type="radio"
                        name="repertoire-side"
                        value="white"
                        checked={form.side === 'white'}
                        onChange={() =>
                          updateFormField('side', 'white')
                        }
                        disabled={isSaving}
                      />

                      <span
                        className="repertoire-form__piece repertoire-form__piece--white"
                        aria-hidden="true"
                      >
                        ♔
                      </span>

                      <span className="repertoire-form__side-text">
                        <strong>За белых</strong>
                        <small>Игра белыми фигурами</small>
                      </span>
                    </label>

                    <label
                      className={
                        `repertoire-form__side-option ` +
                        (form.side === 'black'
                          ? 'repertoire-form__side-option--selected'
                          : '')
                      }
                    >
                      <input
                        type="radio"
                        name="repertoire-side"
                        value="black"
                        checked={form.side === 'black'}
                        onChange={() =>
                          updateFormField('side', 'black')
                        }
                        disabled={isSaving}
                      />

                      <span
                        className="repertoire-form__piece repertoire-form__piece--black"
                        aria-hidden="true"
                      >
                        ♚
                      </span>

                      <span className="repertoire-form__side-text">
                        <strong>За чёрных</strong>
                        <small>Игра чёрными фигурами</small>
                      </span>
                    </label>
                  </div>
                </fieldset>
              ) : (
                <div className="repertoire-form__readonly-side">
                  <span>Сторона</span>
                  <strong>
                    {selectedRepertoire.side === 'white'
                      ? 'За белых'
                      : 'За чёрных'}
                  </strong>
                  <small>
                    Сторону нельзя изменить после создания репертуара.
                  </small>
                </div>
              )}

              {formError && (
                <p
                  className="repertoire-form__error"
                  role="alert"
                >
                  {formError}
                </p>
              )}

              <div className="repertoire-form__actions">
                <button
                  className="repertoires-button repertoires-button--secondary"
                  type="button"
                  disabled={isSaving}
                  onClick={closeModal}
                >
                  Отмена
                </button>

                <button
                  className="repertoires-button repertoires-button--primary"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving
                    ? 'Сохранение...'
                    : selectedRepertoire
                      ? 'Сохранить'
                      : 'Создать'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default RepertoiresPage

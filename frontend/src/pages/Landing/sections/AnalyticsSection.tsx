import { useState } from 'react'

const analytics = [
  {
    title: 'Итальянская партия',
    accuracy: 87,
    studied: 72,
    sessions: 34,
    mistakes: [
      {
        name: 'Жареная печень',
        moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'f3g5'],
        count: 4,
      },
      {
        name: 'Гамбит Эванса',
        moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'b2b4'],
        count: 3,
      },
      {
        name: 'Гамбит Руссо',
        moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f7f5'],
        count: 3,
      },
      {
        name: 'Основная линия',
        moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'],
        count: 2,
      },
      {
        name: 'Защита двух коней',
        moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6'],
        count: 1,
      },
    ],
    categories: [
      { label: 'Знаю уверенно', value: 72, color: 'good' },
      { label: 'Нужно повторить', value: 19, color: 'medium' },
      { label: 'Не изучено', value: 9, color: 'low' },
    ],
  },
  {
    title: 'Сицилийская защита',
    accuracy: 81,
    studied: 64,
    sessions: 26,
    mistakes: [
      {
        name: 'Вариант Найдорфа',
        moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4'],
        count: 4,
      },
      {
        name: 'Дракон',
        moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g7g6'],
        count: 3,
      },
      {
        name: 'Классическая линия',
        moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6'],
        count: 2,
      },
      {
        name: 'Закрытая система',
        moves: ['e2e4', 'c7c5', 'b1c3', 'b8c6', 'g2g3'],
        count: 2,
      },
      {
        name: 'Вариант с e6',
        moves: ['e2e4', 'c7c5', 'g1f3', 'e7e6', 'd2d4'],
        count: 1,
      },
    ],
    categories: [
      { label: 'Знаю уверенно', value: 64, color: 'good' },
      { label: 'Нужно повторить', value: 24, color: 'medium' },
      { label: 'Не изучено', value: 12, color: 'low' },
    ],
  },
  {
    title: 'Ферзевый гамбит',
    accuracy: 91,
    studied: 80,
    sessions: 41,
    mistakes: [
      {
        name: 'Принятый гамбит',
        moves: ['d2d4', 'd7d5', 'c2c4', 'd5c4', 'e2e3'],
        count: 3,
      },
      {
        name: 'Отказанный гамбит',
        moves: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'g8f6'],
        count: 2,
      },
      {
        name: 'Славянская защита',
        moves: ['d2d4', 'd7d5', 'c2c4', 'c7c6', 'g1f3'],
        count: 2,
      },
      {
        name: 'Лондонская система',
        moves: ['d2d4', 'd7d5', 'c1f4', 'g8f6', 'e2e3'],
        count: 1,
      },
      {
        name: 'Защита Тарраша',
        moves: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'c7c5'],
        count: 1,
      },
    ],
    categories: [
      { label: 'Знаю уверенно', value: 80, color: 'good' },
      { label: 'Нужно повторить', value: 14, color: 'medium' },
      { label: 'Не изучено', value: 6, color: 'low' },
    ],
  },
]

function AnalyticsSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const current = analytics[activeIndex]

  function changeOpening(direction: number) {
    setActiveIndex(
      (index) => (index + direction + analytics.length) % analytics.length,
    )
  }

  return (
    <section className="section analytics" id="analytics">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">ПРОГРЕСС В ЦИФРАХ</span>
          <h2 className="section-title">
            Знай, над чем
            <br />
            <span>работать дальше.</span>
          </h2>
          <p className="section-description">
            Отслеживай точность, изученность вариантов и динамику ошибок,
            чтобы направлять усилия туда, где они нужнее всего.
          </p>
        </div>

        <div className="analytics-dashboard">
          <div className="analytics-dashboard__header">
            <div className="analytics-opening">
              <span className="mini-label">АНАЛИТИКА РЕПЕРТУАРА</span>

              <div className="analytics-opening__title-row">
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => changeOpening(-1)}
                  aria-label="Предыдущий дебют"
                >
                  ‹
                </button>

                <h3 key={current.title}>{current.title}</h3>

                <button
                  className="icon-button"
                  type="button"
                  onClick={() => changeOpening(1)}
                  aria-label="Следующий дебют"
                >
                  ›
                </button>
              </div>
            </div>

            <span className="analytics-dashboard__period">
              За всё время
            </span>
          </div>

          <div className="analytics-metrics">
            <article className="metric-card">
              <span className="metric-card__label">Точность</span>
              <strong className="metric-card__value">
                {current.accuracy}%
              </strong>
              <span className="metric-card__hint">Правильные ответы</span>
            </article>

            <article className="metric-card">
              <span className="metric-card__label">Изучено</span>
              <strong className="metric-card__value">
                {current.studied}%
              </strong>
              <span className="metric-card__hint">От всех вариантов</span>
            </article>

            <article className="metric-card">
              <span className="metric-card__label">Тренировки</span>
              <strong className="metric-card__value">
                {current.sessions}
              </strong>
              <span className="metric-card__hint">Завершено занятий</span>
            </article>
          </div>

          <div className="analytics-charts">
            <article className="analytics-chart">
              <div className="analytics-chart__heading">
                <div>
                  <span className="mini-label">ДИНАМИКА</span>
                  <h4>Топ ошибок</h4>
                </div>

                <span className="analytics-chart__unit">
                  {current.mistakes.length} вариантов
                </span>
              </div>

              <div className="mistake-list" key={current.title}>
                {current.mistakes.map((item, index) => (
                  <div className="mistake-list__item" key={item.name}>
                    <div className="mistake-list__heading">
                      <span>
                        {index + 1}. {item.name} - {item.count} ошибки
                      </span>
                    </div>

                    <div className="mistake-list__moves">
                      {item.moves.map((move, moveIndex) => (
                        <span
                          className={
                            moveIndex === item.moves.length - 1
                              ? 'mistake-list__move mistake-list__move--last'
                              : 'mistake-list__move'
                          }
                          key={`${move}-${moveIndex}`}
                        >
                          {move}
                          {moveIndex < item.moves.length - 1 ? ' ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="analytics-chart analytics-chart--distribution">
              <div className="analytics-chart__heading">
                <div>
                  <span className="mini-label">СОСТОЯНИЕ</span>
                  <h4>Знание вариантов</h4>
                </div>
              </div>

              <div className="distribution">
                {current.categories.map((category) => (
                  <div
                    className="distribution__item"
                    key={category.label}
                  >
                    <div className="distribution__row">
                      <span
                        className={`distribution__dot distribution__dot--${category.color}`}
                      />
                      <span className="distribution__label">
                        {category.label}
                      </span>
                      <strong>{category.value}%</strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-track__fill progress-track__fill--${category.color}`}
                        style={{ width: `${category.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AnalyticsSection
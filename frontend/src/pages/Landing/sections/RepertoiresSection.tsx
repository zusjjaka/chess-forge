import type { CSSProperties } from 'react'

const repertoires = [
  {
    symbol: '♔',
    side: 'ЗА БЕЛЫХ',
    title: 'Королевский дебют',
    description: 'Активное развитие и борьба за центр.',
    variants: 18,
    studied: 72,
    accuracy: 87,
    color: 'white',
  },
  {
    symbol: '♞',
    side: 'ЗА ЧЁРНЫХ',
    title: 'Староиндийская защита',
    description: 'Динамичная игра и контратака.',
    variants: 24,
    studied: 64,
    accuracy: 81,
    color: 'black',
  },
  {
    symbol: '♕',
    side: 'ЗА БЕЛЫХ',
    title: 'Ферзевый гамбит',
    description: 'Стратегическая игра и давление на центр.',
    variants: 15,
    studied: 80,
    accuracy: 91,
    color: 'white',
  },
]

function RepertoiresSection() {
  return (
    <section className="section repertoires" id="features">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">ТВОЯ БАЗА ЗНАНИЙ</span>
          <h2 className="section-title">
            Каждый дебют.
            <br />
            <span>Под твоим контролем.</span>
          </h2>
          <p className="section-description">
            Собирай репертуары, систематизируй варианты и отслеживай,
            насколько хорошо ты знаешь свои дебюты.
          </p>
        </div>

        <div className="repertoire-grid">
          {repertoires.map((repertoire, index) => (
            <article
              className={`repertoire-card repertoire-card--${repertoire.color}`}
              key={repertoire.title}
              style={{ '--card-index': index } as CSSProperties}
            >
              <div className="repertoire-card__top">
                <span className="repertoire-card__side">{repertoire.side}</span>
                <span className="repertoire-card__symbol">{repertoire.symbol}</span>
              </div>

              <h3 className="repertoire-card__title">{repertoire.title}</h3>
              <p className="repertoire-card__description">
                {repertoire.description}
              </p>

              <div className="repertoire-card__stats">
                <div>
                  <span className="repertoire-card__stat-label">Вариантов</span>
                  <strong>{repertoire.variants}</strong>
                </div>
                <div>
                  <span className="repertoire-card__stat-label">Изучено</span>
                  <strong>{repertoire.studied}%</strong>
                </div>
                <div>
                  <span className="repertoire-card__stat-label">Точность</span>
                  <strong>{repertoire.accuracy}%</strong>
                </div>
              </div>

              <div className="progress-track">
                <div
                  className="progress-track__fill"
                  style={{ width: `${repertoire.studied}%` }}
                />
              </div>

              <a className="repertoire-card__link" href="#repertoire-builder">
                Открыть репертуар <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default RepertoiresSection
function HeroSection() {
  return (
    <section className="hero section">
      <div className="container hero__layout">
        <div className="hero__content">
          <span className="eyebrow">
            Шахматный репертуар под твоим контролем
          </span>

          <h1 className="hero__title">
            Твой шахматный стиль.
            <br />
            <span>Твоя система.</span>
          </h1>

          <p className="hero__description">
            Создавай дебютные репертуары, изучай варианты и анализируй
            свои результаты в одном месте.
          </p>

          <div className="hero__actions">
            <a className="button button--primary" href="/register">
              Начать работу
            </a>
            <a className="button button--secondary" href="#features">
              Изучить возможности
            </a>
          </div>

          <div className="hero__note">
            <span className="hero__note-dot" />
            Один инструмент для системной работы над шахматами
          </div>
        </div>

        <div className="hero__visual" aria-label="Интерфейс ChessForge">
          <div className="hero__glow" />

          <div className="hero-panel hero-panel--main">
            <div className="hero-panel__top">
              <span className="hero-panel__label">МОЙ РЕПЕРТУАР</span>
              <span className="status-dot" />
            </div>

            <h2 className="hero-panel__title">Итальянская партия</h2>
            <p className="hero-panel__subtitle">За белых · 18 вариантов</p>

            <div className="hero-panel__progress">
              <div className="progress-track">
                <div className="progress-track__fill" style={{ width: '72%' }} />
              </div>
              <span>72%</span>
            </div>

            <div className="hero-panel__footer">
              <span>Изучено</span>
              <span className="hero-panel__value">13 из 18</span>
            </div>
          </div>

          <div className="hero-panel hero-panel--floating hero-panel--top">
            <span className="mini-label">ТОЧНОСТЬ</span>
            <div className="hero-stat">
              <strong>87%</strong>
              <span className="hero-stat__trend">+8%</span>
            </div>
            <div className="mini-bars" aria-hidden="true">
              {[34, 52, 43, 68, 58, 82, 72, 100].map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>

          <div className="hero-panel hero-panel--floating hero-panel--bottom">
            <div className="hero-mini-opening__icon">♞</div>
            <div>
              <span className="mini-label">ЧЁРНЫМИ</span>
              <strong className="hero-mini-opening__title">Сицилианская защита</strong>
              <span className="hero-mini-opening__detail">12 вариантов · 64% изучено</span>
            </div>
          </div>

          <div className="hero-decoration hero-decoration--one" />
          <div className="hero-decoration hero-decoration--two" />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
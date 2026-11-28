function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="container about__layout">
        <div className="about__content">
          <span className="eyebrow">О ПРОЕКТЕ</span>
          <h2 className="section-title">
            ChessForge -
            <br />
            <span>инструмент для роста.</span>
          </h2>

          <p className="about__description">
            ChessForge - проект о системном подходе к изучению шахматных
            дебютов. Его задача - объединить работу с репертуарами,
            тренировку вариантов и анализ результатов в одном приложении.
          </p>

          <p className="about__description">
            Проект развивается как полноценный продукт: с API, отдельными
            сервисами и интерфейсом, который помогает превращать знания
            в устойчивый навык.
          </p>

          <a
            className="button button--secondary"
            href="https://github.com/zusjjaka/chess-forge"
            target="_blank"
            rel="noreferrer"
          >
            Смотреть проект на GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="about-card">
          <div className="about-card__symbol" aria-hidden="true">♞</div>
          <span className="mini-label">CHESSFORGE</span>
          <h3>От идеи к системе</h3>
          <p>
            Создавай структуру. Закрепляй знания. Измеряй прогресс.
          </p>
          <div className="about-card__bottom">
            <span>Независимый pet-проект</span>
            <span className="status-dot" />
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
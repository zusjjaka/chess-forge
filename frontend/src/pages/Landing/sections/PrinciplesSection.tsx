const principles = [
  {
    number: '01',
    title: 'Создавай',
    description: 'Собирай собственные дебютные репертуары и варианты.',
  },
  {
    number: '02',
    title: 'Повторяй',
    description: 'Возвращайся к линиям и закрепляй знание ходов.',
  },
  {
    number: '03',
    title: 'Анализируй',
    description: 'Находи слабые места и отслеживай точность.',
  },
  {
    number: '04',
    title: 'Совершенствуйся',
    description: 'Используй результаты, чтобы выстраивать следующую тренировку.',
  },
]

function PrinciplesSection() {
  return (
    <section className="section principles">
      <div className="container">
        <div className="principles__intro">
          <span className="eyebrow">СИСТЕМНЫЙ ПОДХОД</span>
          <h2 className="section-title">
            Сильная игра начинается
            <br />
            <span>с правильной системы.</span>
          </h2>
        </div>

        <div className="principles-grid">
          {principles.map((principle) => (
            <article className="principle-card" key={principle.number}>
              <span className="principle-card__number">{principle.number}</span>
              <div className="principle-card__line" />
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PrinciplesSection
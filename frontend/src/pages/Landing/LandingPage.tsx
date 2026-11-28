import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import AboutSection from './sections/AboutSection'
import AnalyticsSection from './sections/AnalyticsSection'
import HeroSection from './sections/HeroSection'
import PrinciplesSection from './sections/PrinciplesSection'
import RepertoireBuilderSection from './sections/RepertoireBuilderSection'
import RepertoiresSection from './sections/RepertoiresSection'
import './LandingPage.css'

function LandingPage() {
  return (
    <div className="landing-page">
      <Header />

      <main>
        <HeroSection />
        <RepertoiresSection />
        <RepertoireBuilderSection />
        <AnalyticsSection />
        <PrinciplesSection />
        <AboutSection />
      </main>

      <Footer />
    </div>
  )
}

export default LandingPage

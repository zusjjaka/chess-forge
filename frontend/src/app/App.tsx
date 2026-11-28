import { Route, Routes } from 'react-router'
import ProtectedRoute from '../components/Protected/ProtectedRoute'
import LandingPage from '../pages/Landing/LandingPage'
import PrivacyPage from '../pages/Legal/PrivacyPage'
import TermsPage from '../pages/Legal/TermsPage'
import RegisterPage from '../pages/Register/RegisterPage'
import VerifyEmailPage from '../pages/VerifyEmail/VerifyEmailPage'
import ProfilePage from '../pages/Profile/ProfilePage'
import LoginPage from '../pages/Login/LoginPage'
import PasswordResetPage from '../pages/PasswordReset/PasswordResetPage'
import RepertoiresPage from '../pages/Repertoires/RepertoiresPage'
import RepertoireEditorPage from '../pages/RepertoireEditor/RepertoireEditorPage'
import TrainingPage from '../pages/Training/TrainingPage'
import TrainingCreatePage from '../pages/TrainingCreate/TrainingCreatePage'
import TrainingSessionPage from '../pages/TrainingSession/TrainingSessionPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/password-reset" element={<PasswordResetPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/repertoires" element={<RepertoiresPage />} />
        <Route path="/repertoires/:id" element={<RepertoireEditorPage />} />
        <Route path="/training" element={<TrainingPage />} />
        <Route path="/training/create" element={<TrainingCreatePage />} />
        <Route path="/training/:sessionId" element={<TrainingSessionPage />} />
      </Route>
    </Routes>
  )
}

export default App
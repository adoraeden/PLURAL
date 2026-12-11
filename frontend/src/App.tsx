import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { RequireLearner } from './components/RequireLearner'
import { AssessmentPage } from './pages/AssessmentPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LessonPage } from './pages/LessonPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OnboardingPage } from './pages/OnboardingPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="start" element={<OnboardingPage />} />
        <Route path="settings" element={<OnboardingPage />} />
        <Route
          path="home"
          element={
            <RequireLearner>
              <HomePage />
            </RequireLearner>
          }
        />
        <Route
          path="lessons/:conceptId"
          element={
            <RequireLearner>
              <LessonPage />
            </RequireLearner>
          }
        />
        <Route
          path="assessment"
          element={
            <RequireLearner>
              <AssessmentPage />
            </RequireLearner>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

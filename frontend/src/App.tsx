import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { RequireLearner } from './components/RequireLearner'
import { AssessmentPage } from './pages/AssessmentPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LessonPage } from './pages/LessonPage'
import { NextStepPage } from './pages/NextStepPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { ProgressPage } from './pages/ProgressPage'
import { PhotosynthesisPage } from './pages/PhotosynthesisPage'
import { DemoPage } from './pages/DemoPage'
import { AboutPage } from './pages/AboutPage'
import { TeacherDemoPage } from './pages/TeacherDemoPage'
import { AccessibilityPage } from './pages/AccessibilityPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="demo" element={<DemoPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="teacher-demo" element={<TeacherDemoPage />} />
        <Route path="accessibility" element={<RequireLearner><AccessibilityPage /></RequireLearner>} />
        <Route path="start" element={<OnboardingPage />} />
        <Route path="settings" element={<OnboardingPage />} />
        <Route path="learn/photosynthesis" element={<RequireLearner><PhotosynthesisPage /></RequireLearner>} />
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
        <Route
          path="next-step"
          element={
            <RequireLearner>
              <NextStepPage />
            </RequireLearner>
          }
        />
        <Route
          path="progress"
          element={
            <RequireLearner>
              <ProgressPage />
            </RequireLearner>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { StudyProvider } from './context/StudyContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CoursePage } from './pages/CoursePage';
import { ModulePage } from './pages/ModulePage';
import { LessonPage } from './pages/LessonPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { CheatSheetPage } from './pages/CheatSheetPage';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <StudyProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/calculators" element={<CalculatorsPage />} />
              <Route path="/glossary" element={<GlossaryPage />} />
              <Route path="/cheat-sheet" element={<CheatSheetPage />} />
              <Route path="/course/:courseId" element={<CoursePage />} />
              <Route
                path="/course/:courseId/module/:moduleId"
                element={<ModulePage />}
              />
              <Route
                path="/course/:courseId/module/:moduleId/lesson/:lessonId"
                element={<LessonPage />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </StudyProvider>
    </ToastProvider>
  );
};

export default App;

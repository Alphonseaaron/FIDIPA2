import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LightboxProvider } from './context/LightboxContext';
import { ToastProvider } from './components/ui/Toast';
import { BackToTop } from './components/ui/BackToTop';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { HomePage } from './pages/HomePage';
import { ProgramsPage } from './pages/ProgramsPage';
import { ProgramDetailPage } from './pages/ProgramDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContributePage } from './pages/ContributePage';
import { ContactPage } from './pages/ContactPage';

if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <LightboxProvider>
            <HashRouter>
              <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
                <Navbar />
                <div id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                  <ErrorBoundary>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/programs" element={<ProgramsPage />} />
                      <Route path="/programs/:slug" element={<ProgramDetailPage />} />
                      <Route path="/gallery" element={<GalleryPage />} />
                      <Route path="/contribute" element={<ContributePage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </ErrorBoundary>
                </div>
                <Footer />
                <BackToTop />
                <LightboxModal />
              </div>
            </HashRouter>
          </LightboxProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
};

export default App;

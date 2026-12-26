import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LightboxProvider } from './context/LightboxContext';
import { ContributeProvider } from './context/ContributeContext';
import { ToastProvider } from './components/ui/Toast';
import { BackToTop } from './components/ui/BackToTop';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { ContributeSheet } from './components/ContributeSheet';
import { HomePage } from './pages/HomePage';
import { ProgramsPage } from './pages/ProgramsPage';
import { GalleryPage } from './pages/GalleryPage';

if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <LightboxProvider>
            <ContributeProvider>
              <HashRouter>
                <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
                  <Navbar />
                  <div id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/programs" element={<ProgramsPage />} />
                      <Route path="/gallery" element={<GalleryPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </div>
                  <Footer />
                  <BackToTop />
                  <ContributeSheet />
                  <LightboxModal />
                </div>
              </HashRouter>
            </ContributeProvider>
          </LightboxProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
};

export default App;

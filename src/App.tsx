import { useEffect, useState } from 'react';
import { BackgroundCanvas } from './components/BackgroundCanvas';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PhilosophySection } from './components/PhilosophySection';
import { PurposeSection } from './components/PurposeSection';
import { QuickStartSection } from './components/QuickStartSection';

type ThemeMode = 'dark' | 'light';

function readInitialTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  const current = document.documentElement.getAttribute('data-theme');
  return current === 'light' ? 'light' : 'dark';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#07080c' : '#faf7f0');
    }
    try {
      localStorage.setItem('cc-site-theme', theme);
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <>
      <div className="ambient-aurora" aria-hidden="true" />
      <BackgroundCanvas />
      <div className="app-shell">
        <Navbar theme={theme} onToggleTheme={handleToggleTheme} />
        <main>
          <HeroSection />
          <PurposeSection />
          <PhilosophySection />
          <QuickStartSection />
        </main>
        <Footer />
      </div>
    </>
  );
}

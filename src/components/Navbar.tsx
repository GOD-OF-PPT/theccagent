import { useEffect, useRef } from 'react';
import { IconArrowUpRight, IconGithub, IconMoon, IconSun, LotusMark } from './Icons';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = progressRef.current;
      if (!el) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header className="navbar-wrap">
      <div
        ref={progressRef}
        className="scroll-progress"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />
      <div className="container navbar">
        <a href="#top" className="nav-brand" aria-label="CC-AGENT 首页">
          <LotusMark size={28} className="nav-brand-icon" />
          <span>CC-AGENT</span>
          <span className="nav-tag">Protocol v0.8</span>
        </a>

        <nav className="nav-links" aria-label="主导航">
          <a href="#playground" className="nav-link">
            交互沙盘
          </a>
          <a href="#purpose" className="nav-link">
            工具用途
          </a>
          <a href="#philosophy" className="nav-link">
            设计理念
          </a>
          <a href="#quickstart" className="nav-link">
            快速上手
          </a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换到素笺浅色主题' : '切换到玄夜深色主题'}
            title={theme === 'dark' ? '切换至素笺浅色主题' : '切换至玄夜深色主题'}
          >
            {theme === 'dark' ? <IconSun size={14} /> : <IconMoon size={14} />}
            <span>{theme === 'dark' ? '素笺' : '玄夜'}</span>
          </button>

          <a
            href="https://github.com/GOD-OF-PPT/CC-AGENT"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-github"
          >
            <IconGithub size={15} />
            <span>GitHub</span>
            <IconArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </header>
  );
}

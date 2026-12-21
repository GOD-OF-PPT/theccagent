import { IconArrowUpRight, IconGithub, LotusMark } from './Icons';

const TECH_BADGES = ['TypeScript', 'Pure Go Host', 'PostgreSQL', 'WebAuthn Passkey', 'iOS PWA'];

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-row">
        <div className="footer-left">
          <div className="nav-brand">
            <LotusMark size={24} className="nav-brand-icon" />
            <span>CC-AGENT</span>
          </div>
          <p className="footer-tagline">
            面向个人开发者的多 AI 编程代理统一控制面 · 云端调度大脑，本地绝对主权。
          </p>
          <div className="footer-badges">
            {TECH_BADGES.map((badge) => (
              <span key={badge} className="footer-badge">
                {badge}
              </span>
            ))}
          </div>
        </div>

        <div className="footer-links">
          <a
            href="https://github.com/GOD-OF-PPT/CC-AGENT"
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconGithub size={15} />
            <span>CC-AGENT 核心仓库</span>
            <IconArrowUpRight size={13} />
          </a>
          <a
            href="https://github.com/GOD-OF-PPT/theccagent"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>官网源码 (theccagent)</span>
            <IconArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </footer>
  );
}

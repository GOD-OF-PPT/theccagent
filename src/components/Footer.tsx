import { useState } from 'react';
import { IconArrowUpRight, IconCheck, IconCopy, IconGithub, IconMail, LotusMark } from './Icons';

const CONTACT_EMAIL = 'gordonhu2025@gmail.com';
const TECH_BADGES = ['TypeScript', 'Pure Go Host', 'PostgreSQL', 'WebAuthn Passkey', 'iOS PWA'];

export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Fallback handled via UI confirmation
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-contact">
          <div className="footer-contact-copy">
            <span className="footer-contact-kicker">CONTACT · 联系与交流</span>
            <p className="footer-contact-desc">
              关于多 Agent 编排、协议适配或架构交流，欢迎来信联系。
            </p>
          </div>

          <div className="contact-capsule">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="contact-mail-link"
              title="发送邮件联系"
            >
              <span className="contact-mail-icon" aria-hidden="true">
                <IconMail size={15} />
              </span>
              <span className="mono contact-mail-addr">{CONTACT_EMAIL}</span>
            </a>
            <button
              type="button"
              className={`contact-copy-btn ${copied ? 'copied' : ''}`}
              onClick={handleCopyEmail}
              aria-label="复制联系邮箱"
            >
              {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
              <span>{copied ? '已复制' : '复制'}</span>
            </button>
          </div>
        </div>

        <div className="footer-row">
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
      </div>
    </footer>
  );
}

import { useState } from 'react';
import { IconArrowUpRight, IconCheck, IconCopy, IconGithub } from './Icons';
import { WorkbenchSimulator } from './WorkbenchSimulator';

const PAIR_COMMAND = 'cc-host pair --cloud https://cc.example.com --code 8F2A-9C1D';

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const [highlighted, setHighlighted] = useState(false);

  const handleCopyPair = async () => {
    try {
      await navigator.clipboard.writeText(PAIR_COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleJumpToSandbox = () => {
    const el = document.getElementById('playground');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlighted(true);
      window.setTimeout(() => setHighlighted(false), 1400);
    }
  };

  return (
    <section id="top" className="hero">
      <div className="container">
        <div className="hero-head">
          <div className="hero-pill">
            <span className="live-dot" aria-hidden="true" />
            <span>Personal Multi-Agent Control Plane · Desktop &amp; iOS PWA</span>
          </div>

          <h1 className="hero-title">
            统御多端 AI 编程代理的
            <br />
            <span className="hero-title-accent">私人控制面</span>
          </h1>

          <p className="hero-lead">
            将分散在 Windows PC 与 Mac 本地的 Claude Code、Codex、Factory Droid、Antigravity 与
            DeepSeek CLI 聚合进同一套现代工作台。代码与订阅凭据始终留在本地，出门在外用手机也能接管会话、审批高危操作、审阅
            Diff 并一键交付 PR。
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn-primary" onClick={handleJumpToSandbox}>
              <span>体验交互沙盘</span>
              <span aria-hidden="true">↓</span>
            </button>

            <a
              href="https://github.com/GOD-OF-PPT/CC-AGENT"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <IconGithub size={16} />
              <span>GitHub 开源仓库</span>
              <IconArrowUpRight size={14} />
            </a>

            <button
              type="button"
              className="cmd-pill"
              onClick={handleCopyPair}
              title="点击复制宿主机配对示例命令"
            >
              <span className="cmd-pill-prompt">$</span>
              <span className="cmd-pill-text">{PAIR_COMMAND}</span>
              {copied ? (
                <span className="cmd-pill-status">
                  <IconCheck size={13} /> 已复制
                </span>
              ) : (
                <IconCopy size={13} />
              )}
            </button>
          </div>
        </div>

        <div id="playground">
          <WorkbenchSimulator highlighted={highlighted} />
        </div>
      </div>
    </section>
  );
}

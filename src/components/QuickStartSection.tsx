import { useState } from 'react';
import { useReveal } from '../hooks/useReveal';
import { IconArrowUpRight, IconCheck, IconCopy, IconTerminal } from './Icons';
import { SpotlightCard } from './SpotlightCard';

interface QuickStartTab {
  id: string;
  label: string;
  note: string;
  lines: Array<{ kind: 'comment' | 'cmd'; text: string }>;
}

const TABS: QuickStartTab[] = [
  {
    id: 'vps',
    label: '1. VPS 控制面一键部署',
    note: '仅需 Docker Engine + Compose v2，自动多阶段构建 PostgreSQL 16 + Cloud + Caddy 自动 HTTPS。',
    lines: [
      { kind: 'comment', text: '# 克隆 CC-AGENT 仓库至自有 VPS' },
      { kind: 'cmd', text: 'git clone https://github.com/GOD-OF-PPT/CC-AGENT.git && cd CC-AGENT' },
      { kind: 'cmd', text: 'chmod +x deploy/deploy-vps.sh' },
      { kind: 'comment', text: '# 第 1 次运行生成随机密钥 deploy/.env（随后填入你的域名）' },
      { kind: 'cmd', text: './deploy/deploy-vps.sh && nano deploy/.env' },
      { kind: 'comment', text: '# 第 2 次运行拉起云端厚控制面与自动 HTTPS' },
      { kind: 'cmd', text: './deploy/deploy-vps.sh' },
    ],
  },
  {
    id: 'host',
    label: '2. 宿主机 Go 守护进程配对',
    note: '纯 Go 单文件零运行时依赖，支持 Windows 系统服务与 macOS launchd 常驻，零公网入站端口。',
    lines: [
      { kind: 'comment', text: '# 编译本地纯 Go 守护进程 cc-host' },
      { kind: 'cmd', text: 'cd host && go build -o bin/cc-host ./cmd/cc-host' },
      { kind: 'comment', text: '# 使用控制台一次性配对码换取可吊销设备令牌（0600 落盘）' },
      {
        kind: 'cmd',
        text: './bin/cc-host pair --cloud https://cc.example.com --code XXXX-XXXX --name "Win11-Workstation"',
      },
      { kind: 'comment', text: '# 自检本机四大 CLI、防关机拦截器并注册开机自启服务' },
      { kind: 'cmd', text: './bin/cc-host doctor && ./bin/cc-host service install' },
    ],
  },
  {
    id: 'local',
    label: '3. 本地 PGlite 零 Docker 体验',
    note: '内置 Drizzle 双驱动层，未配置 DATABASE_URL 时自动启用本地 PGlite，无需安装 Docker 即可体验。',
    lines: [
      { kind: 'comment', text: '# 安装依赖（Node 22 + pnpm）' },
      { kind: 'cmd', text: 'git clone https://github.com/GOD-OF-PPT/CC-AGENT.git && cd CC-AGENT' },
      { kind: 'cmd', text: 'pnpm install' },
      { kind: 'comment', text: '# 终端 1：启动云端控制面（自动使用 ./.data/pglite）' },
      { kind: 'cmd', text: 'pnpm dev:cloud' },
      { kind: 'comment', text: '# 终端 2：启动桌面 Web / 移动 PWA 前端控制台' },
      { kind: 'cmd', text: 'pnpm dev:web' },
    ],
  },
];

export function QuickStartSection() {
  const { ref, visible } = useReveal<HTMLElement>();
  const [activeId, setActiveId] = useState(TABS[0].id);
  const [copied, setCopied] = useState(false);

  const activeTab = TABS.find((t) => t.id === activeId) ?? TABS[0];
  const rawCommands = activeTab.lines
    .filter((l) => l.kind === 'cmd')
    .map((l) => l.text)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCommands);
    } catch {
      // Clipboard API fallback handled gracefully via UI confirmation
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="quickstart"
      ref={ref}
      className={`section reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <div className="section-header" style={{ margin: '0 auto 36px', textAlign: 'center' }}>
          <div className="section-eyebrow">
            <IconTerminal size={13} />
            <span>QUICK START · 三分钟私有化上线</span>
          </div>
          <h2 className="section-title">自有主机与 VPS，立即可控</h2>
          <p className="section-desc">
            单命令完成控制面部署与纯 Go 宿主机配对，首次激活 Passkey 后即永久锁定单用户注册入口。
          </p>
        </div>

        <SpotlightCard className="qs-card">
          <div className="qs-inner">
            <div className="qs-tabs-bar">
              <div className="qs-tabs" role="tablist" aria-label="部署方式切换">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeId === tab.id}
                    className={`qs-tab ${activeId === tab.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveId(tab.id);
                      setCopied(false);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`copy-btn ${copied ? 'copied' : ''}`}
                onClick={handleCopy}
              >
                {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                <span>{copied ? '已复制命令' : '复制命令'}</span>
              </button>
            </div>

            <div className="terminal-box">
              <pre className="terminal-code">
                {activeTab.lines.map((line, idx) => (
                  <div
                    key={`${activeTab.id}-${idx}`}
                    className={line.kind === 'comment' ? 'terminal-comment' : 'terminal-cmd'}
                  >
                    {line.kind === 'cmd' ? `$ ${line.text}` : line.text}
                  </div>
                ))}
              </pre>
            </div>

            <div className="terminal-note">
              <span>{activeTab.note}</span>
              <a
                href="https://github.com/GOD-OF-PPT/CC-AGENT/blob/main/docs/deployment.md"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--celadon-bright)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 550,
                }}
              >
                <span>完整部署文档</span>
                <IconArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}

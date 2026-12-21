import { useState } from 'react';
import { useReveal } from '../hooks/useReveal';
import { IconCheck, IconShield } from './Icons';
import { SpotlightCard } from './SpotlightCard';

type ZoneId = 'client' | 'cloud' | 'host';

interface ZoneSpec {
  id: ZoneId;
  kicker: string;
  title: string;
  tags: string[];
  summary: string;
  guarantees: string[];
}

const ZONES: ZoneSpec[] = [
  {
    id: 'client',
    kicker: 'ZONE 01 · CLIENT',
    title: '桌面 Web 与 iOS PWA',
    tags: ['Passkey Face ID', 'TOTP 备用', 'Web Push', '行内 Diff'],
    summary:
      '桌面端对标现代编码工作台三栏效率，移动端则聚焦「待办收件箱 + 单手审批 + 语音速记」。仅对接单一云端域名入口，不直连宿主机。',
    guarantees: [
      'Passkey 生物识别主登录，首次激活后单用户注册永久锁定',
      'iOS 主屏幕原生 Web Push 锁屏直达审批弹层',
      '审批超时绝不自动放行，保持任务安全挂起',
    ],
  },
  {
    id: 'cloud',
    kicker: 'ZONE 02 · CONTROL PLANE',
    title: '自有 VPS 云端厚控制面',
    tags: ['TypeScript', 'PostgreSQL', '编排状态机', '离线队列'],
    summary:
      '部署在个人 VPS 上的轻量大脑，持久化事件流、Diff 摘要、定时自动化与不可变审计日志。严禁存储任何源码全量快照或 AI 平台凭据。',
    guarantees: [
      '宿主机关机或断网时，历史会话检索与 Diff 查阅完全不受影响',
      '支持离线提前建单排队，宿主机上线瞬间按序派发',
      '按事件无状态 resume 唤醒编排者与监督者，零长驻内存负担',
    ],
  },
  {
    id: 'host',
    kicker: 'ZONE 03 · LOCAL HOST',
    title: 'Windows / Mac 纯 Go 宿主机',
    tags: ['纯 Go 单文件', '仅出站 WSS', '本地代码与凭据', '防关机护栏'],
    summary:
      '常驻系统服务（Windows Service / macOS launchd），直接复用本机已登录 CLI 订阅与代码仓库。统一归一化 JSON-RPC / stream-json / ACP 协议并兜底原生 PTY。',
    guarantees: [
      '仅向外主动发起 30s 心跳加密 WSS，本地零公网入站端口',
      '所有仓库源码与 CLI 登录凭据 100% 留存本机磁盘',
      '运行中自动防休眠，底层硬拦截 26 类关机/重启高危指令',
    ],
  },
];

const PILLARS = [
  {
    index: '01',
    badge: 'Local Sovereignty · Zero Inbound',
    title: '本地主权与零入站暴露',
    desc: '代码仓库与各 AI CLI 的订阅登录态永远留在你自己的 PC / Mac 上，云端绝不保存任何 API Key。纯 Go 守护进程仅发起出站加密 WSS 连接，无需公网 IP 或内网穿透。',
  },
  {
    index: '02',
    badge: 'Thick Control Plane · Stateless Wakeup',
    title: '厚控制面与按需无状态唤醒',
    desc: '云端接管结构化事件流持久化与调度大脑，即便主机休眠也能随时查历史、看 Diff、提前排队派单；长周期经理编排与监督者按事件无状态 resume 唤醒，零空闲驻留开销。',
  },
  {
    index: '03',
    badge: 'Protocol-First · Native PTY Fallback',
    title: '结构化协议优先，原生终端兜底',
    desc: '拒绝把一切退化为难以在手机阅读的黑盒终端。纯 Go 内核深度归一化 JSON-RPC、stream-json 与 ACP 双向控制流，同时保留完整 ConPTY / Unix PTY 终端自由度。',
  },
  {
    index: '04',
    badge: 'Personal Craft · Deterministic Guardrails',
    title: '单用户克制与确定性护栏',
    desc: '专为单兵开发者打磨，摒弃多租户臃肿复杂度。默认限制在独立 Worktree 沙箱内自动写入，越界或推送等高危操作强制人工审批，超时绝不自动放行。',
  },
];

export function PhilosophySection() {
  const { ref, visible } = useReveal<HTMLElement>();
  const [activeZoneId, setActiveZoneId] = useState<ZoneId>('host');
  const [hostOffline, setHostOffline] = useState(false);

  const activeZone = ZONES.find((z) => z.id === activeZoneId) ?? ZONES[2];

  return (
    <section
      id="philosophy"
      ref={ref}
      className={`section reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">DESIGN PHILOSOPHY · 设计理念</div>
          <h2 className="section-title">云端调度大脑，本地绝对主权</h2>
          <p className="section-desc">
            CC-AGENT 既不是把源码交给第三方的云端沙箱，也不是简陋的远程 SSH 终端。通过「厚控制面 +
            纯 Go 主机出站连接」的清晰边界，兼得移动随时掌控与本地数据安全。
          </p>
        </div>

        {/* Interactive 3-Zone Architecture Explorer */}
        <SpotlightCard className="topology-card">
          <div className="topology-inner">
            <div className="topology-toolbar">
              <div className="topology-caption">
                点击下方任意架构区域查看信任边界，或切换网络状态观察离线队列与{' '}
                <code className="mono">seq/ack_seq</code> 断点续传：
              </div>

              <button
                type="button"
                className={`net-toggle ${hostOffline ? 'offline' : ''}`}
                onClick={() => setHostOffline((v) => !v)}
                aria-pressed={hostOffline}
              >
                <span
                  className="live-dot"
                  style={{
                    background: hostOffline ? 'var(--warn)' : 'var(--ok)',
                    boxShadow: hostOffline ? '0 0 0 3px var(--warn-wash)' : '0 0 0 3px var(--ok-wash)',
                  }}
                />
                <span>
                  {hostOffline
                    ? '宿主机休眠/离线（云端历史可读 · 新任务自动排队）'
                    : '宿主机在线（30s WSS 保活 · seq 零丢失同步）'}
                </span>
              </button>
            </div>

            <div className="topology-zones" role="tablist" aria-label="系统三层信任边界">
              {/* Zone 1: Client */}
              <button
                type="button"
                role="tab"
                aria-selected={activeZoneId === 'client'}
                className={`zone-node ${activeZoneId === 'client' ? 'active' : ''}`}
                onClick={() => setActiveZoneId('client')}
              >
                <div className="zone-kicker">
                  <span>{ZONES[0].kicker}</span>
                  <span style={{ color: 'var(--ok)' }}>HTTPS / WSS</span>
                </div>
                <div className="zone-title">{ZONES[0].title}</div>
                <div className="zone-tags">
                  {ZONES[0].tags.map((t) => (
                    <span key={t} className="zone-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </button>

              {/* Connector 1 */}
              <div className="zone-connector" aria-hidden="true">
                <div className="connector-track active" />
                <div className="connector-label">TLS 双向流</div>
              </div>

              {/* Zone 2: Cloud Control Plane */}
              <button
                type="button"
                role="tab"
                aria-selected={activeZoneId === 'cloud'}
                className={`zone-node ${activeZoneId === 'cloud' ? 'active' : ''}`}
                onClick={() => setActiveZoneId('cloud')}
              >
                <div className="zone-kicker">
                  <span>{ZONES[1].kicker}</span>
                  <span style={{ color: hostOffline ? 'var(--warn)' : 'var(--celadon-bright)' }}>
                    {hostOffline ? '离线队列缓冲中 (2)' : '零源码 / 零凭据'}
                  </span>
                </div>
                <div className="zone-title">{ZONES[1].title}</div>
                <div className="zone-tags">
                  {ZONES[1].tags.map((t) => (
                    <span key={t} className="zone-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </button>

              {/* Connector 2: Outbound-only WSS */}
              <div className="zone-connector" aria-hidden="true">
                <div className={`connector-track outbound ${hostOffline ? 'paused' : 'active'}`} />
                <div className="connector-label">
                  {hostOffline ? '断线缓冲 · 待续传' : '⟵ 仅出站 WSS'}
                </div>
              </div>

              {/* Zone 3: Local Host */}
              <button
                type="button"
                role="tab"
                aria-selected={activeZoneId === 'host'}
                className={`zone-node ${activeZoneId === 'host' ? 'active' : ''} ${
                  hostOffline ? 'is-offline' : ''
                }`}
                onClick={() => setActiveZoneId('host')}
              >
                <div className="zone-kicker">
                  <span>{ZONES[2].kicker}</span>
                  <span style={{ color: hostOffline ? 'var(--warn)' : 'var(--ok)' }}>
                    {hostOffline ? '休眠离线' : '零入站端口'}
                  </span>
                </div>
                <div className="zone-title">{ZONES[2].title}</div>
                <div className="zone-tags">
                  {ZONES[2].tags.map((t) => (
                    <span key={t} className="zone-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </button>
            </div>

            {/* Detail Inspector */}
            <div className="zone-inspector">
              <div>
                <div className="zone-inspector-title">
                  {activeZone.title}
                  {hostOffline && activeZone.id === 'host' ? ' · 离线重连机制已就绪' : ''}
                </div>
                <p className="zone-inspector-desc">
                  {hostOffline
                    ? '当前处于宿主机离线模拟态：你依然可以在手机端检索历史会话、审阅 Diff 并提交新任务至云端队列；一旦宿主机唤醒，cc-host 自动按指数退避重连，依据 seq / ack_seq 零丢失续传未确认事件并按序拉起排队任务。'
                    : activeZone.summary}
                </p>
              </div>
              <ul className="zone-boundary-list">
                {activeZone.guarantees.map((g) => (
                  <li key={g}>
                    <span style={{ color: 'var(--celadon-bright)', flexShrink: 0 }}>
                      {activeZone.id === 'host' ? <IconShield size={14} /> : <IconCheck size={14} />}
                    </span>
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SpotlightCard>

        {/* 4 Core Design Philosophy Pillars */}
        <div className="pillars-grid">
          {PILLARS.map((pillar) => (
            <SpotlightCard key={pillar.index}>
              <div className="pillar-inner">
                <div className="pillar-top">
                  <span className="pillar-index">PRINCIPLE {pillar.index}</span>
                  <span className="pillar-badge">{pillar.badge}</span>
                </div>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-desc">{pillar.desc}</p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

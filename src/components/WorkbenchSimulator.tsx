import { useState } from 'react';
import {
  IconBranch,
  IconCheck,
  IconChevronDown,
  IconDesktop,
  IconPhone,
  IconRefresh,
  IconShield,
  IconSwitch,
  IconZap,
  LotusMark,
} from './Icons';

type DeviceMode = 'desktop' | 'mobile';
type InspectorTab = 'diff' | 'artifact' | 'pty';
type HarnessId = 'claude' | 'codex' | 'droid' | 'antigravity' | 'dsh';
type ApprovalState = 'idle' | 'pending' | 'approved_once' | 'approved_branch' | 'rejected';

interface HarnessSpec {
  id: HarnessId;
  name: string;
  model: string;
  effort: string;
  protocol: string;
  colorVar: string;
  bgVar: string;
  baseQuota: number;
  fallbackTo: HarnessId;
  fallbackReason: string;
}

interface TimelineEntry {
  id: string;
  role: 'user' | 'agent' | 'system';
  harnessName?: string;
  harnessColor?: string;
  model?: string;
  time: string;
  reasoning?: string;
  toolSummary?: string;
  text: string;
}

interface DiffLine {
  no: number;
  kind: 'ctx' | 'add' | 'del';
  code: string;
}

const HARNESSES: HarnessSpec[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    model: 'claude-opus-4-6',
    effort: 'Max',
    protocol: 'stream-json · stdio',
    colorVar: 'var(--h-claude-fg)',
    bgVar: 'var(--h-claude-bg)',
    baseQuota: 64,
    fallbackTo: 'droid',
    fallbackReason: '命中 opus-5.5 等价模型组，优先同模型跨 Harness 无损切换',
  },
  {
    id: 'codex',
    name: 'Codex',
    model: 'gpt-6.2-sol',
    effort: 'xhigh',
    protocol: 'app-server JSON-RPC',
    colorVar: 'var(--h-codex-fg)',
    bgVar: 'var(--h-codex-bg)',
    baseQuota: 41,
    fallbackTo: 'antigravity',
    fallbackReason: '沿项目默认备选链 gpt-6.2-sol → gemini-4-carbon 自动接力',
  },
  {
    id: 'droid',
    name: 'Factory Droid',
    model: 'claude-opus-5-5',
    effort: 'High',
    protocol: 'Go ACP JSON-RPC',
    colorVar: 'var(--h-droid-fg)',
    bgVar: 'var(--h-droid-bg)',
    baseQuota: 28,
    fallbackTo: 'antigravity',
    fallbackReason: '同属 opus-5.5 等价组，无缝桥接本地 MCP 与 Skill 上下文',
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    model: 'gemini-4-carbon',
    effort: 'High',
    protocol: 'agy acp --stdio',
    colorVar: 'var(--h-agy-fg)',
    bgVar: 'var(--h-agy-bg)',
    baseQuota: 19,
    fallbackTo: 'codex',
    fallbackReason: '保留同一 worktree 与 diff 上下文，平滑切至 Codex 续跑',
  },
  {
    id: 'dsh',
    name: 'DeepSeek CLI',
    model: 'deepseek-reasoner',
    effort: 'Auto',
    protocol: 'dsh --profile acp',
    colorVar: 'var(--h-dsh-fg)',
    bgVar: 'var(--h-dsh-bg)',
    baseQuota: 12,
    fallbackTo: 'codex',
    fallbackReason: '切换至 Codex 继续执行剩余回归测试与 PR 交付',
  },
];

const HARNESS_MAP = new Map<HarnessId, HarnessSpec>(HARNESSES.map((h) => [h.id, h]));

const INITIAL_DIFF: DiffLine[] = [
  { no: 271, kind: 'ctx', code: "const LIVE = new Set(['starting', 'running']);" },
  { no: 272, kind: 'add', code: 'if (opts?.hostRestarted && hostId) {' },
  { no: 273, kind: 'add', code: '  await this.markOrphansInterrupted(hostId);' },
  { no: 274, kind: 'add', code: '}' },
  { no: 275, kind: 'ctx', code: 'const tasks = await this.loadActive(hostId);' },
  { no: 276, kind: 'del', code: 'return tasks.filter((t) => LIVE.has(t.state));' },
  { no: 276, kind: 'add', code: 'await this.pruneZeroTurnZombies(tasks);' },
  { no: 277, kind: 'add', code: 'await this.dedupeExternalResumed(tasks);' },
  { no: 278, kind: 'add', code: 'return this.convergeRunningStatus(tasks);' },
];

const INITIAL_MESSAGES: TimelineEntry[] = [
  {
    id: 'm1',
    role: 'user',
    time: '08:26',
    text: '排查宿主机重启后为何残留孤儿会话，并在独立 worktree 内修复并发接管互斥锁，单测全绿后准备推分支。',
  },
  {
    id: 'm2',
    role: 'agent',
    harnessName: 'Claude Code',
    harnessColor: 'var(--h-claude-fg)',
    model: 'claude-opus-4-6',
    time: '08:27',
    reasoning:
      '1. 检查 external/routes.ts 并发接管入口，缺少按 (hostId, harness, externalId) 粒度的串行互斥锁。\n2. 检查 sessions/service.ts 启动对账，收到 host.hello 后需清理 lastSeq = 0 孤儿壳。',
    toolSummary: '已读取 3 个文件 · 修改 4 个文件 · 单测 48 passed (2.4s)',
    text: '已完成根因定位与修复：新增并发接管互斥队列，并在 host.hello 重连阶段收敛孤儿运行态。全部 48 项回归单测已通过，准备推送分支。',
  },
];

interface WorkbenchSimulatorProps {
  highlighted?: boolean;
}

export function WorkbenchSimulator({ highlighted = false }: WorkbenchSimulatorProps) {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [activeHost, setActiveHost] = useState<'win' | 'mac'>('win');
  const [harnessId, setHarnessId] = useState<HarnessId>('claude');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('diff');
  const [approval, setApproval] = useState<ApprovalState>('pending');
  const [showPushToast, setShowPushToast] = useState(false);
  const [quotaExhaustedFrom, setQuotaExhaustedFrom] = useState<HarnessSpec | null>(null);
  const [openReasonings, setOpenReasonings] = useState<Record<string, boolean>>({});
  const [selectedDiffLine, setSelectedDiffLine] = useState<number | null>(null);
  const [diffStats, setDiffStats] = useState({ add: 146, del: 1 });
  const [messages, setMessages] = useState<TimelineEntry[]>(INITIAL_MESSAGES);
  const [diffLines, setDiffLines] = useState<DiffLine[]>(INITIAL_DIFF);
  const [wssNote, setWssNote] = useState('WSS 出站保活 · 4ms');

  const activeHarness = HARNESS_MAP.get(harnessId) ?? HARNESSES[0];
  const quotaPct = quotaExhaustedFrom ? 24 : activeHarness.baseQuota;

  const toggleReasoning = (id: string) => {
    setOpenReasonings((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectHarness = (id: HarnessId) => {
    setHarnessId(id);
    setQuotaExhaustedFrom(null);
    const next = HARNESS_MAP.get(id);
    if (next) {
      setWssNote(`已切换执行器 · ${next.name} (${next.protocol})`);
    }
  };

  const handleTriggerApproval = () => {
    setApproval('pending');
    setShowPushToast(true);
    setWssNote('Web Push 已推送至 iPhone · 等待人工确认');
  };

  const handleResolveApproval = (decision: 'approved_once' | 'approved_branch' | 'rejected') => {
    setApproval(decision);
    setShowPushToast(false);

    if (decision === 'rejected') {
      setWssNote('已拒绝高危推送 · 任务安全挂起');
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'system',
          time: '刚刚',
          text: '已拒绝执行 git push origin agent/reconcile-takeover；任务保持挂起等待进一步指令，未修改远端仓库。',
        },
      ]);
      return;
    }

    const scopeLabel = decision === 'approved_once' ? '允许本次' : '仅允许本分支';
    setWssNote(`审批已回传 (4ms) · ${scopeLabel} · PR #48 已更新`);
    setMessages((prev) => [
      ...prev,
      {
        id: `app-${Date.now()}`,
        role: 'agent',
        harnessName: activeHarness.name,
        harnessColor: activeHarness.colorVar,
        model: activeHarness.model,
        time: '刚刚',
        toolSummary: `git push origin agent/reconcile-takeover · 退出码 0 (0.8s)`,
        text: `已收到「${scopeLabel}」放行信号，分支推送成功并自动附带结构化摘要更新 GitHub PR #48。`,
      },
    ]);
  };

  const handleSimulateQuotaFailover = () => {
    const source = activeHarness;
    const target = HARNESS_MAP.get(source.fallbackTo) ?? HARNESSES[1];
    setQuotaExhaustedFrom(source);
    setHarnessId(target.id);
    setInspectorTab('artifact');
    setWssNote(`额度耗尽自动交接 · ${source.name} → ${target.name}`);
    setMessages((prev) => [
      ...prev,
      {
        id: `ho-${Date.now()}`,
        role: 'agent',
        harnessName: target.name,
        harnessColor: target.colorVar,
        model: target.model,
        time: '刚刚',
        reasoning: `检测到 ${source.name} 返回 rate_limit (100%)。\n已读取 .agents/task/handoff.md 并桥接当前 worktree/reconcile-takeover 上下文与全部已修改文件。`,
        toolSummary: '读取 .agents/task/handoff.md · 校验 git status 零丢失',
        text: `已从 ${source.name} 无缝接力至 ${target.name}（${target.model}）。保留原有独立 worktree 与 +${diffStats.add} -${diffStats.del} 变更，继续推进交付。`,
      },
    ]);
  };

  const handleInjectPrompt = (promptText: string, mode: 'test' | 'review') => {
    const nowId = `p-${Date.now()}`;
    const nextAdd = mode === 'test' ? diffStats.add + 24 : diffStats.add + 6;
    setDiffStats({ add: nextAdd, del: diffStats.del + (mode === 'review' ? 2 : 0) });
    setSelectedDiffLine(null);

    if (mode === 'review') {
      setDiffLines((prev) => [
        ...prev,
        { no: 279, kind: 'add', code: 'return this.convergeIdempotent(tasks, { lockMs: 5000 });' },
      ]);
      setWssNote('Diff 行内批注已打包发回 Agent 并完成修订');
    } else {
      setWssNote('已执行回归测试 · 54 passed / 0 failed');
    }

    setMessages((prev) => [
      ...prev,
      { id: `${nowId}-u`, role: 'user', time: '刚刚', text: promptText },
      {
        id: `${nowId}-a`,
        role: 'agent',
        harnessName: activeHarness.name,
        harnessColor: activeHarness.colorVar,
        model: activeHarness.model,
        time: '刚刚',
        reasoning:
          mode === 'test'
            ? '补充 6 组并发接管竞态用例与 host.hello 重连重放断言，确保 5 次并发点击严格收敛为单一任务。'
            : '收到 L278 行内评审批注：将状态收敛封装为幂等调用并增加 5s 分布式锁保护，重跑单测验证。',
        toolSummary:
          mode === 'test'
            ? '更新 service.test.ts · vitest run 54 passed (1.6s)'
            : '修订 sessions/service.ts:278 · 复检 Diff 零告警',
        text:
          mode === 'test'
            ? '已补充并发接管与断线续传回归单测（新增 6 组用例），54 项测试全部通过。'
            : '已按行内评审意见将 L278 收敛逻辑改为幂等保护，右侧 Diff 视图已实时同步最新增量。',
      },
    ]);
  };

  const handleReset = () => {
    setHarnessId('claude');
    setApproval('pending');
    setShowPushToast(false);
    setQuotaExhaustedFrom(null);
    setSelectedDiffLine(null);
    setDiffStats({ add: 146, del: 1 });
    setMessages(INITIAL_MESSAGES);
    setDiffLines(INITIAL_DIFF);
    setInspectorTab('diff');
    setWssNote('WSS 出站保活 · 4ms');
  };

  const statusBadge =
    approval === 'pending'
      ? { cls: 'warn', label: '待审批 · 高危写入' }
      : approval === 'rejected'
        ? { cls: 'err', label: '已挂起 · 拒绝推送' }
        : { cls: 'ok', label: '已完成 · PR #48 已更新' };

  const handoffDoc = `# .agents/task/handoff.md
task_id:   t-reconcile-takeover
worktree:  ~/workspace/.worktrees/reconcile-takeover
branch:    agent/reconcile-takeover
from:      ${quotaExhaustedFrom ? `${quotaExhaustedFrom.name} (${quotaExhaustedFrom.model})` : 'Claude Code (claude-opus-4-6)'}
to:        ${activeHarness.name} (${activeHarness.model})

## 已完成工作
- 修复 external/routes.ts 并发接管互斥锁
- 在 host.hello 阶段收敛 lastSeq=0 孤儿会话
- 单测回归通过 (+${diffStats.add} -${diffStats.del})

## 剩余待办
- 确认远端 git push 审批并更新 PR #48`;

  return (
    <div className={`sim-shell ${highlighted ? 'is-highlighted' : ''}`}>
      {/* Window / Mode Topbar */}
      <div className="sim-topbar">
        <div className="sim-top-left">
          <div className="window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className="segmented" role="tablist" aria-label="切换控制台视图">
            <button
              type="button"
              role="tab"
              aria-selected={deviceMode === 'desktop'}
              className={`seg-btn ${deviceMode === 'desktop' ? 'active' : ''}`}
              onClick={() => setDeviceMode('desktop')}
            >
              <IconDesktop size={14} />
              <span>桌面三栏工作台</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deviceMode === 'mobile'}
              className={`seg-btn ${deviceMode === 'mobile' ? 'active' : ''}`}
              onClick={() => setDeviceMode('mobile')}
            >
              <IconPhone size={14} />
              <span>iPhone 外出收件箱 (PWA)</span>
            </button>
          </div>
        </div>

        <div className="sim-telemetry">
          <span className="sim-telemetry-pulse">
            <span className="live-dot" style={{ width: 6, height: 6 }} aria-hidden="true" />
            <span>{wssNote}</span>
          </span>
        </div>
      </div>

      {/* Harness Selector & Scenario Triggers */}
      <div className="sim-controlbar">
        <div className="harness-strip" role="group" aria-label="切换 AI 编程代理">
          {HARNESSES.map((h) => {
            const active = h.id === harnessId;
            return (
              <button
                key={h.id}
                type="button"
                className={`harness-pill ${active ? 'active' : ''}`}
                style={
                  active
                    ? { background: h.bgVar, color: h.colorVar, borderColor: h.colorVar }
                    : undefined
                }
                onClick={() => handleSelectHarness(h.id)}
                aria-pressed={active}
              >
                <span className="harness-dot" style={{ background: h.colorVar }} />
                <span>{h.name}</span>
              </button>
            );
          })}
        </div>

        <div className="scenario-strip">
          <button type="button" className="trigger-btn warn-tint" onClick={handleTriggerApproval}>
            <IconZap size={13} />
            <span>模拟高危审批推送</span>
          </button>
          <button type="button" className="trigger-btn" onClick={handleSimulateQuotaFailover}>
            <IconSwitch size={13} />
            <span>模拟额度耗尽切换</span>
          </button>
          <button type="button" className="trigger-btn" onClick={handleReset} title="重置交互沙盘">
            <IconRefresh size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      {/* Simulated iOS Web Push Toast */}
      {showPushToast ? (
        <div className="push-toast" role="status">
          <div className="push-toast-left">
            <LotusMark size={22} />
            <span className="push-toast-badge">iOS Web Push</span>
            <span>
              <strong>CC-AGENT · 高危操作待审批</strong>：{activeHarness.name} 请求执行{' '}
              <code className="mono">git push origin agent/reconcile-takeover</code>
            </span>
          </div>
          <div className="approval-actions">
            <button
              type="button"
              className="btn-approve"
              onClick={() => handleResolveApproval('approved_once')}
            >
              一键允许
            </button>
            <button
              type="button"
              className="btn-reject"
              onClick={() => handleResolveApproval('rejected')}
            >
              拒绝
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Stage: Desktop 3-Pane OR iPhone Dual PWA */}
      {deviceMode === 'desktop' ? (
        <div className="desktop-grid">
          {/* Left Rail */}
          <aside className="pane-left" aria-label="宿主机与任务列表">
            <div>
              <div className="pane-label">已配对宿主机 (仅出站 WSS)</div>
              <div className="host-list">
                <button
                  type="button"
                  className={`host-item ${activeHost === 'win' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveHost('win');
                    setWssNote('Win11-Workstation · 出站 WSS 4ms');
                  }}
                >
                  <span className="host-name-wrap">
                    <span className="live-dot" style={{ width: 6, height: 6 }} />
                    <span className="host-name">Win11-Workstation</span>
                  </span>
                  <span className="mono num" style={{ fontSize: 11, color: 'var(--ink-4)' }}>
                    4ms
                  </span>
                </button>
                <button
                  type="button"
                  className={`host-item ${activeHost === 'mac' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveHost('mac');
                    setWssNote('MacBook-Pro · 出站 WSS 6ms');
                  }}
                >
                  <span className="host-name-wrap">
                    <span className="live-dot" style={{ width: 6, height: 6 }} />
                    <span className="host-name">MacBook-Pro</span>
                  </span>
                  <span className="mono num" style={{ fontSize: 11, color: 'var(--ink-4)' }}>
                    6ms
                  </span>
                </button>
              </div>
            </div>

            <div>
              <div className="pane-label">独立 Worktree 任务</div>
              <div className="task-item active">
                <div className="task-item-title">修复外部会话并发接管与状态对账</div>
                <div className="task-item-meta">
                  <span>{activeHarness.name}</span>
                  <span className="diff-stat-add num">
                    +{diffStats.add} <span className="diff-stat-del">-{diffStats.del}</span>
                  </span>
                </div>
              </div>
              <div className="task-item">
                <div className="task-item-title">经理 Agent · MCP 看板 DAG 派发</div>
                <div className="task-item-meta">
                  <span>Codex · 并行 2</span>
                  <span className="diff-stat-add num">+88 -11</span>
                </div>
              </div>
              <div className="task-item">
                <div className="task-item-title">补齐动态列表回归测试</div>
                <div className="task-item-meta">
                  <span>Droid · 已通过</span>
                  <span className="diff-stat-add num">+34 -4</span>
                </div>
              </div>
            </div>

            <div className="quota-mini">
              <div className="quota-mini-head">
                <span>{activeHarness.name} 订阅额度</span>
                <span className="mono num" style={{ color: 'var(--ink)' }}>
                  {quotaPct}%
                </span>
              </div>
              <div className="quota-track">
                <div
                  className="quota-fill"
                  style={{
                    width: `${quotaPct}%`,
                    background: quotaPct >= 80 ? 'var(--warn)' : activeHarness.colorVar,
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 7,
                  fontSize: 11,
                  color: 'var(--ink-4)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {activeHarness.protocol}
              </div>
            </div>
          </aside>

          {/* Center Timeline */}
          <div className="pane-center">
            <div className="center-header">
              <div className="center-branch">
                <IconBranch size={14} />
                <span>worktree/reconcile-takeover</span>
              </div>
              <span className={`status-badge ${statusBadge.cls}`}>{statusBadge.label}</span>
            </div>

            <div className="timeline-body">
              {quotaExhaustedFrom ? (
                <div className="handoff-banner">
                  <div className="handoff-title">
                    <span>
                      已自动跨平台无损交接：{quotaExhaustedFrom.name} → {activeHarness.name}
                    </span>
                    <span className="mono" style={{ fontSize: 11 }}>
                      .agents/task/handoff.md
                    </span>
                  </div>
                  <div className="handoff-desc">{quotaExhaustedFrom.fallbackReason}</div>
                </div>
              ) : null}

              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="msg-user">
                    {m.text}
                  </div>
                ) : m.role === 'system' ? (
                  <div key={m.id} className="status-badge err" style={{ alignSelf: 'flex-start' }}>
                    {m.text}
                  </div>
                ) : (
                  <div key={m.id} className="msg-agent">
                    <div className="msg-agent-head">
                      <span className="agent-badge">
                        <span
                          className="harness-dot"
                          style={{ background: m.harnessColor ?? activeHarness.colorVar }}
                        />
                        <span>{m.harnessName}</span>
                        <span className="mono" style={{ fontWeight: 400, color: 'var(--ink-4)' }}>
                          {m.model}
                        </span>
                      </span>
                      <span className="mono num" style={{ fontSize: 11 }}>
                        {m.time}
                      </span>
                    </div>

                    {m.reasoning ? (
                      <div className="reasoning-fold">
                        <button
                          type="button"
                          className="reasoning-toggle"
                          onClick={() => toggleReasoning(m.id)}
                          aria-expanded={Boolean(openReasonings[m.id])}
                        >
                          <span>{m.toolSummary ?? '查看结构化思考过程'}</span>
                          <IconChevronDown
                            size={13}
                            style={{
                              transform: openReasonings[m.id] ? 'rotate(180deg)' : 'none',
                              transition: 'transform 160ms ease',
                            }}
                          />
                        </button>
                        {openReasonings[m.id] ? (
                          <div className="reasoning-content" style={{ whiteSpace: 'pre-line' }}>
                            {m.reasoning}
                          </div>
                        ) : null}
                      </div>
                    ) : m.toolSummary ? (
                      <div
                        className="mono"
                        style={{
                          fontSize: 11.5,
                          color: 'var(--ink-3)',
                          padding: '5px 10px',
                          borderRadius: 6,
                          background: 'var(--surface)',
                          border: '1px solid var(--hair)',
                        }}
                      >
                        {m.toolSummary}
                      </div>
                    ) : null}

                    <p className="agent-prose">{m.text}</p>
                  </div>
                ),
              )}

              {/* High-Risk Inline Approval Card */}
              {approval === 'pending' ? (
                <div className="approval-card">
                  <div className="approval-head">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <IconShield size={14} />
                      <span>请求执行远端推送命令</span>
                    </span>
                    <span className="mono" style={{ fontSize: 11 }}>
                      高危写入 · 超时不自动放行
                    </span>
                  </div>
                  <div className="approval-cmd">
                    <span>git push origin agent/reconcile-takeover</span>
                    <span style={{ fontSize: 11, color: 'var(--ink-4)' }}>
                      {activeHost === 'win' ? 'Win11-Workstation' : 'MacBook-Pro'} · worktree
                    </span>
                  </div>
                  <div className="approval-footer">
                    <span className="approval-meta">
                      影响范围：4 个文件 (+{diffStats.add} -{diffStats.del}) · 均已通过单测
                    </span>
                    <div className="approval-actions">
                      <button
                        type="button"
                        className="btn-reject"
                        onClick={() => handleResolveApproval('rejected')}
                      >
                        拒绝
                      </button>
                      <button
                        type="button"
                        className="btn-approve-sub"
                        onClick={() => handleResolveApproval('approved_branch')}
                      >
                        仅允许本分支
                      </button>
                      <button
                        type="button"
                        className="btn-approve"
                        onClick={() => handleResolveApproval('approved_once')}
                      >
                        <IconCheck size={13} />
                        <span>允许本次 ⌘↵</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom Composer & Quick-Action Chips */}
            <div className="composer-dock">
              <div className="quick-chips">
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => handleInjectPrompt('补齐并发接管与重连对账的回归测试', 'test')}
                >
                  + 注入指令：补齐并发接管回归测试
                </button>
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() =>
                    handleInjectPrompt('针对 L278 评审批注：收敛状态时增加幂等保护锁', 'review')
                  }
                >
                  + 打包 Diff 行内评审意见发回修改
                </button>
              </div>

              <div className="composer-bar">
                <div className="composer-meta">
                  <span style={{ color: activeHarness.colorVar, fontWeight: 600 }}>
                    {activeHarness.model}
                  </span>
                  <span>推理 {activeHarness.effort}</span>
                  <span className="perm-pill">Worktree 内自动</span>
                </div>
                <span className="mono" style={{ fontSize: 11, color: 'var(--ink-4)' }}>
                  {activeHost === 'win' ? 'Win11-Workstation' : 'MacBook-Pro'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Inspector Pane */}
          <aside className="pane-right" aria-label="右侧审查与终端面板">
            <div className="inspector-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={inspectorTab === 'diff'}
                className={`insp-tab ${inspectorTab === 'diff' ? 'active' : ''}`}
                onClick={() => setInspectorTab('diff')}
              >
                Diff 审查 (+{diffStats.add})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inspectorTab === 'artifact'}
                className={`insp-tab ${inspectorTab === 'artifact' ? 'active' : ''}`}
                onClick={() => setInspectorTab('artifact')}
              >
                产物 handoff.md
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inspectorTab === 'pty'}
                className={`insp-tab ${inspectorTab === 'pty' ? 'active' : ''}`}
                onClick={() => setInspectorTab('pty')}
              >
                PTY 终端
              </button>
            </div>

            <div className="inspector-body">
              {inspectorTab === 'diff' ? (
                <>
                  <div className="diff-file-bar">
                    <span>sessions/service.ts</span>
                    <span>
                      <span className="diff-stat-add">+{diffStats.add}</span>{' '}
                      <span className="diff-stat-del">-{diffStats.del}</span>
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-4)', marginBottom: 8 }}>
                    点击任意代码行可添加行内评审批注并回传 Agent：
                  </div>
                  {diffLines.map((line, idx) => {
                    const key = `${line.no}-${idx}`;
                    const isSelected = selectedDiffLine === idx;
                    return (
                      <div key={key}>
                        <button
                          type="button"
                          className={`diff-line ${line.kind}`}
                          onClick={() => setSelectedDiffLine(isSelected ? null : idx)}
                        >
                          <span className="diff-line-no">{line.no}</span>
                          <span>
                            {line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : ' '}{' '}
                            {line.code}
                          </span>
                        </button>
                        {isSelected ? (
                          <div className="diff-comment-box">
                            <div>
                              行内批注 <span className="mono">L{line.no}</span>：请确保此处具备幂等性，避免断线重放重复触发。
                            </div>
                            <div className="diff-comment-actions">
                              <button
                                type="button"
                                className="btn-approve"
                                onClick={() =>
                                  handleInjectPrompt(
                                    `[Diff L${line.no}] 请确保此处状态收敛具备幂等性，避免断线重放重复触发`,
                                    'review',
                                  )
                                }
                              >
                                打包发回 Agent 修改
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </>
              ) : inspectorTab === 'artifact' ? (
                <pre className="artifact-pre">{handoffDoc}</pre>
              ) : (
                <pre className="artifact-pre">
{`$ cc-host doctor
[ok] outbound WSS -> https://cc.example.com (4ms, 30s heartbeat)
[ok] guardrails   -> shutdown/reboot hard-block armed (26 rules)
[ok] power        -> anti-sleep active (1 running worktree)
[ok] harnesses    -> codex · claude · droid · agy · dsh ready

$ git worktree list
~/workspace                              [main]
~/workspace/.worktrees/reconcile-takeover [agent/reconcile-takeover]`}
                </pre>
              )}
            </div>
          </aside>
        </div>
      ) : (
        /* iPhone PWA Synchronized Dual-Phone View */
        <div className="mobile-stage">
          {/* Phone 1: Inbox & One-Tap Approval */}
          <div className="phone-frame" aria-label="iPhone PWA 收件箱视图">
            <div className="phone-notch-bar">
              <span className="num">19:54</span>
              <div className="phone-island" aria-hidden="true" />
              <span className="num">5G 92%</span>
            </div>
            <div className="phone-header">
              <div className="phone-title">
                <LotusMark size={20} />
                <span>收件箱</span>
              </div>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ok)' }}>
                ● {activeHost === 'win' ? 'Win11-PC' : 'MacBook'}
              </span>
            </div>
            <div className="phone-body">
              <div className={`phone-card ${approval === 'pending' ? 'pending' : ''}`}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: 'var(--ink-3)',
                  }}
                >
                  <span style={{ color: activeHarness.colorVar, fontWeight: 600 }}>
                    ● {activeHarness.name}
                  </span>
                  <span>刚刚</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                  修复外部会话并发接管与状态对账
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    padding: '6px 8px',
                    borderRadius: 6,
                    background: 'var(--well)',
                    color: 'var(--ink-2)',
                  }}
                >
                  git push origin agent/reconcile-takeover
                </div>
                {approval === 'pending' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 6 }}>
                    <button
                      type="button"
                      className="btn-reject"
                      style={{ justifyContent: 'center' }}
                      onClick={() => handleResolveApproval('rejected')}
                    >
                      拒绝
                    </button>
                    <button
                      type="button"
                      className="btn-approve"
                      style={{ justifyContent: 'center' }}
                      onClick={() => handleResolveApproval('approved_once')}
                    >
                      允许本次
                    </button>
                  </div>
                ) : (
                  <span className={`status-badge ${statusBadge.cls}`}>{statusBadge.label}</span>
                )}
              </div>

              <div className="phone-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: 'var(--ink-3)',
                  }}
                >
                  <span>当前订阅额度 · {activeHarness.name}</span>
                  <span className="mono num">{quotaPct}%</span>
                </div>
                <div className="quota-track">
                  <div
                    className="quota-fill"
                    style={{ width: `${quotaPct}%`, background: activeHarness.colorVar }}
                  />
                </div>
                <button
                  type="button"
                  className="btn-approve-sub"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 2 }}
                  onClick={handleSimulateQuotaFailover}
                >
                  一键跨平台无损切换执行器
                </button>
              </div>
            </div>
            <div className="phone-tabbar">
              <span className="active">收件箱</span>
              <span>会话</span>
              <span>看板</span>
              <span>额度</span>
            </div>
          </div>

          {/* Phone 2: Mobile Thread & Diff Review */}
          <div className="phone-frame" aria-label="iPhone PWA 会话与 Diff 视图">
            <div className="phone-notch-bar">
              <span className="num">19:55</span>
              <div className="phone-island" aria-hidden="true" />
              <span className="num">5G 92%</span>
            </div>
            <div className="phone-header">
              <div className="phone-title" style={{ fontSize: 13 }}>
                <span>← 并发接管与状态对账</span>
              </div>
              <span className="mono num" style={{ fontSize: 11 }}>
                <span className="diff-stat-add">+{diffStats.add}</span>{' '}
                <span className="diff-stat-del">-{diffStats.del}</span>
              </span>
            </div>
            <div className="phone-body">
              <div className="msg-user" style={{ fontSize: 12, padding: '8px 11px' }}>
                跑完单测把 Diff 发我看一眼，没问题就推分支建 PR。
              </div>

              <div className="phone-card">
                <div style={{ fontSize: 11.5, fontWeight: 600, color: activeHarness.colorVar }}>
                  {activeHarness.name} · {activeHarness.model}
                </div>
                <div style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                  已完成互斥锁与启动对账，全部单测通过。点击下方可直接发回修订意见或审批推送：
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 10.5,
                    padding: '7px 8px',
                    borderRadius: 6,
                    background: 'var(--well)',
                    lineHeight: 1.55,
                  }}
                >
                  <div className="diff-stat-add">+ await this.pruneZeroTurnZombies(tasks);</div>
                  <div className="diff-stat-add">+ await this.dedupeExternalResumed(tasks);</div>
                  <div className="diff-stat-del">- return tasks.filter(isLive);</div>
                </div>
                <button
                  type="button"
                  className="quick-chip"
                  style={{ width: '100%', textAlign: 'center' }}
                  onClick={() => handleInjectPrompt('手机端行内批注：增加幂等保护锁', 'review')}
                >
                  + 发回行内 Diff 评审意见
                </button>
              </div>
            </div>
            <div className="phone-tabbar">
              <span>收件箱</span>
              <span className="active">会话</span>
              <span>Diff</span>
              <span>设置</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

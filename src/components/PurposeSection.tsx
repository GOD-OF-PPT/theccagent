import { useState } from 'react';
import { useReveal } from '../hooks/useReveal';
import { IconBranch, IconLock, IconPhone, IconSwitch, IconWorkflow } from './Icons';
import { SpotlightCard } from './SpotlightCard';

const PIPELINE_STEPS = [
  {
    step: '01 规划',
    executor: 'Claude Code · Opus',
    artifact: '.agents/task/plan.md',
    note: '输出技术方案与风险边界，供人工或下游读取',
  },
  {
    step: '02 实现',
    executor: 'Codex · gpt-6.2-sol',
    artifact: 'worktree 隔离改动',
    note: '在专属分支内完成编码与单元测试验证',
  },
  {
    step: '03 交叉审查',
    executor: 'Factory Droid · ACP',
    artifact: '.agents/task/review.md',
    note: '独立视角审阅 Diff，标注缺陷与改进建议',
  },
  {
    step: '04 闭环修复',
    executor: '自动循环直至通过',
    artifact: 'GitHub PR 就绪',
    note: '自动回传审查意见修复，监督者兜底防卡死',
  },
];

const QUOTA_CHAIN = [
  { id: 'claude', label: 'Claude Code · opus', pct: 100, status: '限流耗尽', group: 'opus-5.5 等价组' },
  { id: 'droid', label: 'Factory Droid · claude-opus-5-5', pct: 28, status: '首选接力', group: 'opus-5.5 等价组' },
  { id: 'agy', label: 'Antigravity · claude-opus-5-5-high', pct: 19, status: '等价热备', group: 'opus-5.5 等价组' },
  { id: 'codex', label: 'Codex · gpt-6.2-sol (xhigh)', pct: 41, status: '项目备选链', group: '默认降级链' },
];

const WORKTREES = [
  {
    branch: 'agent/feat-mcp',
    path: '.worktrees/feat-mcp',
    agent: 'Claude Code',
    diff: '+184 -19',
    status: 'PR #51 待合入',
  },
  {
    branch: 'agent/fix-wss',
    path: '.worktrees/fix-wss',
    agent: 'Codex',
    diff: '+62 -8',
    status: '单测 54/54 通过',
  },
  {
    branch: 'agent/ui-polish',
    path: '.worktrees/ui-polish',
    agent: 'Antigravity',
    diff: '+95 -14',
    status: 'Diff 行内审阅中',
  },
];

export function PurposeSection() {
  const { ref, visible } = useReveal<HTMLElement>();

  // Widget 1: Desktop session lock & mobile takeover
  const [desktopActive, setDesktopActive] = useState(true);
  const [takenOver, setTakenOver] = useState(false);

  // Widget 2: Multi-agent pipeline stepper
  const [pipeIdx, setPipeIdx] = useState(0);

  // Widget 3: Quota failover chain
  const [chainIdx, setChainIdx] = useState(1);

  // Widget 4: Worktree fan-out selector
  const [treeIdx, setTreeIdx] = useState(0);

  const activePipe = PIPELINE_STEPS[pipeIdx];
  const activeTree = WORKTREES[treeIdx];

  return (
    <section
      id="purpose"
      ref={ref}
      className={`section reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">TOOL PURPOSE · 工具用途</div>
          <h2 className="section-title">终结多工具割裂，随时随地掌控交付</h2>
          <p className="section-desc">
            把散落在本地终端与桌面端的各类 AI Coding Agent 收拢到一套统一工作台：日常外出用手机无缝接续，高并发需求交由多
            Agent 分工流水线隔离推进。
          </p>
        </div>

        <div className="bento-grid">
          {/* Card 1: Mobile Takeover */}
          <SpotlightCard>
            <div className="bento-card-content">
              <div className="bento-head">
                <div className="bento-icon-box">
                  <IconPhone size={20} />
                </div>
                <span className="bento-tag">External Takeover · PWA</span>
              </div>

              <div>
                <h3 className="bento-title">外出无缝接管桌面会话</h3>
                <p className="bento-desc">
                  增量扫描本机终端与桌面端开启的历史会话，接管前自动检测活跃进程锁防止双端写冲突；出门后在手机
                  PWA 一键原生 <code className="mono">resume</code> / <code className="mono">session/load</code> 无缝续聊。
                </p>
              </div>

              <div className="mini-demo">
                <div className="mini-demo-row">
                  <span style={{ fontSize: 12, color: 'var(--ink-2)', fontWeight: 550 }}>
                    {takenOver
                      ? '手机 PWA 已接管 · 托管运行中'
                      : desktopActive
                        ? '检测到电脑终端活跃进程锁'
                        : '桌面终端已退出 · 可安全接管'}
                  </span>
                  <span
                    className={`status-badge ${
                      takenOver ? 'ok' : desktopActive ? 'warn' : 'neutral'
                    }`}
                  >
                    <IconLock size={11} />
                    <span>{takenOver ? 'PWA 托管' : desktopActive ? '只读锁定' : '已解锁'}</span>
                  </span>
                </div>

                <div className="mini-demo-row">
                  <button
                    type="button"
                    className="btn-approve-sub"
                    onClick={() => {
                      setDesktopActive((v) => !v);
                      setTakenOver(false);
                    }}
                  >
                    {desktopActive ? '模拟关闭桌面终端' : '恢复桌面活跃态'}
                  </button>
                  <button
                    type="button"
                    className="btn-approve"
                    disabled={desktopActive || takenOver}
                    style={{ opacity: desktopActive || takenOver ? 0.45 : 1 }}
                    onClick={() => setTakenOver(true)}
                  >
                    {takenOver ? '已接管续跑' : '一键接管至手机 PWA'}
                  </button>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Card 2: Multi-Agent Pipelines & Manager MCP */}
          <SpotlightCard>
            <div className="bento-card-content">
              <div className="bento-head">
                <div className="bento-icon-box">
                  <IconWorkflow size={20} />
                </div>
                <span className="bento-tag">Pipelines · Manager MCP</span>
              </div>

              <div>
                <h3 className="bento-title">多 Agent 编排与交叉审查</h3>
                <p className="bento-desc">
                  内置「规划 → 实现 → 独立审查 → 修复」循环工作流与平台 MCP Server；支持经理 Agent
                  拆解子任务看板，经手机确认计划后按 DAG 并行推进。
                </p>
              </div>

              <div className="mini-demo">
                <div className="mini-stepper" role="tablist" aria-label="多 Agent 流水线步骤">
                  {PIPELINE_STEPS.map((s, idx) => (
                    <button
                      key={s.step}
                      type="button"
                      role="tab"
                      aria-selected={pipeIdx === idx}
                      className={`mini-step-btn ${pipeIdx === idx ? 'active' : ''}`}
                      onClick={() => setPipeIdx(idx)}
                    >
                      {s.step}
                    </button>
                  ))}
                </div>
                <div className="mini-detail">
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{activePipe.executor}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>
                      {activePipe.note}
                    </div>
                  </div>
                  <span className="bento-tag">{activePipe.artifact}</span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Card 3: Quota Guard & Seamless Handoff */}
          <SpotlightCard>
            <div className="bento-card-content">
              <div className="bento-head">
                <div className="bento-icon-box">
                  <IconSwitch size={20} />
                </div>
                <span className="bento-tag">Model Groups · Handoff</span>
              </div>

              <div>
                <h3 className="bento-title">跨平台额度感知与无感接力</h3>
                <p className="bento-desc">
                  实时聚合多平台订阅额度（80% 主动预警）；触发限流时优先按等价模型组（如三家互通{' '}
                  <code className="mono">opus-5.5</code>）或预设备选链生成 <code className="mono">handoff.md</code>{' '}
                  并自动桥接本地 MCP 与 Skill 原地接力。
                </p>
              </div>

              <div className="mini-demo" style={{ gap: 6 }}>
                {QUOTA_CHAIN.map((item, idx) => {
                  const active = chainIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`chain-item ${active ? 'active' : ''}`}
                      onClick={() => setChainIdx(idx)}
                    >
                      <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink)' }}>
                        {item.label}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 11, color: 'var(--ink-4)' }}>{item.group}</span>
                        <span
                          className={`status-badge ${
                            item.pct >= 100 ? 'err' : active ? 'ok' : 'neutral'
                          }`}
                        >
                          {item.pct}% · {item.status}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </SpotlightCard>

          {/* Card 4: Git Worktree Isolation & GitHub Loop */}
          <SpotlightCard>
            <div className="bento-card-content">
              <div className="bento-head">
                <div className="bento-icon-box">
                  <IconBranch size={20} />
                </div>
                <span className="bento-tag">Worktree · GitHub PR</span>
              </div>

              <div>
                <h3 className="bento-title">Worktree 并行隔离与 GitHub 闭环</h3>
                <p className="bento-desc">
                  每个任务默认派生独立 <code className="mono">git worktree</code> 与专属分支，并行改码互不覆盖；支持
                  Issue 一键转任务、Diff 多条行内评论发回修改及自动草拟 PR 描述一键交付。
                </p>
              </div>

              <div className="mini-demo">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {WORKTREES.map((w, idx) => (
                    <button
                      key={w.branch}
                      type="button"
                      className={`branch-btn ${treeIdx === idx ? 'active' : ''}`}
                      onClick={() => setTreeIdx(idx)}
                    >
                      {w.branch}
                    </button>
                  ))}
                </div>
                <div className="mini-detail">
                  <div>
                    <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink)' }}>
                      ~/{activeTree.path}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>
                      执行器：{activeTree.agent} · 独立目录零文件冲突
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="mono diff-stat-add num" style={{ fontSize: 12 }}>
                      {activeTree.diff}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--celadon-bright)' }}>
                      {activeTree.status}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}

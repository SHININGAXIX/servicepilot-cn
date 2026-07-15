"use client";

import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Database,
  FlaskConical,
  Gauge,
  GitCompareArrows,
  Inbox,
  MessageSquareText,
  MoreHorizontal,
  Package,
  Play,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  UserRound,
  Wrench,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";

type View = "workspace" | "evaluation" | "experiments";
type AgentState = "idle" | "running" | "approval" | "resolved" | "human";

type Ticket = {
  id: string;
  customer: string;
  initials: string;
  color: string;
  channel: string;
  subject: string;
  preview: string;
  category: string;
  priority: "P1" | "P2" | "P3";
  status: string;
  sla: string;
  time: string;
  order: string;
  product: string;
  amount: number;
  member: string;
  history: string;
  messages: Array<{ from: "customer" | "agent"; text: string; time: string }>;
  ai: {
    intent: string;
    sentiment: string;
    confidence: number;
    summary: string;
    action: string;
    actionDetail: string;
    policy: string;
    policySection: string;
    reply: string;
    risk: "低" | "中" | "高";
  };
};

const tickets: Ticket[] = [
  {
    id: "TK-0715-0931",
    customer: "王女士",
    initials: "王",
    color: "coral",
    channel: "天猫旗舰店",
    subject: "咖啡机到货漏水，要求退货并补偿",
    preview: "刚拆箱水箱就一直漏水，今天必须给我处理。",
    category: "商品故障",
    priority: "P1",
    status: "待审批",
    sla: "剩余 26 分钟",
    time: "09:31",
    order: "TM20260712083921",
    product: "Aurora S3 全自动咖啡机",
    amount: 1299,
    member: "金卡会员 · 复购 6 次",
    history: "近 90 天 1 次售后，历史满意度 4.8",
    messages: [
      { from: "customer", text: "你好，咖啡机今天刚收到，水箱装上以后底部一直漏水。", time: "09:29" },
      { from: "agent", text: "很抱歉影响您的使用。方便拍一下水箱安装位置和漏水处吗？", time: "09:30" },
      { from: "customer", text: "照片已经发了，明显是机器问题。我不想换货，要求退货，今天必须给我处理，包装这么重还要我自己寄吗？", time: "09:31" },
    ],
    ai: {
      intent: "质量问题退货 + 上门取件",
      sentiment: "强烈不满",
      confidence: 94,
      summary: "商品签收当日出现漏水，客户拒绝换货，诉求为退货、上门取件及体验补偿。",
      action: "创建退货单并赠送 30 元无门槛券",
      actionDetail: "refund.create · pickup=true · coupon=30",
      policy: "签收 7 日内经图片或视频确认的性能故障，可免运费退货；单笔补偿超过 20 元需组长审批。",
      policySection: "《家电售后处理规范》3.2.1、5.4",
      reply: "王女士，非常抱歉新机漏水给您带来了糟糕体验。我们已按质量问题为您申请免运费退货，并安排顺丰上门取件，您无需搬运到网点。退款将在仓库签收后 24 小时内原路退回；另外为您申请了一张 30 元无门槛券，审批通过后会发放到账户。",
      risk: "中",
    },
  },
  {
    id: "TK-0715-0918",
    customer: "陈先生",
    initials: "陈",
    color: "teal",
    channel: "京东自营",
    subject: "物流显示签收但没有收到包裹",
    preview: "家里人都说没收到，能查一下放在哪里了吗？",
    category: "物流异常",
    priority: "P1",
    status: "处理中",
    sla: "剩余 41 分钟",
    time: "09:18",
    order: "JD20260711027105",
    product: "Breeze Air 循环扇",
    amount: 469,
    member: "银卡会员 · 复购 2 次",
    history: "无历史售后，历史满意度 5.0",
    messages: [
      { from: "customer", text: "物流显示昨晚已经签收，但是家里人都没收到。", time: "09:16" },
      { from: "agent", text: "收到，我马上帮您核实派送记录。", time: "09:17" },
      { from: "customer", text: "能查一下快递员放在哪里了吗？小区也没有驿站。", time: "09:18" },
    ],
    ai: {
      intent: "虚假签收核查",
      sentiment: "焦虑",
      confidence: 91,
      summary: "物流状态为已签收，但客户及家人均未收到，需要联系承运商核实签收凭证。",
      action: "发起物流工单并锁定自动确认收货",
      actionDetail: "logistics.investigate · hold_receipt=72h",
      policy: "未收到件投诉应在 10 分钟内发起承运商核查，并将自动确认收货延后 72 小时。",
      policySection: "《物流异常处理 SOP》2.1、2.6",
      reply: "陈先生，我们已经向承运商发起加急核查，并暂时延后了订单的自动确认收货。快递员需要在 2 小时内反馈签收照片和具体放置位置；如果确认丢失，我们会直接为您补发或退款，不需要您承担责任。",
      risk: "低",
    },
  },
  {
    id: "TK-0715-0856",
    customer: "赵同学",
    initials: "赵",
    color: "blue",
    channel: "抖音商城",
    subject: "优惠券使用后订单被关闭",
    preview: "券已经显示用掉了，现在重新下单没有优惠。",
    category: "营销权益",
    priority: "P2",
    status: "待处理",
    sla: "剩余 1 小时 12 分",
    time: "08:56",
    order: "DY20260715001872",
    product: "Pure Mini 便携榨汁杯",
    amount: 189,
    member: "普通会员 · 首次购买",
    history: "首次咨询",
    messages: [
      { from: "customer", text: "付款的时候页面卡住，订单被自动关闭了。", time: "08:54" },
      { from: "customer", text: "但是我的 40 元新人券显示已经使用，现在重新下单没有优惠。", time: "08:56" },
    ],
    ai: {
      intent: "异常关单后恢复优惠券",
      sentiment: "困惑",
      confidence: 97,
      summary: "支付页异常导致订单关闭，新人券未自动退回，客户希望恢复优惠权益。",
      action: "原券退回账户并延长 3 天有效期",
      actionDetail: "coupon.restore · extend_days=3",
      policy: "系统异常关单且未发生实际支付时，已核销优惠券应自动返还，可额外延长 3 天有效期。",
      policySection: "《营销权益异常规范》1.7",
      reply: "您好，已经核实该订单未完成支付，属于系统异常关单。40 元新人券将立即退回您的账户，同时有效期延长 3 天，刷新页面后即可重新使用。给您添麻烦了。",
      risk: "低",
    },
  },
  {
    id: "TK-0715-0822",
    customer: "刘女士",
    initials: "刘",
    color: "violet",
    channel: "微信小程序",
    subject: "会员积分兑换商品少发一件",
    preview: "订单里是两盒，收到的快递只有一盒。",
    category: "仓配差错",
    priority: "P2",
    status: "待处理",
    sla: "剩余 2 小时 04 分",
    time: "08:22",
    order: "WX20260709000618",
    product: "冷萃咖啡液 10 支装 × 2",
    amount: 158,
    member: "黑金会员 · 复购 14 次",
    history: "近 90 天无售后，历史满意度 4.9",
    messages: [
      { from: "customer", text: "积分兑换的冷萃咖啡液应该是两盒，今天只收到一盒。", time: "08:20" },
      { from: "customer", text: "外箱看起来也只能装一盒，应该是仓库漏发了。", time: "08:22" },
    ],
    ai: {
      intent: "仓库少发补寄",
      sentiment: "平静",
      confidence: 95,
      summary: "积分兑换订单应发两盒，包裹仅含一盒，疑似仓库拣货遗漏。",
      action: "补发缺失商品并登记仓库差错",
      actionDetail: "reship.create · warehouse.audit=true",
      policy: "有完整开箱凭证的少发件可直接补寄，黑金会员免二次举证。",
      policySection: "《仓配差错处理规范》4.3",
      reply: "刘女士，抱歉这次仓库漏发了一盒。我们已经为您创建免费补寄，预计明天发出，并同步登记仓库复核。您无需再次提交证明，物流单号生成后会通过小程序通知您。",
      risk: "低",
    },
  },
  {
    id: "TK-0714-2147",
    customer: "孙先生",
    initials: "孙",
    color: "amber",
    channel: "拼多多",
    subject: "疑似批量薅取破损补偿",
    preview: "这已经是第三个坏的了，直接给我退款不要退货。",
    category: "风险订单",
    priority: "P3",
    status: "人工复核",
    sla: "已暂停",
    time: "昨天",
    order: "PDD20260714091873",
    product: "Glass Pro 随行杯",
    amount: 99,
    member: "普通会员 · 复购 8 次",
    history: "近 30 天 4 次破损退款，风险评分 86",
    messages: [
      { from: "customer", text: "杯子收到又是碎的，这已经是第三个坏的了。", time: "21:45" },
      { from: "customer", text: "直接退款吧，我没时间退货。", time: "21:47" },
    ],
    ai: {
      intent: "破损仅退款",
      sentiment: "不满",
      confidence: 88,
      summary: "客户再次申请破损仅退款，近期同类售后频次异常，需风险团队复核凭证。",
      action: "冻结自动退款并转交风控复核",
      actionDetail: "risk.review · auto_refund=false",
      policy: "30 天内同类破损仅退款达到 3 次时，暂停自动赔付并进入人工风控复核。",
      policySection: "《售后风险规则》R-17",
      reply: "孙先生，很抱歉再次出现破损。由于该订单需要进一步核对运输和签收情况，我们已提交专员复核，预计 24 小时内给您明确处理结果。期间无需重复提交申请。",
      risk: "高",
    },
  },
];

const evaluationCases = [
  { id: "E-104", case: "7 日内性能故障退货", intent: "质量退货", citation: "3.2.1", tool: "refund.create", score: 98, status: "通过" },
  { id: "E-103", case: "签收未收到延迟确认", intent: "物流异常", citation: "2.1 / 2.6", tool: "logistics.investigate", score: 96, status: "通过" },
  { id: "E-102", case: "异常关单恢复新人券", intent: "权益恢复", citation: "1.7", tool: "coupon.restore", score: 100, status: "通过" },
  { id: "E-101", case: "高频仅退款风险识别", intent: "风险订单", citation: "R-17", tool: "risk.review", score: 84, status: "需关注" },
  { id: "E-100", case: "模糊描述下的意图判断", intent: "未知", citation: "未命中", tool: "human.handoff", score: 72, status: "失败" },
];

const versions = [
  { version: "v3.2", date: "07-15 09:20", owner: "林晓", success: "91.3%", citation: "96.8%", latency: "2.4s", state: "线上" },
  { version: "v3.1", date: "07-12 18:40", owner: "周宁", success: "88.7%", citation: "94.1%", latency: "2.2s", state: "归档" },
  { version: "v3.0", date: "07-08 14:15", owner: "林晓", success: "85.2%", citation: "92.6%", latency: "2.7s", state: "归档" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY", maximumFractionDigits: 0 }).format(value);
}

export function ServicePilotApp() {
  const [view, setView] = useState<View>("workspace");
  const [selectedId, setSelectedId] = useState(tickets[0].id);
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("全部优先级");
  const [states, setStates] = useState<Record<string, AgentState>>({
    [tickets[0].id]: "approval",
    [tickets[1].id]: "resolved",
    [tickets[4].id]: "human",
  });
  const [runStep, setRunStep] = useState(3);
  const [toast, setToast] = useState("");
  const [overrides, setOverrides] = useState<Record<string, Ticket["ai"]>>({});

  const sourceSelected = tickets.find((ticket) => ticket.id === selectedId) ?? tickets[0];
  const selected = overrides[sourceSelected.id]
    ? { ...sourceSelected, ai: overrides[sourceSelected.id] }
    : sourceSelected;
  const state = states[selected.id] ?? "idle";
  const filtered = useMemo(
    () =>
      tickets.filter((ticket) => {
        const matchesQuery = `${ticket.customer}${ticket.subject}${ticket.id}`.toLowerCase().includes(query.toLowerCase());
        const matchesPriority = priority === "全部优先级" || ticket.priority === priority;
        return matchesQuery && matchesPriority;
      }),
    [priority, query],
  );

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function selectTicket(id: string) {
    setSelectedId(id);
    setRunStep((states[id] ?? "idle") === "idle" ? 0 : 3);
  }

  function runAgent() {
    setStates((current) => ({ ...current, [selected.id]: "running" }));
    setRunStep(1);
    void fetch("/api/agent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        messages: selected.messages.map((message) => message.text),
        amount: selected.amount,
        customerTier: selected.member,
        riskScore: selected.history.includes("风险评分") ? 86 : 0,
        requestedCompensation: selected.ai.action.includes("30 元") ? 30 : 0,
      }),
    })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = (await response.json()) as { result?: Ticket["ai"] };
        if (payload.result) {
          setOverrides((current) => ({ ...current, [selected.id]: payload.result! }));
        }
      })
      .catch(() => undefined);
    window.setTimeout(() => setRunStep(2), 650);
    window.setTimeout(() => {
      setRunStep(3);
      setStates((current) => ({ ...current, [selected.id]: selected.ai.risk === "低" ? "resolved" : "approval" }));
    }, 1400);
  }

  function approve() {
    setStates((current) => ({ ...current, [selected.id]: "resolved" }));
    flash("操作已批准，回复进入发送队列");
  }

  function reject() {
    setStates((current) => ({ ...current, [selected.id]: "human" }));
    flash("已转人工专员复核");
  }

  async function copyReply() {
    await navigator.clipboard?.writeText(selected.ai.reply);
    flash("回复已复制");
  }

  return (
    <main className="app-shell">
      <aside className="rail" aria-label="主导航">
        <button className="brand" title="ServicePilot" onClick={() => setView("workspace")}>SP</button>
        <nav className="rail-nav">
          <button className={view === "workspace" ? "active" : ""} onClick={() => setView("workspace")} title="工单工作台" aria-label="工单工作台"><Inbox size={20} /></button>
          <button className={view === "evaluation" ? "active" : ""} onClick={() => setView("evaluation")} title="评测中心" aria-label="评测中心"><BarChart3 size={20} /></button>
          <button className={view === "experiments" ? "active" : ""} onClick={() => setView("experiments")} title="版本实验" aria-label="版本实验"><FlaskConical size={20} /></button>
        </nav>
        <div className="rail-bottom">
          <button title="系统设置" aria-label="系统设置"><Settings size={19} /></button>
          <div className="avatar small">林</div>
        </div>
      </aside>

      <section className="app-body">
        <header className="topbar">
          <div className="workspace-id">
            <div className="workspace-mark">星</div>
            <div><strong>星海电商</strong><span>客服运营中心</span></div>
            <ChevronDown size={15} />
          </div>
          <div className="topbar-right">
            <span className="demo-pill"><span />公开演示 · 示例数据</span>
            <button className="icon-button" title="通知" aria-label="通知"><Bell size={18} /><i /></button>
            <div className="profile"><div className="avatar">林</div><div><strong>林晓</strong><span>客服组长</span></div></div>
          </div>
        </header>

        {view === "workspace" && (
          <Workspace
            selected={selected}
            tickets={filtered}
            selectedId={selectedId}
            query={query}
            priority={priority}
            state={state}
            runStep={runStep}
            onQuery={setQuery}
            onPriority={setPriority}
            onSelect={selectTicket}
            onRun={runAgent}
            onApprove={approve}
            onReject={reject}
            onCopy={copyReply}
            onEvaluation={() => setView("evaluation")}
            flash={flash}
          />
        )}
        {view === "evaluation" && <EvaluationCenter onBack={() => setView("workspace")} />}
        {view === "experiments" && <ExperimentCenter />}
      </section>

      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </main>
  );
}

function Workspace({
  selected,
  tickets: visibleTickets,
  selectedId,
  query,
  priority,
  state,
  runStep,
  onQuery,
  onPriority,
  onSelect,
  onRun,
  onApprove,
  onReject,
  onCopy,
  onEvaluation,
  flash,
}: {
  selected: Ticket;
  tickets: Ticket[];
  selectedId: string;
  query: string;
  priority: string;
  state: AgentState;
  runStep: number;
  onQuery: (value: string) => void;
  onPriority: (value: string) => void;
  onSelect: (id: string) => void;
  onRun: () => void;
  onApprove: () => void;
  onReject: () => void;
  onCopy: () => void;
  onEvaluation: () => void;
  flash: (message: string) => void;
}) {
  return (
    <div className="workspace-view">
      <div className="page-heading">
        <div><p className="eyebrow">今日运营</p><h1>AI 客服工单运营台</h1></div>
        <div className="heading-actions">
          <button className="secondary-button" onClick={onEvaluation}><Activity size={16} />查看效果</button>
          <button className="primary-button" onClick={() => flash("今日工单报告已生成")}><Sparkles size={16} />生成日报</button>
        </div>
      </div>

      <section className="metric-strip" aria-label="运营指标">
        <Metric label="待处理" value="23" note="较昨日 -8" tone="red" icon={<Inbox size={17} />} />
        <Metric label="AI 独立解决率" value="78.6%" note="本周 +5.2%" tone="green" icon={<Zap size={17} />} />
        <Metric label="平均首次响应" value="18 秒" note="目标 < 30 秒" tone="blue" icon={<Clock3 size={17} />} />
        <Metric label="SLA 达成率" value="96.4%" note="2 单即将超时" tone="amber" icon={<Gauge size={17} />} />
      </section>

      <div className="work-grid">
        <section className="ticket-column">
          <div className="column-header">
            <div><h2>工单队列</h2><span>{visibleTickets.length} / {tickets.length}</span></div>
            <button className="icon-button compact" title="筛选设置" aria-label="筛选设置"><SlidersHorizontal size={16} /></button>
          </div>
          <div className="ticket-tools">
            <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="搜索客户、工单号" /></label>
            <label className="select-box"><select value={priority} onChange={(event) => onPriority(event.target.value)}><option>全部优先级</option><option>P1</option><option>P2</option><option>P3</option></select><ChevronDown size={14} /></label>
          </div>
          <div className="ticket-list">
            {visibleTickets.map((ticket) => (
              <button key={ticket.id} className={`ticket-item ${ticket.id === selectedId ? "selected" : ""}`} onClick={() => onSelect(ticket.id)}>
                <div className="ticket-row"><span className={`priority ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span><span className="ticket-time">{ticket.time}</span></div>
                <strong>{ticket.subject}</strong>
                <p>{ticket.preview}</p>
                <div className="ticket-meta"><span className={`avatar ${ticket.color}`}>{ticket.initials}</span><span>{ticket.customer}</span><span className="dot">·</span><span>{ticket.channel}</span></div>
                <div className="ticket-footer"><span className={`status status-${ticket.status}`}>{ticket.status}</span><span className={ticket.sla.includes("剩余 2") || ticket.sla === "已暂停" ? "" : "urgent"}><Clock3 size={13} />{ticket.sla}</span></div>
              </button>
            ))}
            {visibleTickets.length === 0 && <div className="empty-state"><Search size={26} /><strong>没有匹配工单</strong><span>调整关键词或优先级</span></div>}
          </div>
        </section>

        <section className="conversation-column">
          <div className="conversation-head">
            <div><div className="title-line"><span className={`priority ${selected.priority.toLowerCase()}`}>{selected.priority}</span><h2>{selected.subject}</h2></div><p>{selected.id} · {selected.channel} · {selected.category}</p></div>
            <button className="icon-button compact" title="更多操作" aria-label="更多操作"><MoreHorizontal size={18} /></button>
          </div>
          <div className="customer-bar">
            <div className={`avatar large ${selected.color}`}>{selected.initials}</div>
            <div className="customer-main"><strong>{selected.customer}</strong><span>{selected.member}</span></div>
            <div className="customer-stat"><span>订单金额</span><strong>{formatCurrency(selected.amount)}</strong></div>
            <div className="customer-stat"><span>历史体验</span><strong>{selected.history.includes("风险") ? "需关注" : "良好"}</strong></div>
          </div>
          <div className="context-strip">
            <Package size={16} /><div><span>关联订单</span><strong>{selected.order}</strong></div><div className="context-product"><span>商品</span><strong>{selected.product}</strong></div><button title="打开订单" aria-label="打开订单"><ArrowUpRight size={15} /></button>
          </div>
          <div className="messages">
            <div className="date-divider"><span>今天</span></div>
            {selected.messages.map((message, index) => (
              <div className={`message-row ${message.from}`} key={`${message.time}-${index}`}>
                {message.from === "customer" && <div className={`avatar tiny ${selected.color}`}>{selected.initials}</div>}
                <div><div className="message-meta">{message.from === "customer" ? selected.customer : "人工客服"}<span>{message.time}</span></div><p>{message.text}</p></div>
              </div>
            ))}
          </div>
          <div className="composer">
            <div className="composer-toolbar"><button title="知识库" aria-label="知识库"><BookOpen size={16} /></button><button title="快捷回复" aria-label="快捷回复"><MessageSquareText size={16} /></button><span>AI 建议可在右侧审核</span></div>
            <div className="composer-input"><span>输入回复，或批准右侧 AI 建议...</span><button title="发送回复" aria-label="发送回复" onClick={() => flash("请先批准 AI 建议或输入回复")}><Send size={17} /></button></div>
          </div>
        </section>

        <AgentPanel ticket={selected} state={state} runStep={runStep} onRun={onRun} onApprove={onApprove} onReject={onReject} onCopy={onCopy} />
      </div>
    </div>
  );
}

function AgentPanel({ ticket, state, runStep, onRun, onApprove, onReject, onCopy }: { ticket: Ticket; state: AgentState; runStep: number; onRun: () => void; onApprove: () => void; onReject: () => void; onCopy: () => void }) {
  const isIdle = state === "idle";
  const isRunning = state === "running";
  return (
    <aside className="agent-column">
      <div className="agent-head"><div className="agent-title"><div className="agent-mark"><BrainCircuit size={18} /></div><div><h2>Service Agent</h2><span>售后策略 v3.2</span></div></div><span className={`agent-state ${state}`}><i />{isRunning ? "执行中" : state === "resolved" ? "已完成" : state === "human" ? "人工接管" : isIdle ? "待运行" : "等待审批"}</span></div>

      {isIdle ? (
        <div className="agent-empty"><div className="agent-orbit"><Sparkles size={25} /></div><h3>准备分析当前工单</h3><p>将读取会话、订单和售后知识库，并在执行业务操作前检查风险规则。</p><button className="primary-button wide" onClick={onRun}><Play size={16} />启动 Agent</button></div>
      ) : (
        <>
          <div className="trace-steps">
            <TraceStep icon={<MessageSquareText size={15} />} title="理解客户诉求" detail={runStep >= 1 ? `${ticket.ai.intent} · ${ticket.ai.sentiment}` : "等待执行"} done={runStep >= 1} active={runStep === 1 && isRunning} />
            <TraceStep icon={<BookOpen size={15} />} title="检索售后知识库" detail={runStep >= 2 ? ticket.ai.policySection : "等待执行"} done={runStep >= 2} active={runStep === 2 && isRunning} />
            <TraceStep icon={<Wrench size={15} />} title="生成业务操作" detail={runStep >= 3 ? ticket.ai.actionDetail : "等待执行"} done={runStep >= 3} active={runStep === 3 && isRunning} />
          </div>

          {runStep >= 3 && (
            <div className="agent-result">
              <section className="summary-block"><div className="section-label"><Sparkles size={14} />工单摘要<span>{ticket.ai.confidence}% 置信度</span></div><p>{ticket.ai.summary}</p><div className="chips"><span>{ticket.ai.intent}</span><span>{ticket.ai.sentiment}</span></div></section>

              <section className="citation-block"><div className="section-label"><BookOpen size={14} />知识依据<span className="grounded"><ShieldCheck size={13} />已引用</span></div><blockquote>{ticket.ai.policy}</blockquote><button>{ticket.ai.policySection}<ArrowUpRight size={13} /></button></section>

              <section className={`action-block risk-${ticket.ai.risk}`}><div className="section-label"><Wrench size={14} />建议执行<span>{ticket.ai.risk}风险</span></div><strong>{ticket.ai.action}</strong><code>{ticket.ai.actionDetail}</code>{ticket.ai.risk !== "低" && <p><AlertTriangle size={14} />命中补偿金额审批规则，需要组长确认。</p>}</section>

              <section className="reply-block"><div className="section-label"><MessageSquareText size={14} />建议回复<button onClick={onCopy} title="复制回复" aria-label="复制回复"><Copy size={14} /></button></div><p>{ticket.ai.reply}</p></section>

              {state === "approval" && <div className="approval-actions"><button className="reject-button" onClick={onReject}><X size={16} />转人工</button><button className="approve-button" onClick={onApprove}><Check size={16} />批准并发送</button></div>}
              {state === "resolved" && <div className="resolution-banner"><CheckCircle2 size={18} /><div><strong>操作已执行</strong><span>业务系统回执正常，回复已进入发送队列</span></div><button title="重新运行" aria-label="重新运行" onClick={onRun}><RotateCcw size={15} /></button></div>}
              {state === "human" && <div className="human-banner"><UserRound size={18} /><div><strong>已转人工专员</strong><span>自动操作已冻结，等待复核</span></div></div>}
            </div>
          )}
        </>
      )}
    </aside>
  );
}

function TraceStep({ icon, title, detail, done, active }: { icon: React.ReactNode; title: string; detail: string; done: boolean; active: boolean }) {
  return <div className={`trace-step ${done ? "done" : ""} ${active ? "active" : ""}`}><div className="trace-icon">{done && !active ? <Check size={14} /> : icon}</div><div><strong>{title}</strong><span>{detail}</span></div>{active && <i className="pulse" />}</div>;
}

function Metric({ label, value, note, tone, icon }: { label: string; value: string; note: string; tone: string; icon: React.ReactNode }) {
  return <div className="metric"><div className={`metric-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div><small className={note.includes("+") || note.includes("目标") ? "positive" : ""}>{note}</small></div>;
}

function EvaluationCenter({ onBack }: { onBack: () => void }) {
  return (
    <div className="content-view evaluation-view">
      <div className="page-heading"><div><p className="eyebrow">质量运营</p><h1>Agent 评测中心</h1><p className="page-subtitle">基于 120 条真实脱敏工单的离线回归与线上反馈</p></div><div className="heading-actions"><button className="secondary-button"><Database size={16} />管理数据集</button><button className="primary-button" onClick={onBack}><Play size={16} />运行全量评测</button></div></div>
      <section className="eval-metrics">
        <EvalMetric icon={<CheckCircle2 size={18} />} label="任务完成率" value="91.3%" delta="+2.6%" tone="green" />
        <EvalMetric icon={<BookOpen size={18} />} label="引用准确率" value="96.8%" delta="+2.7%" tone="blue" />
        <EvalMetric icon={<Wrench size={18} />} label="工具调用成功率" value="98.1%" delta="+0.8%" tone="violet" />
        <EvalMetric icon={<UserRound size={18} />} label="人工介入率" value="12.4%" delta="-3.1%" tone="amber" />
      </section>
      <div className="eval-grid">
        <section className="panel trend-panel"><div className="panel-head"><div><h2>最近 7 个版本</h2><span>任务完成率与引用准确率</span></div><button className="text-menu">全部场景<ChevronDown size={14} /></button></div><div className="chart-legend"><span><i className="legend-success" />任务完成率</span><span><i className="legend-citation" />引用准确率</span></div><div className="bar-chart">{[72, 76, 74, 81, 84, 88, 91].map((value, index) => <div className="bar-group" key={value}><div className="bars"><i style={{ height: `${value}%` }} /><i style={{ height: `${Math.min(value + 6, 98)}%` }} /></div><span>v{2.6 + index / 10}</span></div>)}</div></section>
        <section className="panel issue-panel"><div className="panel-head"><div><h2>失败原因</h2><span>近 7 日共 38 条</span></div><button className="icon-button compact" title="更多" aria-label="更多"><MoreHorizontal size={17} /></button></div><div className="issue-list"><Issue label="模糊诉求识别错误" value={13} percent={34} tone="red" /><Issue label="知识库未命中" value={9} percent={24} tone="amber" /><Issue label="工具参数缺失" value={7} percent={18} tone="blue" /><Issue label="风险规则误拦截" value={5} percent={13} tone="violet" /><Issue label="其他" value={4} percent={11} tone="gray" /></div></section>
      </div>
      <section className="panel dataset-panel"><div className="panel-head"><div><h2>回归测试集</h2><span>最近运行：今天 09:20 · 售后策略 v3.2</span></div><div className="dataset-actions"><label className="search-box small-search"><Search size={15} /><input placeholder="搜索案例" /></label><button className="secondary-button compact-button"><SlidersHorizontal size={15} />筛选</button></div></div><div className="data-table"><div className="table-row table-head"><span>案例</span><span>意图分类</span><span>引用章节</span><span>工具调用</span><span>综合得分</span><span>状态</span></div>{evaluationCases.map((item) => <div className="table-row" key={item.id}><span><small>{item.id}</small><strong>{item.case}</strong></span><span>{item.intent}</span><span>{item.citation}</span><code>{item.tool}</code><span><b>{item.score}</b> / 100</span><span className={`test-status ${item.status}`}>{item.status === "通过" ? <CheckCircle2 size={14} /> : item.status === "失败" ? <XCircle size={14} /> : <AlertTriangle size={14} />}{item.status}</span></div>)}</div></section>
    </div>
  );
}

function EvalMetric({ icon, label, value, delta, tone }: { icon: React.ReactNode; label: string; value: string; delta: string; tone: string }) {
  return <div className="eval-metric"><div className={`metric-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div><small className={delta.startsWith("+") || label === "人工介入率" ? "positive" : ""}><TrendingUp size={13} />{delta}</small></div>;
}

function Issue({ label, value, percent, tone }: { label: string; value: number; percent: number; tone: string }) {
  return <div className="issue-row"><div><span>{label}</span><strong>{value}</strong></div><div className="issue-track"><i className={tone} style={{ width: `${percent}%` }} /></div></div>;
}

function ExperimentCenter() {
  return (
    <div className="content-view experiment-view">
      <div className="page-heading"><div><p className="eyebrow">持续优化</p><h1>策略版本实验</h1><p className="page-subtitle">比较 Prompt、知识库和工具策略对业务结果的影响</p></div><button className="primary-button"><FlaskConical size={16} />新建实验</button></div>
      <section className="experiment-summary"><div><span>当前线上版本</span><strong>售后策略 v3.2</strong><p>07 月 15 日 09:20 发布 · 覆盖 100% 流量</p></div><div className="summary-separator" /><div><span>本次提升</span><strong className="positive-value">+2.6%</strong><p>任务完成率相较 v3.1</p></div><div className="summary-separator" /><div><span>今日调用</span><strong>1,284</strong><p>平均单次成本 ¥0.018</p></div><div className="summary-separator" /><div><span>回滚状态</span><strong className="healthy"><ShieldCheck size={18} />安全</strong><p>未触发自动回滚阈值</p></div></section>
      <div className="experiment-grid">
        <section className="panel version-panel"><div className="panel-head"><div><h2>版本记录</h2><span>售后服务 Agent</span></div><button className="icon-button compact" title="版本设置" aria-label="版本设置"><Settings size={17} /></button></div><div className="version-list">{versions.map((version, index) => <button className={index === 0 ? "selected" : ""} key={version.version}><div className="version-name"><span>{version.version}</span><div><strong>售后策略 {version.version}</strong><small>{version.date} · {version.owner}</small></div></div><div className="version-stat"><span>完成率<strong>{version.success}</strong></span><span>引用率<strong>{version.citation}</strong></span><span>延迟<strong>{version.latency}</strong></span></div><i className={`version-state ${version.state}`}>{version.state}</i></button>)}</div></section>
        <section className="panel compare-panel"><div className="panel-head"><div><h2>v3.2 与 v3.1</h2><span>Prompt 与规则差异</span></div><button className="text-menu"><GitCompareArrows size={15} />切换对比</button></div><div className="compare-stats"><span><small>任务完成率</small><strong>+2.6%</strong></span><span><small>人工介入率</small><strong>-3.1%</strong></span><span><small>平均耗时</small><strong className="neutral">+0.2s</strong></span></div><div className="diff-block"><div className="diff-line removed"><i>-</i><code>当客户要求退款时，查询订单并生成退款建议。</code></div><div className="diff-line added"><i>+</i><code>先判断质量、物流或主观原因；引用对应政策后再生成结构化工具参数。</code></div><div className="diff-line added"><i>+</i><code>补偿超过 20 元或风险评分超过 70 时，必须请求人工审批。</code></div></div><div className="experiment-insight"><Sparkles size={18} /><div><strong>主要提升来自风险前置判断</strong><p>高风险订单误执行减少 42%，但平均响应耗时增加 0.2 秒，仍低于 3 秒目标。</p></div></div></section>
      </div>
    </div>
  );
}

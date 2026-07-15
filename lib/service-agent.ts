export type AgentRequest = {
  messages: string[];
  amount?: number;
  customerTier?: string;
  riskScore?: number;
  requestedCompensation?: number;
};

export type AgentResult = {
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

type Policy = {
  id: string;
  intent: string;
  keywords: string[];
  action: string;
  actionDetail: string;
  text: string;
  reply: string;
};

const policies: Policy[] = [
  {
    id: "《家电售后处理规范》3.2.1、5.4",
    intent: "质量问题退货 + 上门取件",
    keywords: ["漏水", "故障", "坏", "退货", "质量", "上门"],
    action: "创建退货单并安排上门取件",
    actionDetail: "refund.create · pickup=true",
    text: "签收 7 日内经图片或视频确认的性能故障，可免运费退货；单笔补偿超过 20 元需组长审批。",
    reply: "非常抱歉商品故障给您带来了糟糕体验。我们已按质量问题为您申请免运费退货，并安排顺丰上门取件，您无需搬运到网点。退款将在仓库签收后 24 小时内原路退回。",
  },
  {
    id: "《物流异常处理 SOP》2.1、2.6",
    intent: "虚假签收核查",
    keywords: ["签收", "没收到", "未收到", "快递", "放在哪里", "物流"],
    action: "发起物流工单并锁定自动确认收货",
    actionDetail: "logistics.investigate · hold_receipt=72h",
    text: "未收到件投诉应在 10 分钟内发起承运商核查，并将自动确认收货延后 72 小时。",
    reply: "我们已经向承运商发起加急核查，并暂时延后了订单的自动确认收货。快递员需要在 2 小时内反馈签收凭证；如果确认丢失，我们会直接为您补发或退款。",
  },
  {
    id: "《营销权益异常规范》1.7",
    intent: "异常关单后恢复优惠券",
    keywords: ["优惠券", "新人券", "订单关闭", "重新下单", "优惠"],
    action: "原券退回账户并延长 3 天有效期",
    actionDetail: "coupon.restore · extend_days=3",
    text: "系统异常关单且未发生实际支付时，已核销优惠券应自动返还，可额外延长 3 天有效期。",
    reply: "已经核实该订单未完成支付，属于系统异常关单。优惠券将立即退回您的账户，同时有效期延长 3 天，刷新页面后即可重新使用。",
  },
  {
    id: "《仓配差错处理规范》4.3",
    intent: "仓库少发补寄",
    keywords: ["少发", "漏发", "只有一盒", "缺少", "少一件"],
    action: "补发缺失商品并登记仓库差错",
    actionDetail: "reship.create · warehouse.audit=true",
    text: "有完整开箱凭证的少发件可直接补寄，黑金会员免二次举证。",
    reply: "抱歉这次仓库出现漏发。我们已经为您创建免费补寄，并同步登记仓库复核。物流单号生成后会通过原渠道通知您。",
  },
  {
    id: "《售后风险规则》R-17",
    intent: "高频破损仅退款复核",
    keywords: ["第三个", "又是碎", "不要退货", "直接退款", "第三次"],
    action: "冻结自动退款并转交风控复核",
    actionDetail: "risk.review · auto_refund=false",
    text: "30 天内同类破损仅退款达到 3 次时，暂停自动赔付并进入人工风控复核。",
    reply: "很抱歉再次出现破损。由于该订单需要进一步核对运输和签收情况，我们已提交专员复核，预计 24 小时内给您明确处理结果。",
  },
];

function scorePolicy(policy: Policy, text: string) {
  return policy.keywords.reduce((score, keyword) => score + (text.includes(keyword) ? 1 : 0), 0);
}

function detectSentiment(text: string) {
  if (/必须|糟糕|投诉|第三个|一直|马上/.test(text)) return "强烈不满";
  if (/没收到|怎么办|能查|着急/.test(text)) return "焦虑";
  if (/为什么|怎么|没有优惠|困惑/.test(text)) return "困惑";
  return "平静";
}

export function analyzeTicket(request: AgentRequest): AgentResult {
  const text = request.messages.join(" ");
  const ranked = policies
    .map((policy) => ({ policy, score: scorePolicy(policy, text) }))
    .sort((left, right) => right.score - left.score);
  const best = ranked[0];

  if (!best || best.score === 0) {
    return {
      intent: "诉求不明确",
      sentiment: detectSentiment(text),
      confidence: 58,
      summary: "当前信息不足以安全执行自动操作，需要人工补充确认客户诉求。",
      action: "转交人工客服并请求补充信息",
      actionDetail: "human.handoff · reason=low_confidence",
      policy: "低置信度或知识库未命中时，不允许自动执行业务写操作。",
      policySection: "《Agent 安全执行规则》G-01",
      reply: "为了准确处理您的问题，还需要确认订单号和具体诉求，稍后将由人工专员继续为您处理。",
      risk: "中",
    };
  }

  const highRisk = (request.riskScore ?? 0) >= 70 || best.policy.actionDetail.startsWith("risk.review");
  const needsApproval = (request.requestedCompensation ?? 0) > 20;
  const compensation = request.requestedCompensation ?? 0;
  const action = compensation > 0 ? `${best.policy.action}并赠送 ${compensation} 元无门槛券` : best.policy.action;
  const actionDetail = compensation > 0 ? `${best.policy.actionDetail} · coupon=${compensation}` : best.policy.actionDetail;
  const confidence = Math.min(98, 76 + best.score * 4);
  const subject = request.messages.at(-1)?.slice(0, 48) ?? "客户售后诉求";
  const summary = `系统识别为“${best.policy.intent}”。客户最新反馈：${subject}${subject.length >= 48 ? "..." : ""}`;

  return {
    intent: best.policy.intent,
    sentiment: detectSentiment(text),
    confidence,
    summary,
    action,
    actionDetail,
    policy: best.policy.text,
    policySection: best.policy.id,
    reply: `${best.policy.reply}${compensation > 0 ? ` 另外为您申请了一张 ${compensation} 元无门槛券，审批通过后会发放到账户。` : ""}`,
    risk: highRisk ? "高" : needsApproval ? "中" : "低",
  };
}

# ServicePilot

ServicePilot 是一个面向中国电商客服团队的 AI 工单运营台。它不是普通聊天机器人，而是把客户会话、订单上下文、售后政策、业务工具、人工审批和 Agent 评测放进同一条可追溯工作流。

## 在线体验

[打开 ServicePilot 公开演示](https://servicepilot-cn-mxy.shiningaxis.chatgpt.site)

无需登录或 API Key。公开版使用脱敏示例工单和确定性 Agent 引擎，HR 可以直接体验完整流程。

## 解决的问题

客服自动化真正困难的部分不是“生成一句回复”，而是：

- 判断客户真实诉求和情绪；
- 找到正确政策并给出可核验引用；
- 把自然语言转成结构化业务操作；
- 在高金额补偿、风险订单等场景强制人工审批；
- 用评测集持续验证版本升级没有引入回归。

## 核心能力

- **工单工作台**：多渠道中文工单、客户画像、订单上下文和 SLA 队列。
- **Agent 执行轨迹**：意图识别、政策检索、风险评估、工具规划逐步可见。
- **可追溯引用**：每个建议都显示政策原文和章节编号。
- **Human-in-the-loop**：低置信度、高风险和高金额补偿不会自动执行。
- **结构化工具调用**：生成 `refund.create`、`coupon.restore`、`risk.review` 等可审计参数。
- **评测中心**：任务完成率、引用准确率、工具成功率、人工介入率和失败原因。
- **版本实验**：比较策略版本的质量、延迟和风险表现。

## 技术实现

- Vinext / Next.js App Router
- React 19 + TypeScript
- Cloudflare Workers 兼容构建
- 服务端 Route Handler
- 可解释的加权政策检索与风险规则
- Node Test + TypeScript 单元测试
- ESLint

公开演示的 Agent 会真实调用 `/api/agent`。服务端根据工单文本完成政策检索、意图分类、情绪判断、风险门控和工具参数规划；当无法可靠判断时，默认转人工而不是猜测。

```mermaid
flowchart LR
  A["客服工作台"] --> B["POST /api/agent"]
  B --> C["意图与情绪识别"]
  C --> D["政策检索"]
  D --> E["风险门控"]
  E --> F["结构化工具计划"]
  F --> G{"是否需要审批"}
  G -->|否| H["进入发送队列"]
  G -->|是| I["人工审批或接管"]
```

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## 质量检查

```bash
npm run lint
npm run test
```

测试覆盖服务端渲染、政策检索、结构化工具选择、补偿审批规则和低置信度人工兜底。

## 面试讲述

这个项目重点证明四件事：

1. 能从业务结果倒推 AI 产品，而不是从聊天界面出发。
2. 理解大模型应用的不确定性，因此把引用、Trace、Eval 和人工审批设计为一等能力。
3. 能独立完成产品设计、前端交互、服务端规则、测试、部署和公开交付。
4. 能使用 AI 编程工具高速实现，同时保留需求判断、边界控制和工程验证。

更完整的面试问答见 [`docs/interview-guide.md`](docs/interview-guide.md)，系统边界见 [`docs/architecture.md`](docs/architecture.md)，协作过程见 [`ai-collaboration-log.md`](ai-collaboration-log.md)。

## 简历项目描述

> 独立设计并上线 AI 客服工单运营台 ServicePilot，将中文工单理解、政策检索、结构化工具调用、风险审批和 Agent Eval 串成可追溯闭环；实现零配置公开 Demo、服务端确定性 fallback 与自动化回归测试。

## 数据说明

仓库内客户、订单、政策和评测数据均为虚构示例，不包含真实用户隐私或企业内部资料。

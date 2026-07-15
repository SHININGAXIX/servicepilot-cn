import { analyzeTicket, type AgentRequest } from "../../../lib/service-agent";

export async function POST(request: Request) {
  let body: AgentRequest;

  try {
    body = (await request.json()) as AgentRequest;
  } catch {
    return Response.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.some((message) => typeof message !== "string")) {
    return Response.json({ error: "messages 必须是非空字符串数组" }, { status: 400 });
  }

  return Response.json({
    result: analyzeTicket(body),
    trace: ["intent.classify", "policy.retrieve", "risk.evaluate", "tool.plan"],
    mode: "deterministic-demo",
  });
}

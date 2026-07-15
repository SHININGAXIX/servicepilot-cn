import assert from "node:assert/strict";
import test from "node:test";
import { analyzeTicket } from "../lib/service-agent";

test("retrieves the logistics policy and plans the correct tool", () => {
  const result = analyzeTicket({ messages: ["物流显示签收，但家里人都没收到，能查一下吗？"] });
  assert.equal(result.intent, "虚假签收核查");
  assert.match(result.actionDetail, /^logistics\.investigate/);
  assert.equal(result.risk, "低");
  assert.ok(result.confidence >= 80);
});

test("requires approval for compensation above the threshold", () => {
  const result = analyzeTicket({
    messages: ["咖啡机刚收到就漏水，要求退货并上门取件"],
    requestedCompensation: 30,
  });
  assert.equal(result.risk, "中");
  assert.match(result.actionDetail, /coupon=30/);
  assert.match(result.policySection, /3\.2\.1/);
});

test("hands ambiguous requests to a human instead of guessing", () => {
  const result = analyzeTicket({ messages: ["你好，帮我处理一下"] });
  assert.equal(result.intent, "诉求不明确");
  assert.match(result.actionDetail, /^human\.handoff/);
  assert.equal(result.confidence, 58);
});

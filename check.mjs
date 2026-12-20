import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const order = JSON.parse(readFileSync("docs/order.json", "utf8"));
const matched = order.items.filter(item => item.status === "matched");
assert.equal(order.items.length, 10);
assert.equal(matched.length, 9);
for (const item of matched) {
  assert.equal(item.quantity * item.unitPriceKopecks, item.lineTotalKopecks);
  assert(item.supplierName && item.shippingEta);
}
const pending = order.items.find(item => item.status === "pending");
assert.equal(pending.unitPriceKopecks, null);
assert.equal(pending.lineTotalKopecks, null);
const total = matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0);
assert.equal(total, order.totalKopecks);
assert.equal(total, 13178600);
assert.equal(readFileSync("docs/" + order.invoice.filename).subarray(0,5).toString(), "%PDF-");
console.log("Проверены 10 строк, 9 предложений, сумма 131 786 ₽ и наличие PDF.");

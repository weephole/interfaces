// Reads the Review packages on Elysium: the HYPE/USD price, each package's USD price and today's HYPE cost, and the
// payment of one order.
//   npx tsx examples/read-review.ts [ORDER]
// ORDER is the id at the end of a review page's address (weephole.run/review/<id>), or its 32 byte order key.
import { createPublicClient, formatEther, http, isHex, keccak256, toBytes, type Hex } from "viem";
import { elysium, weephole99901, weepholeFeedAbi, weepholeReviewAbi } from "../src/index.js";

const client = createPublicClient({ chain: elysium, transport: http(process.env.ELYSIUM_RPC_URL) });
const review = { address: weephole99901.contracts.WeepholeReview, abi: weepholeReviewAbi } as const;

const [, answer, , updatedAt] = await client.readContract({
  address: weephole99901.contracts.WeepholeFeed,
  abi: weepholeFeedAbi,
  functionName: "latestRoundData",
});
console.log(`HYPE/USD: $${(Number(answer) / 1e8).toFixed(4)}, written ${new Date(Number(updatedAt) * 1000).toISOString()}.`);

for (const [id, { name }] of Object.entries(weephole99901.parameters.reviewPackages)) {
  const [priceUsd8, quote] = await Promise.all([
    client.readContract({ ...review, functionName: "priceUsd8", args: [Number(id)] }),
    client.readContract({ ...review, functionName: "quote", args: [Number(id)] }),
  ]);
  console.log(`${name}: $${Number(priceUsd8) / 1e8}, ${formatEther(quote)} HYPE now.`);
}

const order = process.argv[2];
if (order) {
  // An order is paid under keccak256("weephole:review:" + its id).
  const orderKey: Hex = isHex(order) && order.length === 66 ? order : keccak256(toBytes(`weephole:review:${order}`));
  const p = await client.readContract({ ...review, functionName: "paymentOf", args: [orderKey] });
  console.log(
    /^0x0{40}$/i.test(p.payer)
      ? `Order ${order} has no payment on record.`
      : `Order ${order}: package ${p.packageId}, $${Number(p.priceUsd8) / 1e8} paid as ${formatEther(p.costWei)} HYPE by ${p.payer} on ${new Date(p.paidAt * 1000).toISOString()}.`,
  );
}

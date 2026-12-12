// Reads the Review packages: each package's USD price and today's cost in ETH on Robinhood Chain and in HYPE on
// Elysium, and the payment of one order on either chain.
//   npx tsx examples/read-review.ts [ORDER]
// ORDER is the id at the end of a review page's address (weephole.run/review/<id>), or its 32 byte order key.
import { createPublicClient, formatEther, http, isHex, keccak256, toBytes, type Hex } from "viem";
import { elysium, robinhoodChain, weephole4663, weephole99901, weepholeFeedAbi, weepholeReviewAbi } from "../src/index.js";

const robinhoodClient = createPublicClient({ chain: robinhoodChain, transport: http(process.env.ROBINHOOD_RPC_URL) });
const elysiumClient = createPublicClient({ chain: elysium, transport: http(process.env.ELYSIUM_RPC_URL) });
const review = { address: weephole4663.contracts.WeepholeReview, abi: weepholeReviewAbi } as const;
const elysiumReview = { address: weephole99901.contracts.WeepholeReview, abi: weepholeReviewAbi } as const;

// Both feeds answer latestRoundData() in the Chainlink shape, with 8 decimals.
const [[, ethUsd], [, hypeUsd]] = await Promise.all([
  robinhoodClient.readContract({ address: weephole4663.external.ChainlinkEthUsd, abi: weepholeFeedAbi, functionName: "latestRoundData" }),
  elysiumClient.readContract({ address: weephole99901.contracts.WeepholeFeed, abi: weepholeFeedAbi, functionName: "latestRoundData" }),
]);
console.log(`ETH/USD on Robinhood Chain: $${(Number(ethUsd) / 1e8).toFixed(2)}. HYPE/USD on Elysium: $${(Number(hypeUsd) / 1e8).toFixed(4)}.`);

for (const [id, { name }] of Object.entries(weephole4663.parameters.reviewPackages)) {
  const [priceUsd8, quote, hypeQuote] = await Promise.all([
    robinhoodClient.readContract({ ...review, functionName: "priceUsd8", args: [Number(id)] }),
    robinhoodClient.readContract({ ...review, functionName: "quote", args: [Number(id)] }),
    elysiumClient.readContract({ ...elysiumReview, functionName: "quote", args: [Number(id)] }),
  ]);
  console.log(`${name}: $${Number(priceUsd8) / 1e8}, ${formatEther(quote)} ETH on Robinhood Chain or ${formatEther(hypeQuote)} HYPE on Elysium now.`);
}

const order = process.argv[2];
if (order) {
  // An order is paid under keccak256("weephole:review:" + its id), once, on either chain; Weephole reads Robinhood Chain first.
  const orderKey: Hex = isHex(order) && order.length === 66 ? order : keccak256(toBytes(`weephole:review:${order}`));
  const paid = [
    { chain: "Robinhood Chain", coin: "ETH", p: await robinhoodClient.readContract({ ...review, functionName: "paymentOf", args: [orderKey] }) },
    { chain: "Elysium", coin: "HYPE", p: await elysiumClient.readContract({ ...elysiumReview, functionName: "paymentOf", args: [orderKey] }) },
  ].find(({ p }) => !/^0x0{40}$/i.test(p.payer));
  console.log(
    paid
      ? `Order ${order}: package ${paid.p.packageId}, $${Number(paid.p.priceUsd8) / 1e8} paid as ${formatEther(paid.p.costWei)} ${paid.coin} on ${paid.chain} by ${paid.p.payer} on ${new Date(paid.p.paidAt * 1000).toISOString()}.`
      : `Order ${order} has no payment on record.`,
  );
}

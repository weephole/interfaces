// Reads the Pro pass on Robinhood Chain: the price, today's ETH quote for one pass, and an account's Pro time.
//   npx tsx examples/read-pass.ts [0xACCOUNT]
import { createPublicClient, formatEther, http, isAddress } from "viem";
import { robinhoodChain, weephole4663, weepholePassAbi } from "../src/index.js";

const client = createPublicClient({ chain: robinhoodChain, transport: http(process.env.ROBINHOOD_RPC_URL) });
const pass = { address: weephole4663.contracts.WeepholePass, abi: weepholePassAbi } as const;

const [priceUsd8, quote] = await Promise.all([
  client.readContract({ ...pass, functionName: "priceUsd8" }),
  client.readContract({ ...pass, functionName: "quote", args: [1] }),
]);
console.log(`One 30 day pass: $${Number(priceUsd8) / 1e8}, ${formatEther(quote)} ETH at the current ETH/USD rate.`);

const account = process.argv[2];
if (account && isAddress(account)) {
  const [pro, expiry] = await Promise.all([
    client.readContract({ ...pass, functionName: "isPro", args: [account] }),
    client.readContract({ ...pass, functionName: "expiry", args: [account] }),
  ]);
  console.log(pro ? `${account} has Pro until ${new Date(Number(expiry) * 1000).toISOString()}.` : `${account} has no Pro time running.`);
}

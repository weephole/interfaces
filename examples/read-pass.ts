// Reads the Pro pass: the price, today's HYPE quote for one pass on Elysium, and an account's pass time on both chains.
//   npx tsx examples/read-pass.ts [0xACCOUNT]
import { createPublicClient, formatEther, http, isAddress } from "viem";
import { elysium, robinhoodChain, weephole4663, weephole99901, weepholePassAbi } from "../src/index.js";

const elysiumClient = createPublicClient({ chain: elysium, transport: http(process.env.ELYSIUM_RPC_URL) });
const robinhoodClient = createPublicClient({ chain: robinhoodChain, transport: http(process.env.ROBINHOOD_RPC_URL) });
const pass = { address: weephole99901.contracts.WeepholePass, abi: weepholePassAbi } as const;
const firstPass = { address: weephole4663.contracts.WeepholePass, abi: weepholePassAbi } as const;

const [priceUsd8, quote] = await Promise.all([
  elysiumClient.readContract({ ...pass, functionName: "priceUsd8" }),
  elysiumClient.readContract({ ...pass, functionName: "quote", args: [1] }),
]);
console.log(`One 30 day pass: $${Number(priceUsd8) / 1e8}, ${formatEther(quote)} HYPE at the current HYPE/USD rate.`);

const account = process.argv[2];
if (account && isAddress(account)) {
  // Weephole counts the later of the two: the pass on Elysium and the first pass on Robinhood Chain.
  const expiries = await Promise.all([
    elysiumClient.readContract({ ...pass, functionName: "expiry", args: [account] }),
    robinhoodClient.readContract({ ...firstPass, functionName: "expiry", args: [account] }),
  ]);
  const expiry = Math.max(...expiries.map(Number));
  console.log(expiry * 1000 > Date.now() ? `${account} has a pass running until ${new Date(expiry * 1000).toISOString()}.` : `${account} has no pass running.`);
}

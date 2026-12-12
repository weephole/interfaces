// Reads the Pro pass: the price, today's cost of one pass in ETH on Robinhood Chain and in HYPE on Elysium, and an
// account's pass time on both chains.
//   npx tsx examples/read-pass.ts [0xACCOUNT]
import { createPublicClient, formatEther, http, isAddress } from "viem";
import { elysium, robinhoodChain, weephole4663, weephole99901, weepholePassAbi } from "../src/index.js";

const robinhoodClient = createPublicClient({ chain: robinhoodChain, transport: http(process.env.ROBINHOOD_RPC_URL) });
const elysiumClient = createPublicClient({ chain: elysium, transport: http(process.env.ELYSIUM_RPC_URL) });
const pass = { address: weephole4663.contracts.WeepholePass, abi: weepholePassAbi } as const;
const elysiumPass = { address: weephole99901.contracts.WeepholePass, abi: weepholePassAbi } as const;

const [priceUsd8, quote, hypeQuote] = await Promise.all([
  robinhoodClient.readContract({ ...pass, functionName: "priceUsd8" }),
  robinhoodClient.readContract({ ...pass, functionName: "quote", args: [1] }),
  elysiumClient.readContract({ ...elysiumPass, functionName: "quote", args: [1] }),
]);
console.log(`One 30 day pass: $${Number(priceUsd8) / 1e8}, ${formatEther(quote)} ETH on Robinhood Chain at the current ETH/USD rate.`);
console.log(`The same pass on Elysium: ${formatEther(hypeQuote)} HYPE at the current HYPE/USD rate.`);

const account = process.argv[2];
if (account && isAddress(account)) {
  // Weephole counts the later of the two passes: Robinhood Chain and Elysium.
  const expiries = await Promise.all([
    robinhoodClient.readContract({ ...pass, functionName: "expiry", args: [account] }),
    elysiumClient.readContract({ ...elysiumPass, functionName: "expiry", args: [account] }),
  ]);
  const expiry = Math.max(...expiries.map(Number));
  console.log(expiry * 1000 > Date.now() ? `${account} has a pass running until ${new Date(expiry * 1000).toISOString()}.` : `${account} has no pass running.`);
}

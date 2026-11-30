# Weephole interfaces

ABIs and addresses of the [Weephole](https://weephole.run) contracts on Robinhood Chain (chain ID 4663), as plain JSON
and as `as const` TypeScript for viem and wagmi.

| Path | Contents |
| :--- | :--- |
| `abi/*.json` | One ABI per contract |
| `deployments/4663.json` | Addresses, deployment blocks and transactions, the treasury and attester, the pass price and period, and the ETH/USD feed |
| `src/index.ts` | The same ABIs and addresses, typed, plus a `robinhoodChain` definition |
| `examples/read-pass.ts` | Reads the pass price, today's ETH quote and an account's Pro time |

## Addresses

| Contract | Address |
| :--- | :--- |
| WeepholePass | `0xd67857cd2f52114820B7B49966032785320134e3` |
| WeepholeRegistry | `0xf316597654286C39dC880270360bBd20710c7976` |

The pass prices in USD through the Chainlink ETH/USD feed on Robinhood Chain,
`0x78F3556b67E17Df817D51Ef5a990cDaF09E8d3A9` (8 decimals).

## Use

```ts
import { createPublicClient, http } from "viem";
import { robinhoodChain, weephole4663, weepholePassAbi } from "weephole-interfaces";

const client = createPublicClient({ chain: robinhoodChain, transport: http() });
const wei = await client.readContract({
  address: weephole4663.contracts.WeepholePass,
  abi: weepholePassAbi,
  functionName: "quote",
  args: [1],
});
```

Install from GitHub with `npm install github:weephole/interfaces`, or copy the JSON files.

Run the example: `npm install && npx tsx examples/read-pass.ts 0xACCOUNT`. It prints the price of one pass in USD,
its cost in ETH at the current rate, and when the account's Pro time ends.

## Related

[contracts](https://github.com/weephole/contracts) · [api](https://github.com/weephole/api) · [docs](https://github.com/weephole/docs) · [verify](https://github.com/weephole/verify)

## License

MIT

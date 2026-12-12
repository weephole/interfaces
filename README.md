# Weephole interfaces

ABIs and addresses of the [Weephole](https://weephole.run) contracts on Robinhood Chain (chain ID 4663) and Elysium
(chain ID 99901), as plain JSON and as `as const` TypeScript for viem and wagmi.

| Path | Contents |
| :--- | :--- |
| `abi/*.json` | One ABI per contract |
| `deployments/4663.json` | Robinhood Chain: addresses, deployment blocks and transactions, the treasury and attester, the pass price and period, the price of each Review package, the router's fee rates and the ETH/USD feed |
| `deployments/99901.json` | Elysium: addresses, deployment blocks and transactions, the treasury, the feed's keeper and the registry's attester, the pass price and period, and the price of each Review package |
| `src/index.ts` | The same ABIs and addresses, typed, plus `robinhoodChain` and `elysium` definitions |
| `examples/read-pass.ts` | Reads the pass price, today's cost in ETH on Robinhood Chain and in HYPE on Elysium, and an account's pass time |
| `examples/read-review.ts` | Reads each Review package's price, today's cost in ETH and in HYPE, and the payment of an order |

## Addresses

Robinhood Chain (4663), where released scans of verified projects are recorded and Pro passes and Review packages are
paid in ETH:

| Contract | Address |
| :--- | :--- |
| WeepholeRegistry | `0xf316597654286C39dC880270360bBd20710c7976` |
| WeepholePass | `0xd67857cd2f52114820B7B49966032785320134e3` |
| WeepholeReview | `0xC75170A8b3c89d5ad3Dd9BAA0eB0449A3b2F9B4f` |
| WeepholeRouter | `0xCC9F7f80BFC26e67ae59EC6667d161b9aeCaBEBe` |

The pass and `WeepholeReview` price in USD through the Chainlink ETH/USD feed on Robinhood Chain,
`0x78F3556b67E17Df817D51Ef5a990cDaF09E8d3A9` (8 decimals). Review packages are `1` Token Review ($49), `2` Project
Review ($149) and `3` Protocol Review ($399). `WeepholeRouter` trades a coin on its Pons launch curve and takes a fee of
0.5%, or 0.3% for a Pro holder (`feeBpsOf(account)`).

Elysium (99901), where a project whose contract lives on Elysium is recorded as well, and Pro passes and Review
packages can be paid in HYPE, the other direct way:

| Contract | Address |
| :--- | :--- |
| WeepholeRegistry | `0x9c8c11d21C73aCB373AdbC57B7f8429b3b477f04` |
| WeepholePass | `0x23076B109fB4657B2023805ac77D3c09C2936526` |
| WeepholeReview | `0xb2B96dEEb0C406A9c4d2ac79841DC81FAf2914E3` |
| WeepholeFeed | `0xd67857cd2f52114820B7B49966032785320134e3` |

The pass and `WeepholeReview` there price in USD through `WeepholeFeed`, HYPE/USD with 8 decimals, with the same three
packages.

## Use

```ts
import { createPublicClient, http } from "viem";
import { robinhoodChain, weephole4663, weepholeReviewAbi } from "weephole-interfaces";

const client = createPublicClient({ chain: robinhoodChain, transport: http() });
const wei = await client.readContract({
  address: weephole4663.contracts.WeepholeReview,
  abi: weepholeReviewAbi,
  functionName: "quote",
  args: [2], // Project Review, in ETH
});
```

Install from GitHub with `npm install github:weephole/interfaces`, or copy the JSON files.

Run the examples:

- `npm install && npx tsx examples/read-pass.ts 0xACCOUNT` prints the price of one pass in USD, its cost in ETH on
  Robinhood Chain and in HYPE on Elysium at the current rates, and when the account's pass time ends (the later of its
  passes on the two chains).
- `npx tsx examples/read-review.ts <id>` prints the ETH/USD and HYPE/USD prices, each Review package's price and cost in
  ETH and in HYPE, and the payment of the order whose review page is `weephole.run/review/<id>`, on either chain.

`ELYSIUM_RPC_URL` and `ROBINHOOD_RPC_URL` point them at other RPCs.

## Related

[contracts](https://github.com/weephole/contracts) · [api](https://github.com/weephole/api) · [docs](https://github.com/weephole/docs) · [verify](https://github.com/weephole/verify)

## License

MIT

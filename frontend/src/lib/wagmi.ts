import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import {
  injectedWallet,
  safepalWallet,
  trustWallet,
  metaMaskWallet,
  binanceWallet,
  tokenPocketWallet,
  okxWallet,
  coinbaseWallet,
  rainbowWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { fallback, http } from "wagmi";
import { bsc, bscTestnet, hardhat } from "wagmi/chains";
import deployments from "./deployments.json";

export const localHardhat = {
  ...hardhat,
  name: "BSC Localhost (Hardhat)",
  nativeCurrency: { name: "BNB", symbol: "tBNB", decimals: 18 },
};

const configuredChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || deployments.chainId || 31337);

export const activeChain =
  configuredChainId === 97
    ? bscTestnet
    : configuredChainId === 56
    ? bsc
    : localHardhat;

// Exclude localhost (31337) on Testnet/Mainnet so mobile wallets (SafePal, Trust, MetaMask)
// never stall or reject WalletConnect v2 sessions over unknown local chain IDs.
const orderedChains =
  configuredChainId === 97
    ? ([bscTestnet, bsc] as const)
    : configuredChainId === 56
    ? ([bsc, bscTestnet] as const)
    : ([localHardhat, bscTestnet, bsc] as const);

const bscTestnetTransports = fallback(
  [
    ...(configuredChainId === 97 && process.env.NEXT_PUBLIC_RPC_URL
      ? [http(process.env.NEXT_PUBLIC_RPC_URL, { retryCount: 2, timeout: 10_000 })]
      : []),
    http("https://data-seed-prebsc-1-s1.bnbchain.org:8545", { retryCount: 2, timeout: 10_000 }),
    http("https://data-seed-prebsc-2-s1.bnbchain.org:8545", { retryCount: 2, timeout: 10_000 }),
    http("https://bsc-testnet-rpc.publicnode.com", { retryCount: 2, timeout: 10_000 }),
  ],
  { rank: false }
);

const bscMainnetTransports = fallback(
  [
    ...(configuredChainId === 56 && process.env.NEXT_PUBLIC_RPC_URL
      ? [http(process.env.NEXT_PUBLIC_RPC_URL, { retryCount: 2, timeout: 10_000 })]
      : []),
    http("https://bsc-dataseed.binance.org/", { retryCount: 2, timeout: 10_000 }),
    http("https://bsc-dataseed1.defibit.io/", { retryCount: 2, timeout: 10_000 }),
    http("https://bsc-rpc.publicnode.com", { retryCount: 2, timeout: 10_000 }),
  ],
  { rank: false }
);

export const wagmiConfig = getDefaultConfig({
  appName: "OQX Network",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-bsc-community-protocol-id",
  chains: orderedChains,
  multiInjectedProviderDiscovery: true,
  wallets: [
    {
      groupName: "Recommended",
      wallets: [
        safepalWallet,
        trustWallet,
        metaMaskWallet,
        injectedWallet,
        binanceWallet,
        walletConnectWallet,
      ],
    },
    {
      groupName: "More Wallets",
      wallets: [
        tokenPocketWallet,
        okxWallet,
        coinbaseWallet,
        rainbowWallet,
      ],
    },
  ],
  transports: {
    ...(configuredChainId === 31337
      ? {
          [localHardhat.id]: http(process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545"),
        }
      : {}),
    [bscTestnet.id]: bscTestnetTransports,
    [bsc.id]: bscMainnetTransports,
  },
  ssr: true,
});

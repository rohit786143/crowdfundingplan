import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import {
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
import { http } from "wagmi";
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

const orderedChains =
  configuredChainId === 97
    ? ([bscTestnet, localHardhat, bsc] as const)
    : configuredChainId === 56
    ? ([bsc, bscTestnet, localHardhat] as const)
    : ([localHardhat, bscTestnet, bsc] as const);

export const wagmiConfig = getDefaultConfig({
  appName: "OQX Network",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-bsc-community-protocol-id",
  chains: orderedChains,
  wallets: [
    {
      groupName: "Recommended",
      wallets: [
        safepalWallet,
        trustWallet,
        metaMaskWallet,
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
    [localHardhat.id]: http(
      configuredChainId === 31337
        ? process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545"
        : "http://127.0.0.1:8545"
    ),
    [bscTestnet.id]: http(
      configuredChainId === 97
        ? process.env.NEXT_PUBLIC_RPC_URL || "https://data-seed-prebsc-1-s1.bnbchain.org:8545"
        : "https://data-seed-prebsc-1-s1.bnbchain.org:8545"
    ),
    [bsc.id]: http(
      configuredChainId === 56
        ? process.env.NEXT_PUBLIC_RPC_URL || "https://bsc-dataseed.binance.org/"
        : "https://bsc-dataseed.binance.org/"
    ),
  },
  ssr: true,
});

import {
  createPublicClient,
  createWalletClient,
  decodeEventLog,
  http,
  formatUnits,
  parseUnits,
  type Address,
  type Abi,
} from "viem";
import deployments from "./deployments.json";
import { activeChain } from "./wagmi";

export const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || deployments.chainId || 31337);
export const IS_LOCAL = CHAIN_ID === 31337;
export const IS_TESTNET = CHAIN_ID === 97;
export const DEPLOY_BLOCK = BigInt(
  Number(process.env.NEXT_PUBLIC_DEPLOY_BLOCK || (deployments as any).deployBlock || 0)
);
export const NETWORK_LABEL = IS_TESTNET
  ? "BSC Testnet Live"
  : CHAIN_ID === 56
  ? "BSC Mainnet Live"
  : "BEP-20 Local Test";
export const EXPLORER_BASE = IS_TESTNET
  ? "https://testnet.bscscan.com"
  : CHAIN_ID === 56
  ? "https://bscscan.com"
  : "";

export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || deployments.rpcUrl;
export const USDT_ADDRESS = (process.env.NEXT_PUBLIC_USDT_ADDRESS || deployments.addresses.usdt) as Address;
export const PROTOCOL_ADDRESS = (process.env.NEXT_PUBLIC_PROTOCOL_ADDRESS || deployments.addresses.protocol) as Address;
export const ROOT_ADDRESS = (process.env.NEXT_PUBLIC_ROOT_ADDRESS || deployments.addresses.root) as Address;
export const ADMIN_ADDRESS = (process.env.NEXT_PUBLIC_ADMIN_ADDRESS || deployments.addresses.admin) as Address;
export const CREATOR_ADDRESS = (process.env.NEXT_PUBLIC_CREATOR_ADDRESS || deployments.addresses.creator) as Address;

export const USDT_ABI = deployments.abis.MockUSDT as Abi;
export const PROTOCOL_ABI = deployments.abis.CommunityProtocol as Abi;
export const TEST_POOL_ADDRESSES = (deployments.testPoolAddresses || []) as Address[];

export const publicClient: any = createPublicClient({
  chain: activeChain as any,
  transport: http(RPC_URL),
});

export function getDemoWalletClient(account: Address): any {
  return createWalletClient({
    account,
    chain: activeChain as any,
    transport: http(RPC_URL),
  });
}

/**
 * Returns a BSC-RPC-safe starting block for `getContractEvents`.
 */
export async function getSafeLogFromBlock(): Promise<bigint> {
  if (IS_LOCAL) return DEPLOY_BLOCK;
  try {
    const latest = await publicClient.getBlockNumber();
    const windowStart = latest > 4000n ? latest - 4000n : 0n;
    return windowStart > DEPLOY_BLOCK ? windowStart : DEPLOY_BLOCK;
  } catch {
    return DEPLOY_BLOCK;
  }
}

// Incremental in-memory cache so full-history BSC Testnet/Mainnet scans are fast & instant on refresh
let _cachedEvents: any[] = [];
let _lastScannedBlock: bigint = -1n;
let _cachedContract = "";

/**
 * Fetches ALL contract events from DEPLOY_BLOCK to latest block.
 * On BSC Testnet/Mainnet, uses batched 10,000-block `eth_getLogs` JSON-RPC requests
 * against PublicNode (200,000 blocks per HTTP POST) with incremental caching so
 * EVERY income record from Day 1 is always shown (never truncated at 4,000 blocks!).
 */
export async function fetchAllProtocolEvents(): Promise<any[]> {
  if (IS_LOCAL) {
    return publicClient.getContractEvents({
      address: PROTOCOL_ADDRESS,
      abi: PROTOCOL_ABI,
      fromBlock: DEPLOY_BLOCK,
    });
  }

  if (_cachedContract !== PROTOCOL_ADDRESS.toLowerCase()) {
    _cachedEvents = [];
    _lastScannedBlock = -1n;
    _cachedContract = PROTOCOL_ADDRESS.toLowerCase();
  }

  const logRpcUrl = IS_TESTNET
    ? "https://bsc-testnet-rpc.publicnode.com"
    : CHAIN_ID === 56
    ? "https://bsc-rpc.publicnode.com"
    : RPC_URL;

  try {
    const latestHexRes = await fetch(logRpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
    });
    const latestJson = await latestHexRes.json();
    const latest = BigInt(latestJson.result);

    const startFrom = _lastScannedBlock >= DEPLOY_BLOCK ? _lastScannedBlock + 1n : DEPLOY_BLOCK;
    if (startFrom > latest) return _cachedEvents;

    const CHUNK_SIZE = 10_000n;
    const ranges: { from: bigint; to: bigint }[] = [];
    for (let cursor = startFrom; cursor <= latest; cursor += CHUNK_SIZE) {
      const end = cursor + CHUNK_SIZE - 1n < latest ? cursor + CHUNK_SIZE - 1n : latest;
      ranges.push({ from: cursor, to: end });
    }

    const BATCH_SIZE = 20;
    const newDecoded: any[] = [];
    for (let i = 0; i < ranges.length; i += BATCH_SIZE) {
      const slice = ranges.slice(i, i + BATCH_SIZE);
      const payload = slice.map((r, idx) => ({
        jsonrpc: "2.0",
        id: idx + 1,
        method: "eth_getLogs",
        params: [
          {
            address: PROTOCOL_ADDRESS,
            fromBlock: `0x${r.from.toString(16)}`,
            toBlock: `0x${r.to.toString(16)}`,
          },
        ],
      }));

      const resp = await fetch(logRpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const results = await resp.json();
      if (!Array.isArray(results)) continue;

      results.sort((a: any, b: any) => (a.id || 0) - (b.id || 0));
      for (const item of results) {
        if (!Array.isArray(item?.result)) continue;
        for (const raw of item.result) {
          try {
            const decoded: any = decodeEventLog({
              abi: PROTOCOL_ABI,
              data: raw.data,
              topics: raw.topics,
            });
            newDecoded.push({
              eventName: decoded.eventName,
              args: decoded.args || {},
              blockNumber: BigInt(raw.blockNumber),
              transactionHash: raw.transactionHash,
              logIndex: Number(raw.logIndex || 0),
            });
          } catch {
            // Ignore non-matching topics
          }
        }
      }
    }

    _cachedEvents = [..._cachedEvents, ...newDecoded];
    _lastScannedBlock = latest;
    return _cachedEvents;
  } catch (err) {
    console.error("Batched log fetch failed, falling back:", err);
    const fromBlock = await getSafeLogFromBlock();
    return publicClient.getContractEvents({
      address: PROTOCOL_ADDRESS,
      abi: PROTOCOL_ABI,
      fromBlock,
    });
  }
}

export const RANK_TABLE = [
  { rank: 0, name: "Entry R.", price: 10, seats: 2, turnover: 20, upgrade: 20, profit: 0 },
  { rank: 1, name: "R1", price: 20, seats: 4, turnover: 80, upgrade: 40, profit: 40 },
  { rank: 2, name: "R2", price: 40, seats: 8, turnover: 320, upgrade: 120, profit: 200 },
  { rank: 3, name: "R3", price: 120, seats: 16, turnover: 1920, upgrade: 600, profit: 1320 },
  { rank: 4, name: "R4", price: 600, seats: 32, turnover: 19200, upgrade: 2400, profit: 16800 },
  { rank: 5, name: "R5", price: 2400, seats: 64, turnover: 153600, upgrade: 7200, profit: 146400 },
  { rank: 6, name: "R6", price: 7200, seats: 128, turnover: 921600, upgrade: 21600, profit: 900000 },
  { rank: 7, name: "R7", price: 21600, seats: 256, turnover: 5529600, upgrade: 0, profit: 5529600 },
];

export const GEN_TABLE = [
  { gen: 1, pct: 30, amt: "$3.00", req: 1 },
  { gen: 2, pct: 20, amt: "$2.00", req: 2 },
  { gen: 3, pct: 20, amt: "$2.00", req: 3 },
  { gen: 4, pct: 10, amt: "$1.00", req: 4 },
  { gen: 5, pct: 10, amt: "$1.00", req: 5 },
  { gen: 6, pct: 5, amt: "$0.50", req: 5 },
  { gen: 7, pct: 5, amt: "$0.50", req: 5 },
];

export function fmtUsdt(val: bigint | undefined, decimals = 18, digits = 2): string {
  if (val === undefined) return "0.00";
  const num = Number(formatUnits(val, decimals));
  return num.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function parseUsdt(val: string | number, decimals = 18): bigint {
  return parseUnits(String(val), decimals);
}

export const GENESIS_ID = 123456;

export function formatOqxId(id?: number | bigint | string | null): string {
  if (id === undefined || id === null || id === "" || Number(id) === 0) return "OQX...";
  const str = String(id).replace(/^oqx/i, "").replace(/^#/, "").trim();
  return `OQX${str}`;
}

export function parseOqxId(raw: string): bigint | null {
  const cleaned = raw.trim().replace(/^oqx/i, "").replace(/^#/, "").trim();
  if (!/^\d+$/.test(cleaned)) return null;
  return BigInt(cleaned);
}

export function shortAddr(addr?: string | null): string {
  if (!addr || addr === "0x0000000000000000000000000000000000000000") return "None";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function getNextRoyaltyCountdown(year: number, month: number, day: number): {
  nextLabel: string;
  daysLeft: number;
} {
  if (!year || !month || !day) return { nextLabel: "10th", daysLeft: 0 };
  if (day < 10) return { nextLabel: `Day 10 (${year}-${String(month).padStart(2, "0")}-10)`, daysLeft: 10 - day };
  if (day === 10) return { nextLabel: "Today (Day 10 Payout Open!)", daysLeft: 0 };
  if (day < 20) return { nextLabel: `Day 20 (${year}-${String(month).padStart(2, "0")}-20)`, daysLeft: 20 - day };
  if (day === 20) return { nextLabel: "Today (Day 20 Payout Open!)", daysLeft: 0 };
  const lastDay = month === 2 ? (year % 4 === 0 ? 29 : 28) : 30;
  if (day < lastDay) return { nextLabel: `Day ${lastDay} (${year}-${String(month).padStart(2, "0")}-${lastDay})`, daysLeft: lastDay - day };
  if (day === lastDay) return { nextLabel: `Today (Day ${lastDay} Payout Open!)`, daysLeft: 0 };
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  return { nextLabel: `Day 10 (${nextYear}-${String(nextMonth).padStart(2, "0")}-10)`, daysLeft: 10 };
}

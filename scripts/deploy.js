const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

const U = (n) => hre.ethers.parseUnits(String(n), 18);

async function main() {
  const networkName = hre.network.name;
  const networkInfo = await hre.ethers.provider.getNetwork();
  const chainId = Number(networkInfo.chainId);
  const isLocal = chainId === 31337;

  const signers = await hre.ethers.getSigners();
  if (signers.length === 0) {
    throw new Error(
      `No deployer account configured for "${networkName}". Add DEPLOYER_PRIVATE_KEY to .env first.`
    );
  }

  const owner = signers[0];
  const rootAddr = isLocal
    ? signers[1].address
    : (process.env.ROOT_ADDRESS || owner.address).trim();
  const admin1Addr = isLocal
    ? signers[0].address
    : (process.env.ADMIN1_ADDRESS || process.env.CREATOR_ADDRESS || owner.address).trim();
  const admin2Addr = isLocal
    ? signers[2].address
    : (process.env.ADMIN2_ADDRESS || owner.address).trim();
  const testPool = isLocal ? signers.slice(3) : [];

  console.log("============================================================");
  console.log(`Deploying $25 USDT CommunityProtocol on ${networkName} (Chain ID: ${chainId})`);
  console.log("Owner:                ", owner.address);
  console.log("Genesis Root (#1001): ", rootAddr);
  console.log("Admin 1 (2.5%):       ", admin1Addr);
  console.log("Admin 2 (2.5%):       ", admin2Addr);
  console.log("============================================================");

  const existingUsdt = !isLocal ? (process.env.EXISTING_USDT_ADDRESS || "").trim() : "";
  let usdtAddr = existingUsdt;
  let usdtContract = null;

  if (!usdtAddr) {
    console.log("Deploying MockUSDT (18 decimals, public Testnet faucet enabled)...");
    const MockUSDT = await hre.ethers.getContractFactory("MockUSDT");
    usdtContract = await MockUSDT.deploy(18);
    await usdtContract.waitForDeployment();
    usdtAddr = await usdtContract.getAddress();
    console.log("MockUSDT deployed at:", usdtAddr);
  } else {
    console.log("Using existing USDT token at:", usdtAddr);
  }

  console.log("Deploying CommunityProtocol ($25 Entry + Dual-Admin + 200-Day Recovery)...");
  const CommunityProtocol = await hre.ethers.getContractFactory("CommunityProtocol");
  const protocol = await CommunityProtocol.deploy(usdtAddr, rootAddr, admin1Addr, admin2Addr);
  const deployTx = protocol.deploymentTransaction();
  await protocol.waitForDeployment();
  const receipt = deployTx ? await deployTx.wait() : null;
  const deployBlock = receipt ? Number(receipt.blockNumber) : Number(await hre.ethers.provider.getBlockNumber());
  const protocolAddr = await protocol.getAddress();

  // Pre-fund test wallets on Localhost, or mint starter 10,000 Test USDT to deployer on Testnet
  if (isLocal && usdtContract) {
    for (const s of [signers[1], ...testPool]) {
      await (await usdtContract.connect(s).faucet(U(50000))).wait();
    }
  } else if (usdtContract) {
    console.log("Minting 10,000 Test USDT to deployer wallet...");
    await (await usdtContract.connect(owner).faucet(U(10000))).wait();
  }

  const rpcUrl = isLocal
    ? "http://127.0.0.1:8545"
    : chainId === 97
    ? process.env.BSC_TESTNET_RPC_URL || "https://data-seed-prebsc-1-s1.bnbchain.org:8545"
    : process.env.BSC_MAINNET_RPC_URL || "https://bsc-dataseed.binance.org/";

  // Auto-configure frontend/.env.local
  const frontendDir = path.join(__dirname, "..", "frontend");
  fs.mkdirSync(frontendDir, { recursive: true });

  const envContent =
    [
      `NEXT_PUBLIC_CHAIN_ID=${chainId}`,
      `NEXT_PUBLIC_RPC_URL=${rpcUrl}`,
      `NEXT_PUBLIC_DEPLOY_BLOCK=${deployBlock}`,
      `NEXT_PUBLIC_USDT_ADDRESS=${usdtAddr}`,
      `NEXT_PUBLIC_PROTOCOL_ADDRESS=${protocolAddr}`,
      `NEXT_PUBLIC_ROOT_ADDRESS=${rootAddr}`,
      `NEXT_PUBLIC_ADMIN_ADDRESS=${admin1Addr}`,
      `NEXT_PUBLIC_ADMIN2_ADDRESS=${admin2Addr}`,
      `NEXT_PUBLIC_CREATOR_ADDRESS=${admin1Addr}`,
    ].join("\n") + "\n";

  fs.writeFileSync(path.join(frontendDir, ".env.local"), envContent);

  // Export ABIs & deployment metadata to frontend/src/lib/deployments.json
  const libDir = path.join(frontendDir, "src", "lib");
  fs.mkdirSync(libDir, { recursive: true });

  const loadAbi = (name) =>
    JSON.parse(
      fs.readFileSync(
        path.join(__dirname, "..", "artifacts", "contracts", `${name}.sol`, `${name}.json`),
        "utf8"
      )
    ).abi;

  const deploymentJson = {
    chainId,
    network: networkName,
    rpcUrl,
    deployBlock,
    addresses: {
      usdt: usdtAddr,
      protocol: protocolAddr,
      root: rootAddr,
      admin: admin1Addr,
      admin2: admin2Addr,
      creator: admin1Addr,
    },
    testPoolAddresses: testPool.map((s) => s.address),
    abis: {
      MockUSDT: loadAbi("MockUSDT"),
      CommunityProtocol: loadAbi("CommunityProtocol"),
    },
  };

  fs.writeFileSync(path.join(libDir, "deployments.json"), JSON.stringify(deploymentJson, null, 2));

  const stats = await protocol.getProtocolStats();
  console.log("============================================================");
  console.log("Deployed cleanly! Total Users:", Number(stats._totalUsers), "(Only Genesis Root #1001)");
  console.log("Deploy Block:       ", deployBlock);
  console.log("USDT Contract:      ", usdtAddr);
  console.log("CommunityProtocol:  ", protocolAddr);
  if (chainId === 97) {
    console.log(`BscScan Testnet:     https://testnet.bscscan.com/address/${protocolAddr}`);
  }
  console.log("Frontend .env.local & deployments.json updated automatically!");
  console.log("============================================================");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

# $25 USDT Decentralized Community Compensation Protocol (BSC BEP-20)

100% Decentralized Web3 DApp (Solidity Smart Contracts + Bright Modern Next.js TypeScript User Dashboard + Owner-Verified Admin Panel) on BNB Smart Chain (BEP-20).

## Quick Start (Localhost)

### 1. Install Dependencies
```bash
npm install
cd frontend && npm install
```

### 2. Run Smart Contract Unit Tests
```bash
npx hardhat test
```

### 3. Start Local Blockchain & Deploy Contracts
In Terminal 1:
```bash
npx hardhat node
```
In Terminal 2:
```bash
npx hardhat run scripts/deploy.js --network localhost
```
This deploys `MockUSDT` (18 decimals) + `CommunityProtocol`, seeds demo accounts, and auto-configures `frontend/.env.local` and `frontend/src/lib/deployments.json`.

### 4. Start Frontend (User DApp + Admin Panel)
```bash
cd frontend
npm run dev
```
- **User DApp:** http://localhost:3000 (supports auto-fill referral URLs like `http://localhost:3000/?ref=1001` or `?ref=0x...`)
- **Admin Panel:** http://localhost:3000/admin (protected by Owner Wallet + Signature Verification)

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title MockUSDT (BEP-20)
 * @notice Localhost & BSC Testnet USDT token with configurable decimals (18 on BSC BEP-20).
 */
contract MockUSDT is ERC20 {
    uint8 private immutable _customDecimals;

    constructor(uint8 decimals_) ERC20("Tether USD (BEP20)", "USDT") {
        _customDecimals = decimals_;
        _mint(msg.sender, 10_000_000 * (10 ** decimals_));
    }

    function decimals() public view override returns (uint8) {
        return _customDecimals;
    }

    function faucet(uint256 amount) external {
        uint256 maxMint = 100_000 * (10 ** _customDecimals);
        require(amount <= maxMint, "Max 100,000 USDT per faucet");
        _mint(msg.sender, amount);
    }
}

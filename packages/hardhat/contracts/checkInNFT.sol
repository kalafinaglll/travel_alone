// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";

contract CheckInNFT is ERC1155 {
    mapping(address => mapping(uint256 => bool)) public hasCheckedIn;

    // 新增：后端服务器的钱包地址（门卫用来核对发票人身份）
    address public serverSigner;

    // 部署时，我们需要把服务器的公钥地址传给合约
    constructor(address _serverSigner) ERC1155("https://api.your-travel-dapp.com/metadata/{id}.json") {
        serverSigner = _serverSigner;
    }

    // 核心验票逻辑：密码学签名验证
    function verifySignature(address account, uint256 locationId, bytes memory signature) internal view returns (bool) {
        // 1. 重建数据指纹 (规则必须和后端一致：打包 用户地址 + 地点ID)
        bytes32 messageHash = keccak256(abi.encodePacked(account, locationId));
        
        // 2. 加上以太坊特有的前缀 (防止签名被拿到其他链上作恶)
        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));

        // 3. 将 65 字节的签名拆解成 v, r, s 三个密码学参数
        require(signature.length == 65, "Invalid signature length");
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }

        // 4. 神奇的 ecrecover：通过信息指纹和签名，反推出是哪个钱包地址签的字！
        address recoveredSigner = ecrecover(ethSignedMessageHash, v, r, s);

        // 5. 比对：反推出来的地址，是不是我们官方授权的后端地址？
        return recoveredSigner == serverSigner;
    }

    // 新版打卡函数：要求用户必须提交 signature (门票)
    function mintCheckIn(address account, uint256 locationId, bytes memory signature) public {
        // 检查 1：是否重复打卡
        require(!hasCheckedIn[account][locationId], "You have already checked in here!");

        // 检查 2：验证门票真伪！
        require(verifySignature(account, locationId, signature), "Invalid ticket! You must be at the location.");

        // 验证通过，发放奖励
        hasCheckedIn[account][locationId] = true;
        _mint(account, locationId, 1, "");
    }
}
const { ethers } = require("hardhat");

async function main() {
  // 1. 获取本地测试节点提供的钱包列表
  const signers = await ethers.getSigners();
  // signers[0] 通常是部署合约的人，我们拿 signers[1] 来扮演你的 "后端服务器"
  const serverSigner = signers[1]; 
  
  console.log("====================================");
  console.log("🏢 你的服务器端公钥地址 (填入部署脚本):");
  console.log(serverSigner.address);
  
  // 2. 模拟前端传给后端的数据
  // ⚠️ 极其重要：请把下面这个地址，换成你在浏览器 localhost:3000 右上角显示的那个钱包地址！
  const userAddress = "0x84FF4d6755C15aB5bA6Cd8567DFb9D22C90CC943"; 
  const locationId = 1123;
  
  console.log("====================================");
  console.log("👤 打卡用户地址:", userAddress);
  console.log("📍 打卡地点 ID:", locationId);

  // 3. 密码学哈希打包 (这一步和合约里的 keccak256(abi.encodePacked(...)) 严丝合缝地对应)
  const messageHash = ethers.solidityPackedKeccak256(
    ["address", "uint256"],
    [userAddress, locationId]
  );

  // 4. 服务器使用私钥进行签名 (ethers.js 会在底层自动加上那段 "\x19Ethereum..." 的防伪前缀)
  const signature = await serverSigner.signMessage(ethers.getBytes(messageHash));
  
  console.log("====================================");
  console.log("🎟️ 生成的门票 (Signature，复制到前端去铸造):");
  console.log(signature);
  console.log("====================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
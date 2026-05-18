import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const deployCheckInNFT: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🚀 正在部署打卡合约 CheckInNFT...");

  // 为了本地测试方便，我们暂时把部署者自己的钱包地址当作服务器地址传进去
  await deploy("CheckInNFT", {
    from: deployer,
    args: ["0x70997970C51812dc3A010C7d01b50e0d17dc79C8"], // <-- 这里变了！传入 deployer 作为 serverSigner
    log: true,
    autoMine: true,
  });
};

export default deployCheckInNFT;
// 给这个脚本打个标签
deployCheckInNFT.tags = ["CheckInNFT"];

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ethers } from "ethers";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLOCKCHAIN_ROOT = path.resolve(__dirname, "..");
const ARTIFACTS_LOCAL = path.join(BLOCKCHAIN_ROOT, "artifacts-local");
const ARTIFACTS_COMPILED = path.join(BLOCKCHAIN_ROOT, "artifacts", "smart-contracts");

const RPC_URL = process.env.BLOCKCHAIN_RPC_URL || process.env.SEPOLIA_RPC_URL;
const PRIVATE_KEY = process.env.BLOCKCHAIN_PRIVATE_KEY;

if (!RPC_URL) {
  throw new Error("BLOCKCHAIN_RPC_URL (or SEPOLIA_RPC_URL) is required.");
}
if (!PRIVATE_KEY) {
  throw new Error("BLOCKCHAIN_PRIVATE_KEY is required.");
}

const CONTRACTS = [
  { name: "CertificateVerification", file: "CertificateVerification.json", envKey: "CERTIFICATE_CONTRACT_ADDRESS", deployFile: "deployment.json" },
  { name: "RecruiterVerification", file: "RecruiterVerification.json", envKey: "RECRUITER_VERIFICATION_CONTRACT_ADDRESS", deployFile: "recruiter_deployment.json" },
  { name: "SkillBadge", file: "SkillBadge.json", envKey: "SKILL_BADGE_CONTRACT_ADDRESS", deployFile: "skill_badge_deployment.json" },
  { name: "AccessControl", file: "AccessControl.json", envKey: "ACCESS_CONTROL_CONTRACT_ADDRESS", deployFile: "access_control_deployment.json" },
];

function loadArtifact(contractName, fileName) {
  const localPath = path.join(ARTIFACTS_LOCAL, fileName);
  if (fs.existsSync(localPath)) {
    return JSON.parse(fs.readFileSync(localPath, "utf8"));
  }
  const compiledPath = path.join(ARTIFACTS_COMPILED, `${contractName}.sol`, `${contractName}.json`);
  if (fs.existsSync(compiledPath)) {
    return JSON.parse(fs.readFileSync(compiledPath, "utf8"));
  }
  throw new Error(`Artifact not found for ${contractName}`);
}

async function main() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const network = await provider.getNetwork();
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  const balance = await provider.getBalance(wallet.address);

  console.log(`Network: ${network.name} (chainId=${network.chainId})`);
  console.log(`Deployer: ${wallet.address}`);
  console.log(`Balance: ${ethers.formatEther(balance)} ETH`);

  if (balance === 0n) {
    throw new Error("Deployer wallet has 0 ETH on this network. Fund it with Sepolia test ETH first.");
  }

  const results = {};

  for (const c of CONTRACTS) {
    const artifact = loadArtifact(c.name, c.file);
    const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
    console.log(`\nDeploying ${c.name}...`);
    const contract = await factory.deploy();
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    const txHash = contract.deploymentTransaction()?.hash || "";
    console.log(`  Deployed ${c.name} at ${address} (tx: ${txHash})`);

    results[c.envKey] = address;

    const record = {
      contract: c.name,
      contractName: c.name,
      address,
      contractAddress: address,
      network: network.name,
      chainId: Number(network.chainId),
      rpcUrl: RPC_URL,
      deployer: wallet.address,
      txHash,
      deployed_at: new Date().toISOString(),
    };
    fs.writeFileSync(path.join(ARTIFACTS_LOCAL, c.deployFile), JSON.stringify(record, null, 2));
  }

  console.log("\n=== ADD THESE ENV VARS TO YOUR BACKEND ===");
  console.log(`BLOCKCHAIN_RPC_URL=${RPC_URL}`);
  for (const [k, v] of Object.entries(results)) {
    console.log(`${k}=${v}`);
  }
}

main().catch((err) => {
  console.error("Deployment failed:", err);
  process.exit(1);
});

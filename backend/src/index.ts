import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { ethers } from "ethers";
import { z } from "zod";

const app = express();
app.use(helmet()); app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" })); app.use(express.json({ limit: "20kb" }));
const address = process.env.CONTRACT_ADDRESS;
const abi = ["event DocumentRegistered(bytes32 indexed hash, address indexed owner, uint256 timestamp)"];
const configured = Boolean(address && ethers.isAddress(address));
const provider = configured ? new ethers.JsonRpcProvider(process.env.COSTON2_RPC_URL || "https://coston2-api.flare.network/ext/C/rpc") : null;
const contract = configured && provider ? new ethers.Contract(address!, abi, provider) : null;
const query = z.object({ wallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(), limit: z.coerce.number().min(1).max(100).default(30) });

app.get("/health", (_req, res) => res.json({ ok: true, chain: "coston2", configured }));
app.get("/api/documents", async (req, res) => {
  const parsed = query.safeParse(req.query); if (!parsed.success) return res.status(400).json({ error: "Invalid query" });
  if (!contract) return res.json({ documents: [], demo: true });
  try {
    const filter = parsed.data.wallet ? contract.filters.DocumentRegistered(null, parsed.data.wallet) : contract.filters.DocumentRegistered();
    const latest = await provider!.getBlockNumber();
    const logs = await contract.queryFilter(filter, Math.max(0, latest - 50000), latest);
    const documents = logs.slice(-parsed.data.limit).reverse().map((log) => {
      const e = log as ethers.EventLog;
      return { hash: e.args.hash, owner: e.args.owner, timestamp: Number(e.args.timestamp), transactionHash: e.transactionHash };
    });
    res.json({ documents });
  } catch { res.status(503).json({ error: "Unable to read Coston2. Try again shortly." }); }
});
app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.listen(Number(process.env.PORT || 8787), () => console.log("ProofVault API listening"));

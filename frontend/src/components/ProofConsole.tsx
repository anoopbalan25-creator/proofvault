import { useEffect, useMemo, useState } from "react";
import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import toast from "react-hot-toast";

import {
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck2,
  FileUp,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";

type Proof = {
  hash: string;
  owner: string;
  timestamp: number;
  transactionHash?: string;
  fileName?: string;
  action: "registered" | "verified";
};

const COSTON2 = {
  chainId: "0x72",
  chainName: "Flare Coston2 Testnet",
  nativeCurrency: {
    name: "C2FLR",
    symbol: "C2FLR",
    decimals: 18,
  },
  rpcUrls: ["https://coston2-api.flare.network/ext/C/rpc"],
  blockExplorerUrls: ["https://coston2-explorer.flare.network"],
};

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "";
const EXPLORER_URL = "https://coston2-explorer.flare.network";
const HISTORY_KEY = "proofvault-history";
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const SUPPORTED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const CONTRACT_ABI = [
  "function registerDocument(bytes32 hash)",
  "function verifyDocument(bytes32 hash) view returns (bool)",
  "function ownerOfDocument(bytes32 hash) view returns (address)",
  "function timestampOfDocument(bytes32 hash) view returns (uint256)",
];

const isContractConfigured = /^0x[a-fA-F0-9]{40}$/.test(CONTRACT_ADDRESS);

const shortenAddress = (address: string) =>
  `${address.slice(0, 6)}…${address.slice(-4)}`;

interface ProofConsoleProps {
  walletAddress: string;
  isCoston2: boolean;
  connectWallet: () => Promise<void>;
  switchToCoston2: () => Promise<void>;
}

export default function ProofConsole({
  walletAddress,
  isCoston2,
  connectWallet,
  switchToCoston2,
}: ProofConsoleProps) {
  const [activeTab, setActiveTab] = useState<"register" | "verify" | "dashboard">(
    "register"
  );
  const [file, setFile] = useState<File | null>(null);
  const [documentHash, setDocumentHash] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [proof, setProof] = useState<Proof | null>(null);
  const [history, setHistory] = useState<Proof[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory) as Proof[]);
      }
    } catch {
      localStorage.removeItem(HISTORY_KEY);
    }
  }, []);

  const registeredCount = useMemo(
    () => history.filter((item) => item.action === "registered").length,
    [history]
  );

  const saveHistory = (entry: Proof) => {
    setHistory((currentHistory) => {
      const updatedHistory = [
        entry,
        ...currentHistory.filter(
          (item) => !(item.hash === entry.hash && item.action === entry.action)
        ),
      ].slice(0, 50);

      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      return updatedHistory;
    });
  };

  const hashFile = async (selectedFile: File) => {
    const fileBuffer = await selectedFile.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", fileBuffer);

    return `0x${Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")}`;
  };

  const handleFileUpload = async (selectedFile?: File) => {
    if (!selectedFile) return;

    if (
      !SUPPORTED_TYPES.includes(selectedFile.type) ||
      selectedFile.size > MAX_FILE_SIZE
    ) {
      toast.error("Use a PDF, PNG, JPG, or DOCX file under 20MB.");
      return;
    }

    setIsLoading(true);
    setProof(null);

    try {
      const hash = await hashFile(selectedFile);
      setFile(selectedFile);
      setDocumentHash(hash);
      toast.success("SHA-256 fingerprint generated locally.");
    } catch {
      toast.error("Unable to generate a fingerprint for this file.");
    } finally {
      setIsLoading(false);
    }
  };

  const getWriteContract = async () => {
    if (!window.ethereum) throw new Error("Connect MetaMask first.");
    if (!isContractConfigured) {
      throw new Error("Set VITE_CONTRACT_ADDRESS to enable blockchain registration.");
    }
    const provider = new BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  };

  const getReadContract = () => {
    if (!isContractConfigured) {
      throw new Error("Set VITE_CONTRACT_ADDRESS to enable blockchain verification.");
    }
    const provider = new JsonRpcProvider(COSTON2.rpcUrls[0]);
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  };

  const registerDocument = async () => {
    if (!file || !documentHash) {
      toast.error("Upload a document first.");
      return;
    }
    if (!walletAddress) {
      await connectWallet();
      return;
    }
    if (!isCoston2) {
      await switchToCoston2();
      return;
    }

    setIsLoading(true);

    try {
      const contract = await getWriteContract();
      const alreadyRegistered = await contract.verifyDocument(documentHash);

      if (alreadyRegistered) {
        throw new Error("This document is already registered.");
      }

      const transaction = await contract.registerDocument(documentHash);
      toast.loading("Anchoring proof on Flare…", { id: "register-proof" });

      const receipt = await transaction.wait();

      const registeredProof: Proof = {
        hash: documentHash,
        owner: walletAddress,
        timestamp: Math.floor(Date.now() / 1000),
        transactionHash: receipt.hash,
        fileName: file.name,
        action: "registered",
      };

      setProof(registeredProof);
      saveHistory(registeredProof);
      toast.success("Document proof registered on Flare!", { id: "register-proof" });
    } catch (error) {
      toast.dismiss("register-proof");
      toast.error(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const verifyDocument = async () => {
    if (!file || !documentHash) {
      toast.error("Upload a document first.");
      return;
    }

    setIsLoading(true);

    try {
      if (!isContractConfigured) {
        const savedProof = history.find(
          (item) => item.hash === documentHash && item.action === "registered"
        );

        if (!savedProof) {
          throw new Error(
            "No local proof found. Configure VITE_CONTRACT_ADDRESS for on-chain verification."
          );
        }

        const verifiedProof: Proof = {
          ...savedProof,
          fileName: file.name,
          action: "verified",
        };

        setProof(verifiedProof);
        saveHistory(verifiedProof);
        toast.success("Document verified in local history.");
        return;
      }

      const contract = getReadContract();
      const exists = await contract.verifyDocument(documentHash);

      if (!exists) {
        throw new Error("No Flare proof exists for this document.");
      }

      const [owner, timestamp] = await Promise.all([
        contract.ownerOfDocument(documentHash),
        contract.timestampOfDocument(documentHash),
      ]);

      const verifiedProof: Proof = {
        hash: documentHash,
        owner,
        timestamp: Number(timestamp),
        fileName: file.name,
        action: "verified",
      };

      setProof(verifiedProof);
      saveHistory(verifiedProof);
      toast.success("Document verified on Flare Coston2!");
    } catch (error) {
      setProof(null);
      toast.error(error instanceof Error ? error.message : "Verification failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="proof-console" className="bg-slate-50 py-24 dark:bg-[#06111f]">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 text-center">
          <p className="font-bold uppercase tracking-[0.2em] text-pink-600">
            Proof Console
          </p>
          <h2 className="mt-3 text-4xl font-black">
            Register, verify, and manage proofs
          </h2>
          <p className="mt-4 text-slate-500">
            Your original document remains on this device. Only its SHA-256 fingerprint
            reaches Flare.
          </p>
        </div>

        <div className="mb-6 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => { setActiveTab("register"); setProof(null); }}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "register" ? "bg-pink-600 text-white" : "bg-white text-slate-500 shadow-sm dark:bg-slate-800"
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("verify"); setProof(null); }}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "verify" ? "bg-pink-600 text-white" : "bg-white text-slate-500 shadow-sm dark:bg-slate-800"
            }`}
          >
            Verify
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "dashboard" ? "bg-pink-600 text-white" : "bg-white text-slate-500 shadow-sm dark:bg-slate-800"
            }`}
          >
            Dashboard
          </button>
        </div>

        {activeTab === "dashboard" ? (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b30]">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Connected wallet
                </p>
                <p className="mt-2 text-xl font-black">
                  {walletAddress ? shortenAddress(walletAddress) : "Not connected"}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b30]">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Registered proofs
                </p>
                <p className="mt-2 text-xl font-black">{registeredCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1b30]">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  History records
                </p>
                <p className="mt-2 text-xl font-black">{history.length}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b1b30]">
              <h3 className="text-xl font-black">Proof history</h3>
              {history.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Register or verify a document to create local history.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {history.map((entry, index) => (
                    <div
                      key={`${entry.hash}-${entry.action}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div>
                        <p className="font-bold">{entry.fileName || "Document proof"}</p>
                        <code className="text-xs text-slate-500">
                          {entry.hash.slice(0, 22)}…
                        </code>
                      </div>
                      <div className="text-right text-sm">
                        <p className="capitalize">{entry.action}</p>
                        <p className="text-slate-500">
                          {new Date(entry.timestamp * 1000).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.8fr]">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1b30]">
              <h3 className="text-2xl font-black">
                {activeTab === "register" ? "Anchor a document" : "Verify a document"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {activeTab === "register"
                  ? "Create an immutable timestamp and ownership record."
                  : "Compare your document fingerprint with the Flare blockchain."}
              </p>

              <label className="mt-6 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 px-5 text-center transition hover:border-pink-500 hover:bg-pink-50 dark:border-slate-700 dark:hover:bg-pink-950/20">
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.docx"
                  onChange={(event) => void handleFileUpload(event.target.files?.[0])}
                />
                <FileUp className="mb-3 text-pink-600" size={38} />
                <strong>
                  {file ? file.name : "Drop a document or click to browse"}
                </strong>
                <span className="mt-2 text-xs text-slate-500">
                  PDF, PNG, JPG, DOCX · Maximum 20MB
                </span>
              </label>

              {documentHash && (
                <div className="mt-5 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                    <span>SHA-256 fingerprint</span>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(documentHash);
                        toast.success("Fingerprint copied.");
                      }}
                    >
                      <Copy size={15} />
                    </button>
                  </div>
                  <code className="block break-all text-xs">{documentHash}</code>
                </div>
              )}

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!file || isLoading}
                  onClick={registerDocument}
                  className="flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-4 py-3 font-bold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading && activeTab === "register" ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <FileCheck2 size={18} />
                  )}
                  Register Proof
                </button>

                <button
                  type="button"
                  disabled={!file || isLoading}
                  onClick={verifyDocument}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-bold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {isLoading && activeTab === "verify" ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Search size={18} />
                  )}
                  Verify Proof
                </button>
              </div>
            </div>

            <aside className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b1b30]">
                <p className="font-bold">Network status</p>
                <p className="mt-3 flex items-center gap-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isCoston2 ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {isCoston2
                    ? "Flare Coston2 connected"
                    : walletAddress
                    ? "Wrong network selected"
                    : "Wallet not connected"}
                </p>
                {walletAddress && !isCoston2 && (
                  <button
                    type="button"
                    onClick={switchToCoston2}
                    className="mt-4 rounded-xl bg-pink-600 px-4 py-2 text-sm font-bold text-white"
                  >
                    Switch to Coston2
                  </button>
                )}
                <p className="mt-4 text-xs text-slate-500">
                  {isContractConfigured
                    ? "ProofVault contract configured"
                    : "Demo mode until VITE_CONTRACT_ADDRESS is configured"}
                </p>
              </div>

              {!proof ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b1b30]">
                  <ShieldCheck className="mb-4 text-pink-600" size={32} />
                  <h3 className="font-bold">Private by design</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    ProofVault never uploads your document. Only its cryptographic
                    fingerprint is stored on-chain.
                  </p>
                </div>
              ) : (
                <div className="rounded-3xl border border-emerald-200 bg-white p-6 dark:border-emerald-900 dark:bg-[#0b1b30]">
                  <div className="mb-5 flex gap-3">
                    <CheckCircle2 className="text-emerald-500" />
                    <div>
                      <h3 className="font-bold">Document verified</h3>
                      <p className="text-xs text-slate-500">Authenticity record found</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Owner</p>
                  <p className="font-mono text-sm">{shortenAddress(proof.owner)}</p>
                  <p className="mt-3 text-xs text-slate-500">Registration date</p>
                  <p className="text-sm">
                    {new Date(proof.timestamp * 1000).toLocaleString()}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">Fingerprint</p>
                  <code className="block break-all text-xs">{proof.hash}</code>
                  {proof.transactionHash && (
                    <a
                      href={`${EXPLORER_URL}/tx/${proof.transactionHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold dark:border-slate-700"
                    >
                      View transaction
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
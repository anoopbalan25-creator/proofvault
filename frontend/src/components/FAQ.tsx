export default function FAQ() {
  return (
    <section className="py-20 bg-white dark:bg-slate-900">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="text-4xl font-black text-center">
          Frequently Asked Questions
        </h2>

        <div className="mt-12 space-y-6">

          <div className="card">
            <h3 className="font-bold text-lg">
              Does ProofVault store my documents?
            </h3>
            <p className="mt-3 text-slate-500">
              No. Your files never leave your device. Only the SHA-256 hash is
              recorded on the Flare blockchain.
            </p>
          </div>

          <div className="card">
            <h3 className="font-bold text-lg">
              Can anyone read my document?
            </h3>
            <p className="mt-3 text-slate-500">
              No. Only the cryptographic fingerprint is stored, making it
              impossible to reconstruct the original file.
            </p>
          </div>

          <div className="card">
            <h3 className="font-bold text-lg">
              Why use Flare?
            </h3>
            <p className="mt-3 text-slate-500">
              Flare provides decentralized infrastructure that makes document
              verification transparent, secure, and tamper resistant.
            </p>
          </div>

          <div className="card">
            <h3 className="font-bold text-lg">
              Who can verify a document?
            </h3>
            <p className="mt-3 text-slate-500">
              Anyone with the original file can verify its authenticity by
              generating the same SHA-256 fingerprint.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
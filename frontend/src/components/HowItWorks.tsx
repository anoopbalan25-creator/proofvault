export default function HowItWorks() {
  return (
    <section className="py-20 bg-white dark:bg-slate-900">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-4xl font-black text-center">
          How ProofVault Works
        </h2>

        <p className="mt-4 text-center text-slate-500">
          Register and verify documents in four simple steps.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-4">
          <div className="card text-center">
            <div className="text-4xl mb-4">📄</div>
            <h3 className="font-bold">Upload</h3>
            <p className="mt-2 text-slate-500">
              Choose your document.
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="font-bold">Hash</h3>
            <p className="mt-2 text-slate-500">
              SHA-256 fingerprint is generated locally.
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">⛓️</div>
            <h3 className="font-bold">Register</h3>
            <p className="mt-2 text-slate-500">
              Hash is stored on Flare blockchain.
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">✅</div>
            <h3 className="font-bold">Verify</h3>
            <p className="mt-2 text-slate-500">
              Anyone can verify authenticity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
export default function WhyFlare() {
  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-4xl font-black text-center">
          Why Flare?
        </h2>

        <p className="mt-4 text-center text-slate-500 max-w-3xl mx-auto">
          ProofVault is powered by Flare Network, providing secure,
          decentralized, and low cost blockchain infrastructure for
          document authenticity.
        </p>

        <div className="mt-14 grid gap-8 md:grid-cols-3">

          <div className="card">
            <div className="text-4xl">⚡</div>
            <h3 className="mt-4 text-xl font-bold">
              Fast Transactions
            </h3>
            <p className="mt-2 text-slate-500">
              Register proofs within seconds using Flare Coston2.
            </p>
          </div>

          <div className="card">
            <div className="text-4xl">🔒</div>
            <h3 className="mt-4 text-xl font-bold">
              Immutable Storage
            </h3>
            <p className="mt-2 text-slate-500">
              Once registered, document hashes cannot be altered.
            </p>
          </div>

          <div className="card">
            <div className="text-4xl">🌍</div>
            <h3 className="mt-4 text-xl font-bold">
              Decentralized Trust
            </h3>
            <p className="mt-2 text-slate-500">
              Anyone can independently verify document authenticity.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
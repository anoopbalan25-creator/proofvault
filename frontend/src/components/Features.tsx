export default function Features() {
  const features = [
    {
      title: "Privacy First",
      icon: "🔒",
      description:
        "Your documents never leave your device. Only a secure SHA-256 fingerprint is stored on the Flare blockchain.",
    },
    {
      title: "Tamper Proof",
      icon: "🛡️",
      description:
        "Blockchain technology guarantees immutable proof of ownership and document authenticity.",
    },
    {
      title: "Lightning Fast",
      icon: "⚡",
      description:
        "Register and verify documents within seconds using the power of the Flare Network.",
    },
  ];

  return (
    <section className="py-24 bg-white dark:bg-[#06111f]">
      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-4xl font-black text-center mb-4">
          Why Choose ProofVault?
        </h2>

        <p className="text-center text-slate-500 max-w-2xl mx-auto mb-14">
          Enterprise grade blockchain document verification with privacy,
          security and simplicity at its core.
        </p>

        <div className="grid md:grid-cols-3 gap-8">

          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl bg-white dark:bg-[#0b1b30] border border-slate-200 dark:border-slate-700 p-8 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
            >
              <div className="text-5xl mb-6">
                {feature.icon}
              </div>

              <h3 className="text-2xl font-bold mb-4">
                {feature.title}
              </h3>

              <p className="text-slate-500 leading-7">
                {feature.description}
              </p>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
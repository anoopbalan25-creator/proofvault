import logo from "../assets/ProofVault.jpg";

export default function Hero() {
  return (
    <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-24">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-12 items-center">

        {/* Left Side */}
        <div>

          <div className="flex items-center gap-4 mb-8">
            <img
  src={logo}
  alt="ProofVault Logo"
  className="w-20 h-20 rounded-2xl object-cover shadow-lg"
/>

            <div>
              <h1 className="text-5xl font-black">
                ProofVault
              </h1>

              <p className="text-pink-400 font-semibold">
                Blockchain Document Verification
              </p>
            </div>
          </div>

          <h2 className="text-6xl font-black leading-tight">
            Secure.
            <br />
            Verify.
            <br />
            Trust.
          </h2>

          <p className="mt-8 text-xl text-slate-300 leading-8">
            ProofVault protects your important documents using SHA-256
            cryptography and the Flare Blockchain. Your files never leave
            your device.
          </p>

          <div className="mt-10 flex gap-5">
            <button className="rounded-full bg-pink-600 hover:bg-pink-700 px-8 py-4 font-bold shadow-lg transition">
              Register Proof
            </button>

            <button className="rounded-full border border-white/30 px-8 py-4 hover:bg-white/10 transition">
              Learn More
            </button>
          </div>

        </div>

       {/* Right Side */}
<div className="flex justify-center">
  <img
    src={logo}
    alt="ProofVault"
    className="w-80 rounded-3xl shadow-2xl object-contain"
  />
</div>
      </div>
    </section>
  );
}
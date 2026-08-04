export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 py-16 mt-20">
      <div className="mx-auto max-w-7xl px-6">

        <div className="grid gap-10 md:grid-cols-4">

          <div>
            <h2 className="text-2xl font-black text-white">
              ProofVault
            </h2>

            <p className="mt-4 text-sm leading-7">
              Secure blockchain document verification powered by
              Flare Network.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-4">
              Product
            </h3>

            <ul className="space-y-2">
              <li>Register Proof</li>
              <li>Verify Document</li>
              <li>Dashboard</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-white mb-4">
              Resources
            </h3>

            <ul className="space-y-2">
              <li>Flare Network</li>
              <li>Documentation</li>
              <li>GitHub</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-white mb-4">
              Contact
            </h3>

            <ul className="space-y-2">
              <li>Email</li>
              <li>LinkedIn</li>
              <li>Support</li>
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 text-center text-sm">
          © 2026 ProofVault. All rights reserved.
          <br />
          Built for the Flare Blockchain Hackathon.
        </div>

      </div>
    </footer>
  );
}
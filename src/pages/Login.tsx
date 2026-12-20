export default function Login({ signIn }: { signIn: () => void }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1736] via-[#12307a] to-[#1658E5] p-4">
      <span aria-hidden className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <span aria-hidden className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="card relative w-full max-w-sm p-8 shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)]">
        <img src="/logo.png" alt="TraccBox" className="h-9" />
        <h1 className="mt-6 text-2xl font-semibold">Super Admin</h1>
        <p className="mt-1 text-sm text-gray-500">For TraccBox staff who run the platform.</p>
        <p className="mt-5 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900 ring-1 ring-amber-200">Real sign-in needs the backend. This preview holds sample data only, so no password is asked for.</p>
        <button type="button" className="btn-primary mt-5 w-full py-2.5" onClick={signIn}>Enter the sample console</button>
      </div>
    </main>
  );
}

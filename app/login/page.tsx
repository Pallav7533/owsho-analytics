import { login } from "./actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const field = "mt-1 w-full rounded border border-slate-300 px-3 py-2";
  return (
    <main className="grid min-h-screen place-items-center bg-[#0d2149] p-4">
      <form action={login} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8">
        <div>
          <img src="/analytics/logo-color.png" alt="Owsho Marketplace" className="mx-auto mb-3 h-16" />
          <h1 className="text-2xl font-bold">Owsho Analytics</h1>
          <p className="text-sm text-slate-600">Marketplace Business Intelligence & Management Reporting System</p>
        </div>
        <label className="block text-sm">Email<input name="email" type="email" required className={field} /></label>
        <label className="block text-sm">Password<input name="password" type="password" required className={field} /></label>
        {error && <p role="alert" className="text-sm text-red-700">Email or password did not match. Try again.</p>}
        <button className="w-full rounded bg-[#0871bd] py-2 font-medium text-white">Log in</button>
      </form>
    </main>
  );
}

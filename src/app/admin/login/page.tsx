export default function AdminLogin() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 p-6">
      <h1 className="text-lg font-semibold">Admin</h1>
      <form action="/api/admin/login" method="post" className="flex flex-col gap-3">
        <label htmlFor="password" className="text-sm text-zinc-600">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="rounded border border-zinc-300 px-3 py-2"
        />
        <button type="submit" className="rounded bg-zinc-900 px-3 py-2 text-white">
          Entrar
        </button>
      </form>
    </main>
  );
}

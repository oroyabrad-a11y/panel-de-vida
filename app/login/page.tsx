import { LoginButton } from "./login-button";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Panel de Vida</h1>
        <p className="mt-1 text-sm text-muted-foreground">Tu día en una sola página.</p>
      </div>
      <LoginButton />
      {error && <p className="text-sm text-muted-foreground">No se pudo iniciar sesión. Intenta otra vez.</p>}
    </main>
  );
}

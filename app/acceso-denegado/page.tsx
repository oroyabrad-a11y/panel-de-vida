import Link from "next/link";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";

export default function AccesoDenegado() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-semibold tracking-tight">Acceso denegado</h1>
      <p className="text-sm text-muted-foreground">
        Esta es una app personal y tu cuenta no tiene permiso para entrar.
      </p>
      <form action={signOut} className="flex gap-2">
        <Button type="submit" variant="outline">Cerrar sesión</Button>
        <Button asChild variant="ghost"><Link href="/login">Volver</Link></Button>
      </form>
    </main>
  );
}

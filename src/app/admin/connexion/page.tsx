import Image from "next/image";
import { LoginForm } from "./LoginForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <Image src="/logo-maison-du-viager.png" alt="La Maison du Viager" width={241} height={142} className="mx-auto h-20 w-auto" priority />
      <h1 className="mt-6 text-center text-2xl font-semibold">Administration</h1>
      {error === "acces" && (
        <p role="alert" className="mt-4 rounded border-2 border-red-600 bg-white p-3 text-red-600">
          Ce compte n&apos;a pas accès à l&apos;administration. Demandez à un administrateur de vous ajouter.
        </p>
      )}
      <LoginForm />
    </div>
  );
}

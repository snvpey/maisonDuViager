import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { requireStaff } from "@/lib/admin";
import { createUser, deleteUser, setRole } from "./actions";

export default async function Users() {
  const { supabase, user } = await requireStaff("admin");
  const { data } = await supabase.from("profiles").select("id, email, role, created_at").order("created_at");
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Utilisateurs</h1>
      <p className="mt-2 text-brown-600">
        <strong>Administrateur</strong> : tout, y compris coordonnées et comptes. <strong>Éditeur</strong> : annonces, pages, accueil et messages.
      </p>
      <ul className="mt-6 divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
        {(data ?? []).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <span>
              {p.email} {p.id === user.id && <span className="text-sm text-brown-600">(vous)</span>}
            </span>
            {p.id !== user.id ? (
              <div className="flex flex-wrap gap-2">
                <form action={setRole} className="flex gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <label className="sr-only" htmlFor={`role-${p.id}`}>Rôle de {p.email}</label>
                  <select id={`role-${p.id}`} name="role" defaultValue={p.role} className="field">
                    <option value="editor">Éditeur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                  <button className="btn btn-outline">Changer</button>
                </form>
                <form action={deleteUser}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton message={`Supprimer le compte ${p.email} ?`}>Supprimer</ConfirmButton>
                </form>
              </div>
            ) : (
              <span className="text-sm">{p.role === "admin" ? "Administrateur" : "Éditeur"}</span>
            )}
          </li>
        ))}
      </ul>
      <AdminForm action={createUser} className="mt-8 grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="text-xl font-semibold sm:col-span-2">Ajouter un compte</h2>
        <div>
          <label htmlFor="email" className="mb-1 block font-semibold">E-mail</label>
          <input id="email" name="email" type="email" required className="field" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-semibold">Mot de passe provisoire (12 caractères min.)</label>
          <input id="password" name="password" type="text" minLength={12} required autoComplete="off" className="field" />
        </div>
        <div>
          <label htmlFor="role" className="mb-1 block font-semibold">Rôle</label>
          <select id="role" name="role" className="field">
            <option value="editor">Éditeur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
        <div className="flex items-end">
          <button className="btn btn-brown">Créer le compte</button>
        </div>
      </AdminForm>
    </div>
  );
}

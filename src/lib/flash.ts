import "server-only";
import { cookies } from "next/headers";

export const FLASH_COOKIE = "mdv_flash";

/** Message à afficher en notification sur la page suivante (lu puis effacé par <Toaster />). Next encode déjà la valeur. */
export async function setFlash(message: string) {
  (await cookies()).set(FLASH_COOKIE, message, { path: "/", maxAge: 60, sameSite: "lax" });
}

import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { requireStaff } from "@/lib/admin";

// Aperçu avant publication : réservé à l'équipe (les clients connectés n'y ont pas accès), active le mode brouillon puis ouvre la page.
export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path") ?? "/";
  const draft = await draftMode();
  if (req.nextUrl.searchParams.get("off")) draft.disable();
  else {
    await requireStaff();
    draft.enable();
  }
  redirect(path.startsWith("/") && !path.startsWith("//") ? path : "/");
}

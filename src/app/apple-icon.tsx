import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// shortcut: logo PNG 241×142 recadré dans un carré ; remplacer par une icône dédiée quand le logo vectoriel sera fourni.
export default async function AppleIcon() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/logo-maison-du-viager.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={170} height={100} alt="" />
      </div>
    ),
    size,
  );
}

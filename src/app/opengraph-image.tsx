import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "La Maison du Viager — acheter et vendre en viager";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/logo-maison-du-viager.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fff", borderBottom: "24px solid #633735" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={482} height={284} alt="" />
        <div style={{ marginTop: 40, fontSize: 44, color: "#633735" }}>Acheter et vendre en viager partout en France</div>
      </div>
    ),
    size,
  );
}

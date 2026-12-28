import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { salao } from "@/data/salao";
import { caminhoLogo, temLogo } from "@/lib/logo";

export const alt = `${salao.nomeCompleto}. Agende seu horário.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Imagem() {
  const fonte = await readFile(join(process.cwd(), "assets", "GildaDisplay-Regular.ttf"));
  const logo = temLogo
    ? `data:image/png;base64,${(await readFile(caminhoLogo)).toString("base64")}`
    : null;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#4b1f6f", color: "#fff", fontFamily: "Gilda" }}>
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" width={300} height={300} style={{ objectFit: "contain" }} />
        ) : (
          <div style={{ display: "flex", fontSize: 150, lineHeight: 1 }}>{salao.nome}</div>
        )}
        <div style={{ display: "flex", fontSize: 42, marginTop: 18, color: "#e6dced" }}>{salao.complemento}</div>
        <svg width="1200" height="110" viewBox="0 0 1200 110" style={{ marginTop: 24 }}>
          <path d="M0 70C130 0 230 10 350 55s230 60 370 5 250-60 480 10" fill="none" stroke="#c9a24b" strokeWidth="4" />
        </svg>
        <div style={{ display: "flex", fontSize: 46, marginTop: 24 }}>Agende seu horário</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gilda", data: fonte, weight: 400, style: "normal" }] },
  );
}

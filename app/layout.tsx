import type { Metadata, Viewport } from "next";
import { Figtree, Gilda_Display } from "next/font/google";
import { salao } from "@/data/salao";
import "./globals.css";

const titulo = Gilda_Display({ weight: "400", subsets: ["latin"], variable: "--fonte-titulo" });
const texto = Figtree({ subsets: ["latin"], variable: "--fonte-texto" });

const descricao = "Escolha o serviço, a profissional e o horário. Leva menos de um minuto.";

export const metadata: Metadata = {
  title: { default: salao.nomeCompleto, template: `%s | ${salao.nome}` },
  description: descricao,
  robots: { index: false, follow: false },
  openGraph: {
    title: `Agende seu horário no ${salao.nome}`,
    description: descricao,
    siteName: salao.nomeCompleto,
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#4b1f6f", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}

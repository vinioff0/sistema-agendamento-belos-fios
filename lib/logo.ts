import { existsSync } from "node:fs";
import { join } from "node:path";

/** Só no servidor: usa /public/logo.png quando o arquivo existir. */
export const caminhoLogo = join(process.cwd(), "public", "logo.png");
export const temLogo = existsSync(caminhoLogo);

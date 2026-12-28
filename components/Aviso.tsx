import { Icone } from "./Icones";

export function Aviso({ children, tom = "neutro" }: { children: React.ReactNode; tom?: "neutro" | "erro" }) {
  return (
    <div
      role={tom === "erro" ? "alert" : undefined}
      className={`flex gap-3 rounded-lg p-4 ${tom === "erro" ? "bg-erro-fundo text-erro" : "bg-lilas text-tinta"}`}
    >
      <Icone nome="aviso" className="mt-0.5 size-5" />
      <div>{children}</div>
    </div>
  );
}

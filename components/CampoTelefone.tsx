"use client";

import { mascararTelefone } from "@/lib/formato";

interface Props extends Omit<React.ComponentProps<"input">, "onChange" | "value"> {
  value: string;
  onChange: (valor: string) => void;
}

export function CampoTelefone({ value, onChange, ...resto }: Props) {
  return (
    <input
      {...resto}
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      placeholder="(48) 90000-0000"
      value={value}
      onChange={(e) => onChange(mascararTelefone(e.target.value))}
      className="campo tabular-nums"
    />
  );
}

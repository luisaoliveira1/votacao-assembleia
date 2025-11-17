"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAssembly } from "@/context/AssemblyContext";

const links = [
  { href: "/", label: "Início" },
  { href: "/pautas", label: "Pautas" },
  { href: "/presencas", label: "Presenças" },
  { href: "/votacao", label: "Votação" },
  { href: "/resultados", label: "Resultados" },
];

export const MainNav = () => {
  const pathname = usePathname();
  const { unidadesPresentes, pesoTotalPresente } = useAssembly();

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
      <nav className="flex overflow-x-auto rounded-full border border-zinc-200 bg-white px-2 py-1 text-sm shadow-sm">
        <ul className="flex min-w-max items-center justify-center gap-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`inline-flex items-center rounded-full px-3 py-1.5 transition ${
                    isActive
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600 shadow-sm md:text-sm">
        <span className="font-medium text-zinc-900">
          {unidadesPresentes.length} unidades presentes
        </span>
        <span className="hidden border-l border-zinc-200 pl-3 md:inline">
          Peso total:{" "}
          <strong className="text-zinc-900">
            {pesoTotalPresente.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </strong>
        </span>
      </div>
    </div>
  );
};


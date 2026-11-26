"use client";

// El «precio desde» de cada proyecto lo escribe marketing en el CRM (Página web → Proyectos).
// Las páginas de proyecto y el carrusel de inicio lo leen de ahí al cargar; mientras llega
// (o si la API no responde) se queda el texto escrito en la página.

import { useEffect, useState } from "react";

import { ProyectosWebAPI } from "@/data/proyectoWeb";

let precios: Promise<Map<string, number | null>> | null = null;

function cargarPrecios(): Promise<Map<string, number | null>> {
  if (!precios) {
    precios = ProyectosWebAPI.listarActivos({ limit: 200 })
      .then((r) => {
        const m = new Map<string, number | null>();
        for (const p of r.data ?? []) {
          if (p.ruta) m.set(p.ruta, p.precio_desde ?? null);
        }
        return m;
      })
      .catch(() => {
        precios = null;
        return new Map();
      });
  }
  return precios;
}

const enteros = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const centimos = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** «Desde S/ 224,690» o, con céntimos, «Desde S/ 76,439.41». */
export function textoPrecioDesde(precio: number): string {
  const f = Number.isInteger(precio) ? enteros : centimos;
  return `Desde S/ ${f.format(precio)}`;
}

/** «Desde S/ 224,690» según el CRM para la página (p. ej. "/neo-rivera"); null mientras carga o si no hay. */
export function usePrecioDesdeWeb(ruta: string): string | null {
  const [texto, setTexto] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    cargarPrecios().then((m) => {
      const p = m.get(ruta);
      if (vivo && p && p > 0) setTexto(textoPrecioDesde(p));
    });
    return () => {
      vivo = false;
    };
  }, [ruta]);
  return texto;
}

/** Igual, para varias páginas a la vez (el carrusel de inicio). */
export function usePreciosDesdeWeb(): Map<string, string> {
  const [m, setM] = useState<Map<string, string>>(new Map());
  useEffect(() => {
    let vivo = true;
    cargarPrecios().then((todos) => {
      const out = new Map<string, string>();
      todos.forEach((p, ruta) => {
        if (p && p > 0) out.set(ruta, textoPrecioDesde(p));
      });
      if (vivo) setM(out);
    });
    return () => {
      vivo = false;
    };
  }, []);
  return m;
}

"use client";
// MapLibre map: one style, recoloured per identity variant. Pins, cards and the walking route stay in step through the shared store.
import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as GlMap, Marker as GlMarker, StyleSpecification } from "maplibre-gl";
import { Dataset, Row, money } from "@/lib/engine";
import { roam, useRoam, Variant } from "@/lib/store";

type Palette = Record<"land" | "land2" | "park" | "water" | "bld" | "bldo" | "road" | "minor" | "casing" | "rail" | "label" | "halo" | "wlabel" | "route", string>;
const PALETTE: Record<Variant, Palette> = {
  "1": { land: "#F4EEE2", land2: "#EFE7D8", park: "#DAE5CB", water: "#A9D2CD", bld: "#EAE0CF", bldo: "#DFD3BE", road: "#FFFFFF", minor: "#FFFCF6", casing: "#E3D7C3", rail: "#DDD1BC", label: "#5B5248", halo: "#FBF7EF", wlabel: "#2F7F7A", route: "#0E5C5A" },
  "2": { land: "#F3F0EB", land2: "#EDE9E2", park: "#E5E4DA", water: "#C6CED0", bld: "#E7E2DA", bldo: "#DAD4CA", road: "#FFFFFF", minor: "#FBFAF7", casing: "#D6D0C6", rail: "#D5CFC5", label: "#262626", halo: "#F7F5F1", wlabel: "#647174", route: "#7A2B2B" },
  "4": { land: "#FAF8F3", land2: "#F4F1EA", park: "#DCE8CF", water: "#B5D8D3", bld: "#EEEAE1", bldo: "#E2DCD0", road: "#FFFFFF", minor: "#FFFFFF", casing: "#DDD6C9", rail: "#D9D2C5", label: "#0B0B0B", halo: "#FFFFFF", wlabel: "#2F7F7A", route: "#0E5C5A" },
  "3": { land: "#FAFAF8", land2: "#F4F4F1", park: "#E4F3CB", water: "#CDE5EE", bld: "#EEEEEA", bldo: "#E1E1DC", road: "#FFFFFF", minor: "#FFFFFF", casing: "#D9D9D4", rail: "#D6D6D1", label: "#0B0B0B", halo: "#FFFFFF", wlabel: "#356F84", route: "#0B0B0B" },
};
/* eslint-disable @typescript-eslint/no-explicit-any */
function tint(style: any, P: Palette, v: Variant): StyleSpecification {
  for (const l of style.layers) {
    const id: string = l.id; const p = l.paint || (l.paint = {});
    if (l.type === "background") p["background-color"] = P.land;
    else if (id === "park" || id === "landcover_wood") p["fill-color"] = P.park;
    else if (id === "water") p["fill-color"] = P.water;
    else if (id === "waterway") p["line-color"] = P.water;
    else if (id === "landuse_residential") p["fill-color"] = P.land2;
    else if (id === "building") { p["fill-color"] = P.bld; p["fill-outline-color"] = P.bldo; }
    else if (id === "road_area_pier") p["fill-color"] = P.land;
    else if (id === "road_pier") p["line-color"] = P.land;
    else if (l.type === "line" && /casing|subtle/.test(id)) p["line-color"] = P.casing;
    else if (l.type === "line" && /railway/.test(id)) p["line-color"] = /dash/.test(id) ? P.land : P.rail;
    else if (l.type === "line" && /highway_(minor|path)/.test(id)) p["line-color"] = P.minor;
    else if (l.type === "line" && /highway|tunnel/.test(id)) p["line-color"] = P.road;
    else if (l.type === "symbol") {
      p["text-color"] = /water/.test(id) ? P.wlabel : P.label; p["text-halo-color"] = P.halo;
      l.layout = l.layout || {};
      if (/^label_city/.test(id)) l.layout.visibility = "none";
      if (v === "2" && /^label_/.test(id)) { l.layout["text-transform"] = "uppercase"; l.layout["text-letter-spacing"] = 0.14; }
    }
  }
  return style as StyleSpecification;
}

export function StayMap({ rows, anchor, walks, className }: { rows: { row: Row; kind: "pick" | "other" | "trade" }[]; anchor: Dataset["anchor"]; walks: Dataset["walks"]; className?: string }) {
  const { sel, hover, variant, ready } = useRoam();
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<{ map: GlMap; Marker: typeof GlMarker; marks: GlMarker[]; pins: Record<string, HTMLButtonElement>; loaded: boolean } | null>(null);
  const latest = useRef({ rows, anchor, walks, sel, hover }); latest.current = { rows, anchor, walks, sel, hover };
  const key = rows.map((r) => `${r.row.stay.id}:${r.kind}:${r.row.total}`).join("|") + "@" + (anchor?.name ?? "") + "#" + Object.keys(walks).length;

  function draw(fit: boolean) {
    const a = api.current; if (!a || !a.loaded) return;
    const { rows, anchor, sel, hover } = latest.current;
    a.marks.forEach((m) => m.remove()); a.marks = []; a.pins = {};
    const pts: [number, number][] = [];
    if (anchor) {
      const A = anchor; const el = document.createElement("div"); el.className = "anchor-pin";
      const dot = document.createElement("i"); const name = document.createElement("b"); name.textContent = A.name; el.append(name, dot);
      a.marks.push(new a.Marker({ element: el, anchor: "bottom" }).setLngLat([A.lng, A.lat]).addTo(a.map)); pts.push([A.lng, A.lat]);
    }
    for (const { row, kind } of rows) {
      const s = row.stay; const b = document.createElement("button"); b.type = "button";
      b.className = "pin" + (kind === "pick" ? " best" : kind === "trade" ? " trade" : "") + (sel === s.id ? " on" : "") + (hover === s.id ? " hot" : "");
      b.textContent = money(row.total);
      b.setAttribute("aria-pressed", String(sel === s.id));
      b.setAttribute("aria-label", `${s.name}, ${money(row.total)}${row.perNight ? " a night" : " total"}${row.walk ? `, ${row.walk.min} minute walk to ${row.walk.anchor}` : ""}`);
      b.addEventListener("click", (e) => { e.stopPropagation(); roam.select(latest.current.sel === s.id ? null : s.id); document.querySelector(`[data-stay="${s.id}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
      b.addEventListener("mouseenter", () => roam.hover(s.id)); b.addEventListener("mouseleave", () => roam.hover(null));
      a.pins[s.id] = b; a.marks.push(new a.Marker({ element: b, anchor: "center" }).setLngLat([s.lng, s.lat]).addTo(a.map)); pts.push([s.lng, s.lat]);
    }
    route();
    if (fit && pts.length) {
      const w = box.current?.clientWidth ?? 600; const pad = w < 500 ? 48 : 88;
      const lo: [number, number] = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1]))];
      const hi: [number, number] = [Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
      a.map.fitBounds([lo, hi], { padding: pad, maxZoom: 14.5, duration: 500 });
    }
  }
  function route() {
    const a = api.current; if (!a || !a.loaded) return;
    const { rows, anchor, walks, sel, hover } = latest.current;
    const id = sel ?? hover ?? rows.find((r) => r.kind === "pick")?.row.stay.id;
    // The walking line is drawn only where a route was read. A live walking time comes without one.
    const line = anchor && id && rows.some((r) => r.row.stay.id === id) ? walks[id]?.line ?? [] : [];
    (a.map.getSource("route") as any)?.setData({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: line } });
  }

  useEffect(() => {
    if (!ready || !box.current) return;
    let dead = false; let map: GlMap | null = null;
    (async () => {
      const gl = await import("maplibre-gl");
      gl.setWorkerUrl("/shells/lab/maplibre-gl-worker.mjs");
      const st = await fetch("https://tiles.openfreemap.org/styles/positron").then((r) => r.json());
      if (dead || !box.current) return;
      map = new gl.Map({ container: box.current, style: tint(st, PALETTE[variant], variant), center: anchor ? [anchor.lng, anchor.lat] : rows[0] ? [rows[0].row.stay.lng, rows[0].row.stay.lat] : [0, 20], zoom: rows.length || anchor ? 12.4 : 1.5, attributionControl: { compact: true }, cooperativeGestures: false });
      map.addControl(new gl.NavigationControl({ showCompass: false }), "bottom-right");
      api.current = { map, Marker: gl.Marker, marks: [], pins: {}, loaded: false };
      map.on("load", () => {
        if (dead || !map) return;
        map.addSource("route", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } } });
        map.addLayer({ id: "route-halo", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#FFFFFF", "line-width": 7, "line-opacity": 0.9 } });
        map.addLayer({ id: "route", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": PALETTE[variant].route, "line-width": 3.5, "line-dasharray": [0.2, 1.8] } });
        api.current!.loaded = true; draw(true);
      });
    })();
    return () => { dead = true; api.current = null; map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, variant]);

  useEffect(() => { draw(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);
  useEffect(() => {
    const a = api.current; if (!a) return;
    for (const [id, b] of Object.entries(a.pins)) { b.classList.toggle("on", sel === id); b.classList.toggle("hot", hover === id); b.setAttribute("aria-pressed", String(sel === id)); }
    route();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, hover]);

  return <div ref={box} className={className} role="region" aria-label="Map of the stays shown" />;
}

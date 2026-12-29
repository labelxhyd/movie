"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { getPathname } from "@/i18n/navigation";

export type Point = { id: string; name: string; note: string; lat: number; lng: number };

/** Approximate positions only. The list beside the map holds the same places for keyboard and screen reader users. */
export function PlaceMap({ points, zoom, className }: { points: Point[]; zoom?: number; className?: string }) {
  const t = useTranslations("place");
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(points);
  useEffect(() => {
    let map: LeafletMap | undefined;
    let watcher: ResizeObserver | undefined;
    let gone = false;
    void import("leaflet").then((L) => {
      if (gone || !box.current) return;
      const list = JSON.parse(key) as Point[];
      map = L.map(box.current, { scrollWheelZoom: false, preferCanvas: true });
      map.attributionControl.setPrefix("Leaflet");
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 13,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      for (const p of list) {
        const text = document.createElement("div");
        const link = document.createElement("a");
        link.href = getPathname({ href: `/places/${p.id}`, locale });
        link.textContent = p.name;
        const note = document.createElement("div");
        note.textContent = p.note;
        text.append(link, note);
        L.circleMarker([p.lat, p.lng], { radius: 8, color: "#22272a", weight: 2, fillColor: "#00ef88", fillOpacity: 1 }).bindPopup(text).addTo(map);
      }
      const fit = () => {
        if (!map) return;
        if (list.length === 1) map.setView([list[0].lat, list[0].lng], zoom ?? 11);
        else if (list.length) map.fitBounds(L.latLngBounds(list.map((p) => [p.lat, p.lng])), { padding: [24, 24], maxZoom: 11 });
        else map.setView([16.5, 80], 6);
      };
      fit();
      let width = box.current.clientWidth;
      watcher = new ResizeObserver(([entry]) => {
        map?.invalidateSize();
        // The map may start hidden on phones, so it is fitted once it first gets a width.
        if (!width && entry.contentRect.width) fit();
        width = entry.contentRect.width;
      });
      watcher.observe(box.current);
    });
    return () => {
      gone = true;
      watcher?.disconnect();
      map?.remove();
    };
  }, [key, zoom, locale]);
  return <div ref={box} role="region" aria-label={t("map")} className={`isolate z-0 bg-tint ${className ?? ""}`} />;
}

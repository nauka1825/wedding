"use client";

import { resolveVenueLocation } from "@/lib/wedding-utils";

/** Embedded Google map with an "open in Google Maps" pill.
 *  Accepts coordinates, or anything `resolveVenueLocation` understands via
 *  `location` (coords, full/short Google Maps links, plain address). */
export default function GoogleMapEmbed({
  address,
  latitude,
  longitude,
  location,
  height = 220,
  className = "",
  accentColor = "#602846",
  radius = 16,
}: {
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  /** Raw `latitude` column value (number, "lat,lng" or a Maps URL). */
  location?: string | number | null;
  zoom?: number;
  height?: number;
  className?: string;
  accentColor?: string;
  radius?: number;
}) {
  const resolved = resolveVenueLocation(
    location ?? latitude ?? null,
    longitude ?? null,
    address,
  );
  if (!resolved.embedUrl) return null;

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: radius,
        overflow: "hidden",
        border: `1px solid ${accentColor}26`,
        boxShadow: `0 4px 20px ${accentColor}1f`,
        background: "#f3ede7",
      }}
    >
      <iframe
        title="Той өтетін орынның картасы"
        src={resolved.embedUrl}
        width="100%"
        height="100%"
        style={{ border: 0, display: "block" }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      {resolved.mapsUrl && (
        <a
          href={resolved.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            position: "absolute",
            bottom: 10,
            right: 10,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(255,255,255,0.96)",
            color: accentColor,
            fontFamily: "'Montserrat',sans-serif",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.06em",
            padding: "7px 12px",
            borderRadius: 999,
            textDecoration: "none",
            boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M14 3h7v7" />
            <path d="M10 14 21 3" />
            <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
          </svg>
          Google Maps
        </a>
      )}
    </div>
  );
}

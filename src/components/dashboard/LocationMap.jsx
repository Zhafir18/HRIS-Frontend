/**
 * Minimal OpenStreetMap map widget (no third-party map library, no API key).
 *
 * Renders a static OSM tile image centred on the given coordinates and links
 * to the interactive map. Google Maps is intentionally not used.
 */

const ZOOM = 16;
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = "&copy; OpenStreetMap contributors";

const toTileCoordinates = (latitude, longitude, zoom) => {
  const latRad = (latitude * Math.PI) / 180;
  const n = 2 ** zoom;
  const x = Math.floor(
    ((longitude + 180) / 360) * n,
  );
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n,
  );
  return { x, y };
};

const buildTileUrl = (latitude, longitude, zoom) => {
  const { x, y } = toTileCoordinates(latitude, longitude, zoom);
  return TILE_URL.replace("{z}", zoom).replace("{x}", x).replace("{y}", y);
};

const buildMapUrl = (latitude, longitude, zoom) =>
  `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${zoom}/${latitude}/${longitude}`;

export default function LocationMap({
  latitude,
  longitude,
  height = "h-56",
  className = "",
  ...rest
}) {
  if (latitude == null || longitude == null) return null;

  const lat = Number(latitude);
  const lng = Number(longitude);

  return (
    <figure className={`m-0 space-y-2 ${className}`} {...rest}>
      <div className={`overflow-hidden rounded-lg border border-ink-200 ${height}`}>
        <img
          src={buildTileUrl(lat, lng, ZOOM)}
          alt={`Peta lokasi absensi di ${lat.toFixed(6)}, ${lng.toFixed(6)}`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
        <span className="tabular-nums">
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </span>
        <a
          href={buildMapUrl(lat, lng, ZOOM)}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-brand-700 hover:underline"
        >
          Buka di OpenStreetMap
        </a>
      </figcaption>
      <p className="text-[10px] text-ink-400">{ATTRIBUTION}</p>
    </figure>
  );
}
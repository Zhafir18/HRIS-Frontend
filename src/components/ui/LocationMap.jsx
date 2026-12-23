// Half the visible area in degrees, about 290 m from top to bottom. The
// OpenStreetMap embed ignores a zoom parameter and only follows bbox.
const LAT_SPAN = 0.0013;
const LNG_SPAN = 0.0015;

export default function LocationMap({ heading, title, latitude, longitude, className = "" }) {
  if (latitude == null || longitude == null) return null;

  const lat = Number(latitude);
  const lng = Number(longitude);
  const embed = new URLSearchParams({
    bbox: [lng - LNG_SPAN, lat - LAT_SPAN, lng + LNG_SPAN, lat + LAT_SPAN].join(","),
    layer: "mapnik",
    marker: `${lat},${lng}`,
  });

  return (
    <section className={`space-y-2 ${className}`}>
      <h3 className="text-sm font-semibold text-ink-900">{heading}</h3>
      <div className="overflow-hidden rounded-lg border border-ink-200">
        <iframe
          title={title}
          src={`https://www.openstreetmap.org/export/embed.html?${embed}`}
          className="h-64 w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <a
        href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`}
        target="_blank"
        rel="noreferrer"
        className="text-xs text-brand-700 hover:underline"
      >
        Open in OpenStreetMap
      </a>
    </section>
  );
}

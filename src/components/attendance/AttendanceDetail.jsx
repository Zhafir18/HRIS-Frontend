import LocationMap from "../ui/LocationMap";
import { formatTime, photoSrc } from "./attendanceFormat";

const COORDINATES = /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/;

function Moment({ label, time, photo, place, latitude, longitude, emptyText }) {
  // The app saves coordinates as the place; the map already shows those.
  const placeName = place && !COORDINATES.test(place) ? place : "";
  const isEmpty = !photo && !placeName && (latitude == null || longitude == null);

  return (
    <section aria-label={label} className="min-w-0 space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-sm font-semibold text-ink-900">{label}</h4>
        <span className="text-sm tabular-nums text-ink-600">{formatTime(time)}{time && " WIB"}</span>
      </div>
      {photo && (
        <img
          src={photoSrc(photo)}
          alt={`${label} photo`}
          className="max-h-80 w-full rounded-lg border border-ink-200 object-contain"
        />
      )}
      {placeName && <p className="break-words text-sm text-ink-600">Place: {placeName}</p>}
      <LocationMap
        heading={`${label} location`}
        title={`${label} location map`}
        latitude={latitude}
        longitude={longitude}
      />
      {isEmpty ? (
        <p className="text-sm text-ink-500">{emptyText}</p>
      ) : (
        !photo && <p className="text-sm text-ink-500">No photo.</p>
      )}
    </section>
  );
}

/** Photo and place of the check-in and the check-out of one record. */
export default function AttendanceDetail({ record }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Moment
        label="Check-in"
        time={record.log_in_time}
        photo={record.face_recognition}
        place={record.location}
        latitude={record.latitude}
        longitude={record.longitude}
        emptyText="No photo or place was saved."
      />
      <Moment
        label="Check-out"
        time={record.log_out_time}
        photo={record.check_out_photo}
        place={record.check_out_location}
        latitude={record.check_out_latitude}
        longitude={record.check_out_longitude}
        emptyText={
          record.log_out_time ? "No separate photo or place was saved for the check-out." : "Not checked out."
        }
      />
    </div>
  );
}

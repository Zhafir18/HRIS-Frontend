import AttendanceSummary from "./AttendanceSummary";
import WorkHoursInfo from "./WorkHoursInfo";
import { formatTime } from "../attendance/attendanceFormat";
import { wibDate, wibDay } from "../attendance/workHours";
import Button from "../ui/Button";
import { useState, useEffect } from "react";
import UploadModal from "./UploadModal";
import useAttendanceStore from "../../store/AttendanceStore";
import Swal from "sweetalert2";
import LocationMap from "../ui/LocationMap";

const getBrowserLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error("Geolocation not supported"));
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(`${pos.coords.latitude},${pos.coords.longitude}`),
      (err) => reject(err),
      { timeout: 5000, enableHighAccuracy: true },
    );
  });

export default function AttendanceCard({ data }) {
  const { checkIn, checkOut, loading } = useAttendanceStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const openModal = (mode) => {
    setModalMode(mode);
    setIsModalOpen(true);
  };

  const handleCheckOut = async () => {
    const result = await Swal.fire({
      title: "Confirm check out",
      text: "Are you sure you want to check out now?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      cancelButtonColor: "#565651",
      confirmButtonText: "Yes, check out",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await handleConfirm(null, "check-out");
    }
  };

  const handleConfirm = async (base64Image, overrideMode = null) => {
    const currentMode = overrideMode || modalMode;
    setIsSaving(true); // finding the location comes first and can take a while
    try {
      let currentPosition = "-6.2,106.8";

      try {
        currentPosition = await getBrowserLocation();
      } catch (browserErr) {
        console.warn("Browser geolocation failed, trying IP API:", browserErr.message);
        try {
          const res = await fetch("https://get.geojs.io/v1/ip/geo.json");
          const locData = await res.json();
          if (locData.latitude && locData.longitude) {
            currentPosition = `${locData.latitude},${locData.longitude}`;
          }
        } catch (apiErr) {
          console.warn("IP-based location also failed, using default:", apiErr.message);
        }
      }

      const [lat, lng] = currentPosition.split(",").map(Number);
      const payload = {
        latitude: lat,
        longitude: lng,
        location: currentPosition,
        face_recognition: base64Image,
      };

      if (currentMode === "check-in") {
        await checkIn(payload);
        Swal.fire({
          icon: "success",
          title: "Checked in",
          text: "Your attendance has been recorded.",
          timer: 2500,
          showConfirmButton: false,
        });
      } else {
        await checkOut(payload);
        Swal.fire({
          icon: "success",
          title: "Checked out",
          text: "Have a good rest of your day.",
          timer: 2500,
          showConfirmButton: false,
        });
      }

      setIsModalOpen(false);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Something went wrong",
        text:
          err.response?.data?.message ||
          err.message ||
          "Failed to record attendance.",
      });
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const latest = data?.attendance;
  const todayAttendance =
    latest?.log_in_time && wibDay(latest.log_in_time) === wibDate() ? latest : null;
  const isCheckedIn = !!todayAttendance;
  const isCheckedOut = !!todayAttendance?.log_out_time;

  const stateLabel = isCheckedOut
    ? "Day complete"
    : isCheckedIn
      ? "Working"
      : "Not checked in";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-ink-900">
            {formatTime(now)} WIB
          </p>
          <p className="mt-0.5 text-sm text-ink-500">
            {now.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Asia/Jakarta",
            })}
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            isCheckedOut
              ? "bg-ink-100 text-ink-600"
              : isCheckedIn
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isCheckedOut
                ? "bg-ink-400"
                : isCheckedIn
                  ? "bg-emerald-500"
                  : "bg-amber-500"
            }`}
          />
          {stateLabel}
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          onClick={() => openModal("check-in")}
          disabled={loading || isSaving || isCheckedIn}
          className="flex-1 py-2.5"
        >
          Check in
        </Button>

        <Button
          variant="success"
          onClick={handleCheckOut}
          disabled={loading || isSaving || !isCheckedIn || isCheckedOut}
          className="flex-1 py-2.5"
        >
          Check out
        </Button>
      </div>

      <WorkHoursInfo />

      <AttendanceSummary data={todayAttendance} />

      <LocationMap
        heading="Login location"
        title="Check-in location map"
        latitude={todayAttendance?.latitude}
        longitude={todayAttendance?.longitude}
      />

      <UploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirm}
        mode={modalMode}
        loading={loading || isSaving}
      />
    </div>
  );
}

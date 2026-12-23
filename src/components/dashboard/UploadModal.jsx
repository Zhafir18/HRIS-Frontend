import { useState, useRef } from "react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import CameraCapture from "./CameraCapture";

export default function UploadModal({ isOpen, onClose, onConfirm, mode, loading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [useCamera, setUseCamera] = useState(true);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.src = reader.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        const MAX_WIDTH = 600;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        setPreview(canvas.toDataURL("image/jpeg", 0.7));
      };
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (!preview) return;
    onConfirm(preview);
  };

  const handleClose = () => {
    setSelectedFile(null);
    setPreview(null);
    setUseCamera(true);
    onClose();
  };

  const handleCapture = (base64Image) => {
    setPreview(base64Image);
    setUseCamera(false);
  };

  const actionLabel = mode === "check-in" ? "Check in" : "Check out";

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      isBusy={loading}
      title={`${actionLabel} with photo`}
      description="We use a photo and your location to verify attendance."
    >
      <div className="space-y-4">
        {useCamera && !preview ? (
          <>
            <CameraCapture
              onCapture={handleCapture}
              onCancel={() => setUseCamera(false)}
              loading={loading}
            />
            <button
              type="button"
              onClick={() => setUseCamera(false)}
              className="w-full rounded-lg border border-dashed border-ink-300 py-3 text-sm font-medium text-ink-600 transition-colors hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-700"
            >
              Upload a photo instead
            </button>
          </>
        ) : (
          <>
            <div
              onClick={() => !loading && !preview && fileInputRef.current.click()}
              className={`relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed ${
                preview
                  ? "border-ink-200"
                  : "border-ink-300 hover:border-brand-400 hover:bg-brand-50/40"
              } ${loading ? "pointer-events-none opacity-60" : ""}`}
            >
              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Captured preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreview(null);
                      setSelectedFile(null);
                    }}
                    className="absolute right-2 top-2 rounded-md bg-scrim/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-scrim"
                  >
                    Retake
                  </button>
                </>
              ) : (
                <div className="px-6 text-center">
                  <svg
                    className="mx-auto h-6 w-6 text-ink-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.75}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16V7a2 2 0 012-2h2l2-2h6l2 2h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="mt-2 text-sm font-medium text-ink-700">
                    Choose a photo
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">
                    Click to browse your files
                  </p>
                </div>
              )}
            </div>

            {!preview && (
              <button
                type="button"
                onClick={() => setUseCamera(true)}
                className="w-full rounded-lg border border-ink-200 py-2.5 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-50"
              >
                Open camera
              </button>
            )}

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
              disabled={loading}
            />
          </>
        )}

        {selectedFile && (
          <p className="truncate text-xs text-ink-400">{selectedFile.name}</p>
        )}

        <p className="rounded-lg bg-ink-50 px-3 py-2 text-xs leading-relaxed text-ink-500">
          Your GPS location is recorded together with the photo to confirm you
          are at a work location.
        </p>

        <div className="flex gap-2 pt-1">
          <Button
            variant="secondary"
            className="flex-1 py-2.5"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            className="flex-1 py-2.5"
            onClick={handleConfirm}
            disabled={loading || !preview}
            loading={loading}
            variant={mode === "check-out" ? "success" : "primary"}
          >
            {actionLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

import { useState, useRef, useEffect } from "react";
import Button from "../ui/Button";

export default function CameraCapture({ onCapture, onCancel, loading }) {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async () => {
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Camera access denied. Please allow camera permission.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    const context = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.save();

    context.translate(canvas.width, 0);
    context.scale(-1, 1);

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    context.restore();

    onCapture(canvas.toDataURL("image/jpeg", 0.7));
    stopCamera();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="light relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-ink-900">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="text-sm text-ink-200">{error}</p>
            <button
              type="button"
              onClick={startCamera}
              className="text-xs font-medium text-brand-300 underline underline-offset-2 hover:text-brand-200"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover [transform:scaleX(-1)]"
            />
            {!stream && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink-900/60">
                <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              </div>
            )}
          </>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            stopCamera();
            onCancel();
          }}
          className="flex-1"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          onClick={handleCapture}
          className="flex-1"
          disabled={!stream || loading}
        >
          Take photo
        </Button>
      </div>
    </div>
  );
}

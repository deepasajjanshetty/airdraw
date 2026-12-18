
import { useState, useRef, useCallback, useEffect } from "react";

const useWebcam = () => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [error, setError] = useState("");

  // Start webcam
  const startCamera = useCallback(async () => {
    try {
      setError("");

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: false,
        });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsCameraOn(true);
    } catch (err) {
      console.error("Camera error:", err);

      // Stop any partially created stream
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      if (err.name === "NotAllowedError") {
        setError("Please allow camera permission.");
      } else if (err.name === "NotFoundError") {
        setError("No camera found.");
      } else {
        setError("Unable to access camera.");
      }

      setIsCameraOn(false);
    }
  }, []);

  // Stop webcam
  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsCameraOn(false);
  }, []);

  // Cleanup when component unmounts
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  return {
    videoRef,
    isCameraOn,
    error,
    startCamera,
    stopCamera,
  };
};

export default useWebcam;

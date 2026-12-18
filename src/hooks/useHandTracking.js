
import { useEffect, useRef, useState } from "react";

import {
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

const useHandTracking = (videoRef, isCameraOn) => {
  const landmarkerRef = useRef(null);

  const [landmarks, setLandmarks] = useState([]);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [error, setError] = useState("");

  // Load MediaPipe hand tracking model
  useEffect(() => {
    if (!isCameraOn) return;

    let cancelled = false;

    const loadModel = async () => {
      try {
        setIsModelLoading(true);
        setError("");

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const handLandmarker =
          await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numHands: 1,
          });

        if (cancelled) {
          handLandmarker.close();
          return;
        }

        landmarkerRef.current = handLandmarker;

        setIsModelLoading(false);

        console.log("Hand tracking model loaded!");
      } catch (err) {
        console.error("MediaPipe error:", err);

        if (!cancelled) {
          setError("Unable to load hand tracking model.");
          setIsModelLoading(false);
        }
      }
    };

    loadModel();

    return () => {
      cancelled = true;

      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, [isCameraOn]);

  // Detect hands continuously
  useEffect(() => {
    if (
      !isCameraOn ||
      isModelLoading ||
      !landmarkerRef.current
    ) {
      return;
    }

    let animationId;
    let lastVideoTime = -1;

    const detectHands = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (
        video &&
        video.readyState >= 2 &&
        landmarker &&
        video.currentTime !== lastVideoTime
      ) {
        lastVideoTime = video.currentTime;

        const results = landmarker.detectForVideo(
          video,
          performance.now()
        );

        setLandmarks(results.landmarks || []);
      }

      animationId = requestAnimationFrame(detectHands);
    };

    detectHands();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isCameraOn, isModelLoading, videoRef]);

  return {
    landmarks,
    isModelLoading,
    error,
  };
};

export default useHandTracking;

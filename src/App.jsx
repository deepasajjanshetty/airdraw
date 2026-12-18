
import { useState, useRef, useEffect } from "react";
import {
  Hand,
  Pencil,
  Eraser,
  Undo2,
  Redo2,
  Download,
  Camera,
  Trash2,
  Sparkles,
} from "lucide-react";

import useHandTracking from "./hooks/useHandTracking";
import useWebcam from "./hooks/useWebcam";
import useDrawing from "./hooks/useDrawing";

import { recognizeGesture } from "./utils/recognizeGesture";
import { drawLandmarks } from "./utils/drawLandmarks";

import "./App.css";

function App() {
  const canvasRef = useRef(null);

  const [activeTool, setActiveTool] = useState("draw");
  const [activeColor, setActiveColor] = useState("#8B5CF6");
  const [brushSize, setBrushSize] = useState(5);

  const colors = [
    "#8B5CF6",
    "#38BDF8",
    "#34D399",
    "#FBBF24",
    "#FB7185",
    "#F472B6",
    "#252238",
  ];

  // Webcam
  const {
    videoRef,
    isCameraOn,
    error,
    startCamera,
    stopCamera,
  } = useWebcam();

  // Hand tracking
  const {
    landmarks,
    isModelLoading,
    error: trackingError,
  } = useHandTracking(videoRef, isCameraOn);

  const currentGesture = recognizeGesture(landmarks);

  // Drawing
  const {
    canvasRef: drawingCanvasRef,
    draw,
    stopDrawing,
    clearCanvas,
    undo,
    redo,
    downloadCanvas,
  } = useDrawing();

  // Automatically switch tools based on gestures
  useEffect(() => {
    if (currentGesture === "Draw") {
      setActiveTool("draw");
    } else if (currentGesture === "Erase") {
      setActiveTool("erase");
    }
  }, [currentGesture]);

  // Draw using index finger
  useEffect(() => {
    if (!isCameraOn) {
      stopDrawing();
      return;
    }

    if (
      currentGesture !== "Draw" &&
      currentGesture !== "Erase"
    ) {
      stopDrawing();
      return;
    }

    if (!landmarks || landmarks.length === 0) {
      stopDrawing();
      return;
    }

    const hand = landmarks[0];
    const indexTip = hand[8];
    const canvas = drawingCanvasRef.current;

    if (!canvas) return;

    const x = (1 - indexTip.x) * canvas.clientWidth;
    const y = indexTip.y * canvas.clientHeight;

    const isErasing = currentGesture === "Erase";
    const eraserSize = Math.max(30, brushSize * 5);

    draw(
      x,
      y,
      activeColor,
      isErasing ? eraserSize : brushSize,
      isErasing ? "erase" : "draw"
    );
  }, [
    isCameraOn,
    landmarks,
    currentGesture,
    activeColor,
    brushSize,
    draw,
    stopDrawing,
  ]);

  // Draw hand landmarks on camera
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (!canvas || !video) return;

    if (video.videoWidth && video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    drawLandmarks(canvas, landmarks);
  }, [landmarks, videoRef]);

  // Drawing canvas dimensions
  useEffect(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, []);

  // Stop drawing when camera is off
  useEffect(() => {
    if (!isCameraOn) stopDrawing();
  }, [isCameraOn, stopDrawing]);

  const handleUndo = () => {
    stopDrawing();
    undo();
  };

  const handleRedo = () => {
    stopDrawing();
    redo();
  };

  const handleToolChange = (tool) => {
    setActiveTool(tool);
    stopDrawing();
  };

  const handleClear = () => {
    stopDrawing();
    clearCanvas();
  };

  return (
    <div className="app-container">

      {/* Top Navigation */}
      <header className="top-header">

        <div className="brand">
          <div className="brand-icon">
            <Hand size={22} />
          </div>

          <div>
            <h2>AirDraw</h2>
            <span>Creative Studio</span>
          </div>
        </div>

        <div className="header-center">
          <h1>Your creative space.</h1>
          <p>Turn your hand movements into digital art.</p>
        </div>

        <div className="header-actions">
          <span className={`status-indicator ${isCameraOn ? "online" : ""}`}>
            <span className="status-dot" />
            {isCameraOn ? "Camera connected" : "Camera offline"}
          </span>
        </div>

      </header>

      {/* Main Workspace */}
      <main className="main-content">

        <section className="workspace">

          {/* Drawing Panel */}
          <section className="workspace-panel drawing-panel">

            <div className="panel-header">
              <div>
                <span className="panel-eyebrow">YOUR WORKSPACE</span>
                <h2>Drawing canvas</h2>
                <p>Create something beautiful with your hands.</p>
              </div>

              <button
                className="clear-button"
                onClick={handleClear}
                title="Clear canvas"
              >
                <Trash2 size={16} />
                <span>Clear</span>
              </button>
            </div>

            {/* Drawing Toolbar */}
            <div className="toolbar">

              <div className="tool-group">

                <button
                  className={`tool-button ${activeTool === "draw" ? "selected" : ""}`}
                  onClick={() => handleToolChange("draw")}
                  title="Draw"
                >
                  <Pencil size={18} />
                </button>

                <button
                  className={`tool-button ${activeTool === "erase" ? "selected" : ""}`}
                  onClick={() => handleToolChange("erase")}
                  title="Eraser"
                >
                  <Eraser size={18} />
                </button>

                <span className="toolbar-divider" />

                <button
                  className="tool-button"
                  onClick={handleUndo}
                  title="Undo"
                >
                  <Undo2 size={18} />
                </button>

                <button
                  className="tool-button"
                  onClick={handleRedo}
                  title="Redo"
                >
                  <Redo2 size={18} />
                </button>

                <button
                  className="tool-button"
                  onClick={downloadCanvas}
                  title="Download artwork"
                >
                  <Download size={18} />
                </button>

              </div>

              <div className="color-palette">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={`color-button ${activeColor === color ? "selected" : ""}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setActiveColor(color)}
                    title={color}
                  />
                ))}
              </div>

            </div>

            {/* Brush Size */}
            <div className="brush-control">
              <label>
                <span>Brush size</span>
                <strong>{brushSize}px</strong>
              </label>

              <input
                type="range"
                min="2"
                max="30"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
              />
            </div>

            {/* Canvas */}
            <div className="canvas-area">
              <canvas
                ref={drawingCanvasRef}
                className="drawing-canvas"
              />
            </div>

            <div className="canvas-hint">
              
              <span>Show your index finger to draw · Make a fist to erase</span>
            </div>

          </section>

          {/* Camera Panel */}
          <section className="workspace-panel camera-panel">

            <div className="panel-header">
              <div>
                <span className="panel-eyebrow">LIVE PREVIEW</span>
                <h2>Camera</h2>
                <p>Move your hand to interact with the canvas.</p>
              </div>

              <span className={`camera-status ${isCameraOn ? "live" : ""}`}>
                <span className="status-dot" />
                {isCameraOn ? "LIVE" : "OFF"}
              </span>
            </div>

            {/* Tracking Information */}
            <div className="tracking-info">

              <div className="tracking-item">
                <span>Hand detection</span>
                <strong className={landmarks.length > 0 ? "detected" : ""}>
                  {landmarks.length > 0 ? "Detected" : "Not detected"}
                </strong>
              </div>

              <div className="tracking-item">
                <span>Gesture</span>
                <strong>{currentGesture}</strong>
              </div>

              <div className="tracking-item">
                <span>Model status</span>
                <strong>
                  {!isCameraOn
                    ? "Camera off"
                    : isModelLoading
                    ? "Loading..."
                    : trackingError
                    ? "Error"
                    : "Ready"}
                </strong>
              </div>

            </div>

            {/* Camera Preview */}
            <div className="camera-placeholder">

              <video
                ref={videoRef}
                className={`camera-video ${isCameraOn ? "visible" : ""}`}
                autoPlay
                muted
                playsInline
              />

              <canvas
                ref={canvasRef}
                className="hand-canvas"
              />

              {!isCameraOn && (
                <div className="camera-overlay">
                  <div className="camera-icon">
                    <Camera size={30} />
                  </div>

                  <h3>Ready to create?</h3>
                  <p>Connect your camera to start drawing.</p>

                  <button
                    className="connect-button"
                    onClick={startCamera}
                  >
                    <Camera size={17} />
                    Connect camera
                  </button>
                </div>
              )}

            </div>

            {isCameraOn && (
              <button
                className="connect-button disconnect-button"
                onClick={stopCamera}
              >
                Stop camera
              </button>
            )}

            {error && (
              <p className="error-message">{error}</p>
            )}

            {trackingError && (
              <p className="error-message">{trackingError}</p>
            )}

          </section>

        </section>

        <footer className="app-footer">
          <span>AirDraw · Gesture-based drawing studio</span>
          <span>Made with React & MediaPipe</span>
        </footer>

      </main>
    </div>
  );
}

export default App;

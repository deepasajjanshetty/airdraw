
import { useRef, useCallback } from "react";

const useDrawing = () => {
  const canvasRef = useRef(null);
  const previousPointRef = useRef(null);
  const previousToolRef = useRef(null);

  const historyRef = useRef([]);
  const redoRef = useRef([]);

  // Save the current canvas before starting a new stroke
  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const snapshot = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

    historyRef.current.push(snapshot);

    if (historyRef.current.length > 30) {
      historyRef.current.shift();
    }

    // A new action clears the redo history
    redoRef.current = [];
  }, []);

  // Restore a saved canvas image
  const restoreCanvas = useCallback((imageData) => {
    const canvas = canvasRef.current;
    if (!canvas || !imageData) return;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.putImageData(imageData, 0, 0);
  }, []);

  // Draw or erase
  const draw = useCallback(
    (x, y, color, size, tool = "draw") => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");

      // Always normalize the tool name
      const selectedTool = String(tool).toLowerCase();

      const isErasing = selectedTool === "erase";

      // Start a new history entry when a stroke begins
      // or when switching between drawing and erasing
      if (
        !previousPointRef.current ||
        previousToolRef.current !== selectedTool
      ) {
        previousPointRef.current = null;
        saveHistory();
        previousToolRef.current = selectedTool;
      }

      ctx.save();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = size;

      if (isErasing) {
        // Remove pixels instead of drawing black
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
        ctx.fillStyle = "rgba(0,0,0,1)";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
      }

      if (previousPointRef.current) {
        ctx.beginPath();

        ctx.moveTo(
          previousPointRef.current.x,
          previousPointRef.current.y
        );

        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        // Draw a circle for the first point
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      previousPointRef.current = { x, y };
    },
    [saveHistory]
  );

  // Stop the current stroke
  const stopDrawing = useCallback(() => {
    previousPointRef.current = null;
    previousToolRef.current = null;
  }, []);

  // Clear the complete canvas
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    saveHistory();

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stopDrawing();
  }, [saveHistory, stopDrawing]);

  // Undo the last drawing or erasing action
  const undo = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas || historyRef.current.length === 0) return;

    stopDrawing();

    const ctx = canvas.getContext("2d");

    const currentSnapshot = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

    redoRef.current.push(currentSnapshot);

    const previousSnapshot = historyRef.current.pop();

    restoreCanvas(previousSnapshot);
  }, [restoreCanvas, stopDrawing]);

  // Redo the last undone action
  const redo = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas || redoRef.current.length === 0) return;

    stopDrawing();

    const ctx = canvas.getContext("2d");

    const currentSnapshot = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

    historyRef.current.push(currentSnapshot);

    const nextSnapshot = redoRef.current.pop();

    restoreCanvas(nextSnapshot);
  }, [restoreCanvas, stopDrawing]);

  // Download the drawing
  const downloadCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");

    link.download = "my-airdraw.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
  }, []);

  return {
    canvasRef,
    draw,
    stopDrawing,
    clearCanvas,
    undo,
    redo,
    downloadCanvas,
  };
};

export default useDrawing;

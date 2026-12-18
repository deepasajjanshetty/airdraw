
export const drawLandmarks = (canvas, landmarks) => {
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  // Clear previous hand landmarks
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // No hand detected
  if (!landmarks || landmarks.length === 0) return;

  // Draw landmarks for each detected hand
  landmarks.forEach((hand) => {
    hand.forEach((point) => {
      const x = point.x * canvas.width;
      const y = point.y * canvas.height;

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        5,
        0,
        2 * Math.PI
      );

      ctx.fillStyle = "#38bdf8";
      ctx.fill();
    });
  });
};


export const recognizeGesture = (landmarks) => {
  // Check whether a hand is detected
  if (!landmarks || landmarks.length === 0) {
    return "No Hand";
  }

  const hand = landmarks[0];

  // Finger landmark positions
  const indexTip = hand[8];
  const indexPip = hand[6];

  const middleTip = hand[12];
  const middlePip = hand[10];

  const ringTip = hand[16];
  const ringPip = hand[14];

  const pinkyTip = hand[20];
  const pinkyPip = hand[18];

  // Check which fingers are raised
  const indexUp = indexTip.y < indexPip.y;
  const middleUp = middleTip.y < middlePip.y;
  const ringUp = ringTip.y < ringPip.y;
  const pinkyUp = pinkyTip.y < pinkyPip.y;

  // Count raised fingers
  const raisedFingers = [
    indexUp,
    middleUp,
    ringUp,
    pinkyUp,
  ].filter(Boolean).length;

  // Recognize gestures
  if (raisedFingers === 0) {
    return "Erase";
  }

  if (raisedFingers === 4) {
    return "Pause";
  }

  if (indexUp && raisedFingers === 1) {
    return "Draw";
  }

  return "Unknown";
};

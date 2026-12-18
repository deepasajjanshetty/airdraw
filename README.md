#  AirDraw Studio

**Draw in the air using hand gestures — no mouse, keyboard, or touchscreen required!**

AirDraw Studio is an interactive, browser-based air drawing application built with React.js. It uses webcam-based hand tracking to detect hand movements and gestures, allowing users to draw on a digital canvas using their fingers.

##  Features

- **Air Drawing:** Draw on the canvas by moving your index finger in the air.
- **Hand Tracking:** Detects hand landmarks using MediaPipe.
- **Gesture Recognition:** Recognizes hand gestures to control drawing actions.
- **Erase Mode:** Use a fist gesture to erase parts of your drawing.
- **Undo & Redo:** Easily undo or restore previous drawing actions.
- **Clear Canvas:** Clear the entire drawing with one action.
- **Color Selection:** Choose different colors for your artwork.
- **Adjustable Brush Size:** Customize the drawing brush size.
- **Live Camera Preview:** View your hand movements in real time.
- **Download Artwork:** Save your drawings to your device.

##  Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript (ES6+) | Application logic |
| Vite | Development server and build tool |
| MediaPipe | Hand tracking and landmark detection |
| HTML5 Canvas | Drawing and rendering |
| CSS3 | Styling and responsive UI |
| Lucide React | Icons |

##  How It Works

1. Open AirDraw Studio in your browser.
2. Allow camera access when prompted.
3. Position your hand in front of the webcam.
4. Use your index finger to draw in the air.
5. Make a fist to activate erase mode.
6. Use the available toolbar options to change colors, undo, redo, clear, and download your artwork.

##  Installation & Setup

Follow these steps to run the project locally.

**1. Clone the repository**

```bash
git clone https://github.com/deepasajjanshetty/airdraw.git
```

**2. Navigate to the project directory**

```bash
cd airdraw
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open in your browser**

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

##  Requirements

- Modern web browser (Chrome recommended).
- Webcam or built-in camera.
- Camera permission enabled.
- Node.js and npm installed for local development.

##  Project Structure

```text
airdraw/
├── public/
├── src/
│   ├── hooks/
│   │   ├── useWebcam.js
│   │   ├── useHandTracking.js
│   │   └── useDrawing.js
│   ├── utils/
│   │   ├── recognizeGesture.js
│   │   └── drawLandmarks.js
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── index.html
├── package.json
└── README.md
```

##  Project Objective

The goal of AirDraw Studio is to explore the possibilities of computer vision and interactive frontend development by creating a touch-free drawing experience.

This project demonstrates practical implementation of React hooks, webcam integration, real-time hand tracking, gesture recognition, canvas rendering, and interactive UI development.

##  Future Improvements

- Support for multiple hand gestures.
- More drawing tools and shapes.
- Custom background options.
- Drawing history and gallery.
- Improved gesture detection and accuracy.
- Mobile and tablet support.

##  Author

**Deepa Sajjanshetty**

- GitHub: https://github.com/deepasajjanshetty
- LinkedIn: https://www.linkedin.com/in/deepasajjanshetty/

---

If you like this project, consider giving it a star on GitHub!

**Built with using React.js**

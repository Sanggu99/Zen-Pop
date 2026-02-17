import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandLandmark } from '../types';

interface WebcamInputProps {
  onHandMove: (landmarks: HandLandmark[] | null) => void;
  isStarted: boolean;
}

const WebcamInput: React.FC<WebcamInputProps> = ({ onHandMove, isStarted }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [landmarker, setLandmarker] = useState<HandLandmarker | null>(null);
  const requestRef = useRef<number | null>(null);

  // Initialize MediaPipe HandLandmarker
  useEffect(() => {
    const initLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        const result = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setLandmarker(result);
      } catch (error) {
        console.error("Error initializing HandLandmarker:", error);
      }
    };
    initLandmarker();
  }, []);

  // Initialize Camera
  useEffect(() => {
    if (!isStarted || !videoRef.current) return;

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', predictWebcam);
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    };

    startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStarted, landmarker]);

  const predictWebcam = () => {
    if (!landmarker || !videoRef.current) return;

    // Detect hands
    const startTimeMs = performance.now();
    if (videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
      const result = landmarker.detectForVideo(videoRef.current, startTimeMs);
      
      if (result.landmarks && result.landmarks.length > 0) {
        // Map all landmarks and mirror X coordinate
        const landmarks = result.landmarks[0].map(l => ({
          x: 1 - l.x,
          y: l.y,
          z: l.z
        }));
        onHandMove(landmarks);
      } else {
        onHandMove(null);
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      className="hidden" // Hidden video element
      style={{ transform: "scaleX(-1)" }} // Mirror horizontally if visible
    />
  );
};

export default WebcamInput;

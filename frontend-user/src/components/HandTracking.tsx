'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import {
  HandLandmarker,
  FilesetResolver,
  HandLandmarkerResult,
} from '@mediapipe/tasks-vision';

// 手指颜色配置
const FINGER_COLORS = {
  thumb: '#FF6B6B',
  index: '#4ECDC4',
  middle: '#45B7D1',
  ring: '#96CEB4',
  pinky: '#DDA0DD',
  palm: '#FFD93D',
};

// 手指关节点索引
const FINGER_INDICES = {
  thumb: [0, 1, 2, 3, 4],
  index: [0, 5, 6, 7, 8],
  middle: [0, 9, 10, 11, 12],
  ring: [0, 13, 14, 15, 16],
  pinky: [0, 17, 18, 19, 20],
};

interface HandTrackingProps {
  onHandData: (data: {
    position: { x: number; y: number } | null;
    pinchDistance: number | null;
    isHandDetected: boolean;
  }) => void;
}

export default function HandTracking({ onHandData }: HandTrackingProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const animationRef = useRef<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const calculateDistance = (p1: { x: number; y: number }, p2: { x: number; y: number }) => {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
  };

  const drawHand = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      landmarks: { x: number; y: number; z: number }[],
      width: number,
      height: number
    ) => {
      Object.entries(FINGER_INDICES).forEach(([finger, indices]) => {
        const color = FINGER_COLORS[finger as keyof typeof FINGER_COLORS];
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();

        for (let i = 0; i < indices.length - 1; i++) {
          const start = landmarks[indices[i]];
          const end = landmarks[indices[i + 1]];
          if (i === 0) {
            ctx.moveTo(start.x * width, start.y * height);
          }
          ctx.lineTo(end.x * width, end.y * height);
        }
        ctx.stroke();

        indices.forEach((index) => {
          const point = landmarks[index];
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(point.x * width, point.y * height, 6, 0, 2 * Math.PI);
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      });

      const palmIndices = [5, 9, 13, 17, 5];
      ctx.strokeStyle = FINGER_COLORS.palm;
      ctx.lineWidth = 2;
      ctx.beginPath();
      palmIndices.forEach((index, i) => {
        const point = landmarks[index];
        if (i === 0) {
          ctx.moveTo(point.x * width, point.y * height);
        } else {
          ctx.lineTo(point.x * width, point.y * height);
        }
      });
      ctx.stroke();
    },
    []
  );

  const processResults = useCallback(
    (results: HandLandmarkerResult, canvas: HTMLCanvasElement, video: HTMLVideoElement) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        drawHand(ctx, landmarks, canvas.width, canvas.height);

        const palmCenter = {
          x: (landmarks[0].x + landmarks[5].x + landmarks[17].x) / 3,
          y: (landmarks[0].y + landmarks[5].y + landmarks[17].y) / 3,
        };

        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const pinchDistance = calculateDistance(thumbTip, indexTip);

        onHandData({
          position: { x: palmCenter.x, y: palmCenter.y },
          pinchDistance,
          isHandDetected: true,
        });
      } else {
        onHandData({
          position: null,
          pinchDistance: null,
          isHandDetected: false,
        });
      }

      ctx.restore();
    },
    [drawHand, onHandData]
  );

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });

        if (!isMounted) return;
        handLandmarkerRef.current = handLandmarker;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
        });

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        video.srcObject = stream;
        await video.play();

        setIsLoading(false);

        let lastTime = -1;
        const detect = () => {
          if (!isMounted || !handLandmarkerRef.current || !video || !canvas) return;

          const now = performance.now();
          if (video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            const results = handLandmarkerRef.current.detectForVideo(video, now);
            processResults(results, canvas, video);
          }

          animationRef.current = requestAnimationFrame(detect);
        };

        detect();
      } catch (err) {
        console.error('Init error:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to initialize');
          setIsLoading(false);
        }
      }
    };

    init();

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationRef.current);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
      handLandmarkerRef.current?.close();
    };
  }, [processResults]);

  return (
    <div className="relative w-full max-w-[640px] aspect-[4/3] overflow-hidden rounded-lg">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg z-10">
          <div className="text-white">Loading hand tracking...</div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-500/50 rounded-lg z-10">
          <div className="text-white">Error: {error}</div>
        </div>
      )}
      <video ref={videoRef} className="hidden" playsInline />
      <canvas
        ref={canvasRef}
        className="w-full h-full rounded-lg shadow-lg object-contain"
      />
      <div className="absolute bottom-2 left-2 right-2 bg-black/60 text-white px-2 py-1.5 rounded text-[10px] sm:text-xs">
        <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5">
          {Object.entries(FINGER_COLORS).map(([name, color]) => (
            <div key={name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span>{name === 'thumb' ? '拇指' : name === 'index' ? '食指' : name === 'middle' ? '中指' : name === 'ring' ? '无名' : name === 'pinky' ? '小指' : '手掌'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

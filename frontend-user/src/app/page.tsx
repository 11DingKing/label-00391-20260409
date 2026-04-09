'use client';

import { useState, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';

const HandTracking = dynamic(() => import('@/components/HandTracking'), { ssr: false });
const Globe = dynamic(() => import('@/components/Globe'), { ssr: false });

export default function Home() {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isHandDetected, setIsHandDetected] = useState(false);
  
  const lastPosition = useRef<{ x: number; y: number } | null>(null);
  const lastPinchDistance = useRef<number | null>(null);

  const handleHandData = useCallback((data: {
    position: { x: number; y: number } | null;
    pinchDistance: number | null;
    isHandDetected: boolean;
  }) => {
    setIsHandDetected(data.isHandDetected);

    if (data.position && data.isHandDetected) {
      if (lastPosition.current) {
        const deltaX = (data.position.x - lastPosition.current.x) * 5;
        const deltaY = (data.position.y - lastPosition.current.y) * 5;
        setRotation(prev => ({
          x: prev.x + deltaY,
          y: prev.y - deltaX,
        }));
      }
      lastPosition.current = data.position;

      if (data.pinchDistance !== null) {
        if (lastPinchDistance.current !== null) {
          const pinchDelta = data.pinchDistance - lastPinchDistance.current;
          const scaleFactor = 1 + pinchDelta * 3;
          setScale(prev => Math.max(0.5, Math.min(3, prev * scaleFactor)));
        }
        lastPinchDistance.current = data.pinchDistance;
      }
    } else {
      lastPosition.current = null;
      lastPinchDistance.current = null;
    }
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-cyan-500/20">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-500/25">
                <span className="text-xl sm:text-2xl">🌍</span>
              </div>
              <div>
                <h1 className="text-base sm:text-xl font-bold text-white">手势控制3D地球仪</h1>
                <p className="text-cyan-400/60 text-[10px] sm:text-xs">MediaPipe · Three.js</p>
              </div>
            </div>
            <div className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-xs font-medium ${
              isHandDetected 
                ? 'bg-emerald-500/20 text-emerald-400' 
                : 'bg-slate-700/50 text-slate-400'
            }`}>
              {isHandDetected ? '✋ 已连接' : '○ 等待'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 sm:gap-6">
          {/* 手部追踪区域 */}
          <div className="xl:col-span-2 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 overflow-hidden flex flex-col">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-700/50 flex items-center gap-2 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <span className="text-base sm:text-lg">📷</span>
              </div>
              <span className="text-white font-medium text-sm sm:text-base">手部追踪</span>
            </div>
            <div className="flex-1 p-3 sm:p-4 flex items-center justify-center min-h-[280px] sm:min-h-[400px]">
              <div className="w-full max-w-[560px]">
                <HandTracking onHandData={handleHandData} />
              </div>
            </div>
          </div>

          {/* 地球仪区域 */}
          <div className="xl:col-span-3 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 overflow-hidden">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-700/50 flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
                  <span className="text-base sm:text-lg">🌐</span>
                </div>
                <span className="text-white font-medium text-sm sm:text-base">3D地球仪</span>
              </div>
              <div className="flex gap-1.5 sm:gap-4 text-[10px] sm:text-xs text-slate-400">
                <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-slate-700/50 rounded">X:{rotation.x.toFixed(0)}°</span>
                <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-slate-700/50 rounded">Y:{rotation.y.toFixed(0)}°</span>
                <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-slate-700/50 rounded">{scale.toFixed(1)}x</span>
              </div>
            </div>
            <div className="aspect-square sm:aspect-[4/3] bg-black/20">
              <Globe rotation={rotation} scale={scale} />
            </div>
          </div>
        </div>

        {/* 使用说明 */}
        <div className="mt-4 sm:mt-6 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 p-4 sm:p-5">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-700/50 flex items-center justify-center">
              <span className="text-base sm:text-lg">💡</span>
            </div>
            <span className="text-white font-medium text-sm sm:text-base">操作指南</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
            <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700/30 rounded-lg sm:rounded-xl">
              <span className="text-xl sm:text-2xl">✋</span>
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">手势识别</p>
                <p className="text-slate-400 text-[10px] sm:text-xs mt-0.5 sm:mt-1 hidden sm:block">将手放在摄像头前自动识别</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700/30 rounded-lg sm:rounded-xl">
              <span className="text-xl sm:text-2xl">👋</span>
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">旋转控制</p>
                <p className="text-slate-400 text-[10px] sm:text-xs mt-0.5 sm:mt-1 hidden sm:block">移动手掌控制地球旋转</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700/30 rounded-lg sm:rounded-xl">
              <span className="text-xl sm:text-2xl">🤏</span>
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">缩放控制</p>
                <p className="text-slate-400 text-[10px] sm:text-xs mt-0.5 sm:mt-1 hidden sm:block">捏合手指放大缩小</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700/30 rounded-lg sm:rounded-xl">
              <span className="text-xl sm:text-2xl">🎨</span>
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">颜色标注</p>
                <p className="text-slate-400 text-[10px] sm:text-xs mt-0.5 sm:mt-1 hidden sm:block">不同手指用不同颜色区分</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

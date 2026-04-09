'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';

interface EarthProps {
  rotation: { x: number; y: number };
  scale: number;
}

function Earth({ rotation, scale }: EarthProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetRotation = useRef({ x: 0, y: 0 });
  const targetScale = useRef(1);

  // 创建地球纹理
  const earthTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // 海洋背景
    ctx.fillStyle = '#1a5f7a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制简化的大陆
    ctx.fillStyle = '#2d8f4e';
    
    // 北美洲
    ctx.beginPath();
    ctx.ellipse(200, 150, 80, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 南美洲
    ctx.beginPath();
    ctx.ellipse(280, 320, 40, 80, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // 欧洲
    ctx.beginPath();
    ctx.ellipse(520, 140, 50, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 非洲
    ctx.beginPath();
    ctx.ellipse(540, 280, 60, 80, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 亚洲
    ctx.beginPath();
    ctx.ellipse(700, 160, 120, 70, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 澳大利亚
    ctx.beginPath();
    ctx.ellipse(820, 350, 50, 35, 0, 0, Math.PI * 2);
    ctx.fill();

    // 添加一些细节
    ctx.fillStyle = '#3da35d';
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      ctx.beginPath();
      ctx.arc(x, y, Math.random() * 10 + 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }, []);

  // 更新目标值
  targetRotation.current = { x: rotation.x, y: rotation.y };
  targetScale.current = scale;

  useFrame(() => {
    if (meshRef.current) {
      // 平滑插值旋转
      meshRef.current.rotation.x += (targetRotation.current.x - meshRef.current.rotation.x) * 0.1;
      meshRef.current.rotation.y += (targetRotation.current.y - meshRef.current.rotation.y) * 0.1;
      
      // 平滑插值缩放
      const currentScale = meshRef.current.scale.x;
      const newScale = currentScale + (targetScale.current - currentScale) * 0.1;
      meshRef.current.scale.set(newScale, newScale, newScale);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial 
        map={earthTexture}
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
}

function Atmosphere() {
  return (
    <mesh scale={[2.1, 2.1, 2.1]}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial
        color="#4da6ff"
        transparent
        opacity={0.15}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

interface Marker {
  lat: number;
  lng: number;
  label: string;
  color?: string;
}

interface GlobeProps {
  rotation: { x: number; y: number };
  scale: number;
  markers?: Marker[];
  selectedMarker?: Marker | null;
}

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  
  return new THREE.Vector3(x, y, z);
}

interface MarkersProps {
  markers: Marker[];
  earthRotation: { x: number; y: number };
  selectedMarker?: Marker | null;
}

function Markers({ markers, earthRotation, selectedMarker }: MarkersProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.x += (earthRotation.x - groupRef.current.rotation.x) * 0.1;
      groupRef.current.rotation.y += (earthRotation.y - groupRef.current.rotation.y) * 0.1;
    }
  });
  
  const isSelected = (marker: Marker) => {
    if (!selectedMarker) return false;
    return marker.lat === selectedMarker.lat && 
           marker.lng === selectedMarker.lng && 
           marker.label === selectedMarker.label;
  };
  
  return (
    <group ref={groupRef}>
      {markers.map((marker, index) => {
        const position = latLngToVector3(marker.lat, marker.lng, 2);
        const color = marker.color || '#ff6b6b';
        const selected = isSelected(marker);
        const size = selected ? 0.08 : 0.05;
        
        return (
          <group key={index} position={position}>
            {selected && (
              <mesh>
                <sphereGeometry args={[size * 2, 16, 16]} />
                <meshBasicMaterial 
                  color={color} 
                  transparent 
                  opacity={0.3} 
                />
              </mesh>
            )}
            <mesh>
              <sphereGeometry args={[size, 16, 16]} />
              <meshBasicMaterial color={color} />
            </mesh>
            <Html
              distanceFactor={10}
              style={{
                pointerEvents: 'none',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div
                style={{
                  backgroundColor: selected ? color : 'rgba(0, 0, 0, 0.7)',
                  color: selected ? 'white' : 'white',
                  padding: selected ? '6px 10px' : '4px 8px',
                  borderRadius: '4px',
                  fontSize: selected ? '14px' : '12px',
                  whiteSpace: 'nowrap',
                  fontWeight: 'bold',
                  boxShadow: selected ? `0 0 10px ${color}` : 'none',
                  border: selected ? '2px solid white' : 'none',
                }}
              >
                {marker.label}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export default function Globe({ rotation, scale, markers = [], selectedMarker = null }: GlobeProps) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 3, 5]} intensity={1} />
        <pointLight position={[-5, -3, -5]} intensity={0.5} color="#ffd700" />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <Earth rotation={rotation} scale={scale} />
        <Atmosphere />
        {markers.length > 0 && <Markers markers={markers} earthRotation={rotation} selectedMarker={selectedMarker} />}
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          enableRotate={false}
        />
      </Canvas>
    </div>
  );
}

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useLayoutEffect, useMemo, useRef, type ElementRef } from 'react';
import * as THREE from 'three';
import type { SimDim } from '../math/sampleField';
import { useSimStore } from '../store/useSimStore';

type Props = {
  positions: Float32Array;
  colors: Float32Array;
  pointCount: number;
  dim: SimDim;
  sliceEnabled: boolean;
  sliceZ: number;
  rMax: number;
};

function PointsBlock({
  positions,
  colors,
  dim,
  rMax,
}: {
  positions: Float32Array;
  colors: Float32Array;
  dim: SimDim;
  rMax: number;
}) {
  const ref = useRef<THREE.Points>(null);

  useLayoutEffect(() => {
    const g = ref.current?.geometry;
    if (!g) return;
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.attributes.position.needsUpdate = true;
    g.attributes.color.needsUpdate = true;
    g.computeBoundingSphere();
  }, [positions, colors]);

  const size = dim === 1 ? 0.065 : dim === 2 ? 0.05 : Math.min(0.042, 8 / Math.max(5, rMax));

  return (
    <points ref={ref}>
      <bufferGeometry />
      <pointsMaterial
        vertexColors
        size={size}
        sizeAttenuation
        transparent
        opacity={0.92}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

function SlicePlane({ z, enabled, span }: { z: number; enabled: boolean; span: number }) {
  if (!enabled) return null;
  return (
    <mesh position={[0, 0, z]} renderOrder={-1}>
      <planeGeometry args={[span * 3, span * 3]} />
      <meshBasicMaterial
        color="#5eead4"
        transparent
        opacity={0.07}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function CameraAndControls({ dim, rMax }: { dim: SimDim; rMax: number }) {
  const controlsRef = useRef<ElementRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const snapSeq = useSimStore((s) => s.cameraSnapSeq);
  const snapAxis = useSimStore((s) => s.cameraSnapAxis);

  const pos = useMemo((): [number, number, number] => {
    if (dim === 1) return [0, rMax * 0.35, rMax * 4.2];
    if (dim === 2) return [0, 0, rMax * 3.6];
    return [rMax * 1.4, rMax * 1.1, rMax * 1.55];
  }, [dim, rMax]);

  const fov = dim === 1 ? 38 : 45;
  const far = Math.max(200, rMax * 20);

  useLayoutEffect(() => {
    const oc = controlsRef.current;
    if (!oc || snapSeq <= 0 || dim !== 3) return;
    const d = Math.max(10, rMax * 4.2);
    camera.up.set(0, 1, 0);
    if (snapAxis === 'x') camera.position.set(d, 0, 0);
    else if (snapAxis === 'y') camera.position.set(0, d, 0);
    else camera.position.set(0, 0, d);
    oc.target.set(0, 0, 0);
    camera.lookAt(0, 0, 0);
    oc.update();
  }, [snapSeq, snapAxis, rMax, camera, dim]);

  return (
    <>
      <PerspectiveCamera makeDefault position={pos} fov={fov} near={0.01} far={far} />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        enablePan={dim === 3}
        enableRotate={dim === 3}
        minDistance={dim === 3 ? 2 : rMax * 1.8}
        maxDistance={dim === 3 ? rMax * 12 : rMax * 6}
      />
    </>
  );
}

export function SceneView({
  positions,
  colors,
  pointCount,
  dim,
  sliceEnabled,
  sliceZ,
  rMax,
}: Props) {
  const span = useMemo(() => Math.max(10, rMax * 2.4), [rMax]);

  if (pointCount === 0)
    return (
      <div className="canvas-wrap">
        <div className="canvas-empty">No samples</div>
      </div>
    );

  return (
    <div className="canvas-wrap">
      <Canvas
        gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}
        dpr={[1, 1]}
      >
        <color attach="background" args={['#000000']} />
        <ambientLight intensity={0.4} />
        <CameraAndControls dim={dim} rMax={rMax} />
        <SlicePlane z={sliceZ} enabled={sliceEnabled && dim === 3} span={span} />
        <PointsBlock positions={positions} colors={colors} dim={dim} rMax={rMax} />
      </Canvas>
    </div>
  );
}

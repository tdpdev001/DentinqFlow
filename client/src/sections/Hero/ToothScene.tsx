import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type ProgressRef = RefObject<number>;

/** Builds a smooth, pillow-shaped molar by extruding a symmetric tooth outline. */
function buildToothGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();

  // Start at the gentle dip between the two crown cusps.
  shape.moveTo(0, 0.99);

  // Right cusp → right shoulder → neck
  shape.bezierCurveTo(0.14, 1.02, 0.24, 1.18, 0.42, 1.2);
  shape.bezierCurveTo(0.68, 1.23, 0.9, 1.02, 0.98, 0.72);
  shape.bezierCurveTo(1.08, 0.38, 1.02, 0.02, 0.84, -0.28);
  shape.bezierCurveTo(0.72, -0.48, 0.62, -0.62, 0.6, -0.85);

  // Right root → rounded tip → inner root wall
  shape.bezierCurveTo(0.58, -1.12, 0.56, -1.42, 0.36, -1.52);
  shape.bezierCurveTo(0.2, -1.6, 0.16, -1.38, 0.14, -1.12);
  shape.bezierCurveTo(0.12, -0.86, 0.06, -0.68, 0, -0.68);

  // Inner left root wall → left root → neck → left shoulder → left cusp → back to centre
  shape.bezierCurveTo(-0.06, -0.68, -0.12, -0.86, -0.14, -1.12);
  shape.bezierCurveTo(-0.16, -1.38, -0.2, -1.6, -0.36, -1.52);
  shape.bezierCurveTo(-0.56, -1.42, -0.58, -1.12, -0.6, -0.85);
  shape.bezierCurveTo(-0.62, -0.62, -0.72, -0.48, -0.84, -0.28);
  shape.bezierCurveTo(-1.02, 0.02, -1.08, 0.38, -0.98, 0.72);
  shape.bezierCurveTo(-0.9, 1.02, -0.68, 1.23, -0.42, 1.2);
  shape.bezierCurveTo(-0.24, 1.18, -0.14, 1.02, 0, 0.99);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.36,
    bevelSize: 0.24,
    bevelSegments: 28,
    curveSegments: 48,
    steps: 1,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

/** Plaque spots on the crown: [x, y, radius, removalOrder(0..1)] */
const PLAQUE_SPOTS: Array<[number, number, number, number]> = [
  [-0.44, 0.74, 0.088, 0.15],
  [0.34, 0.84, 0.072, 0.32],
  [0.02, 0.56, 0.105, 0.5],
  [0.56, 0.4, 0.078, 0.68],
  [-0.64, 0.26, 0.08, 0.25],
  [-0.16, 0.3, 0.062, 0.42],
  [0.27, 0.14, 0.068, 0.6],
  [-0.38, 0.0, 0.06, 0.78],
  [0.62, 0.8, 0.056, 0.36],
  [-0.54, 0.94, 0.05, 0.55],
  [0.1, 0.94, 0.052, 0.72],
  [0.45, 0.02, 0.056, 0.88],
  [-0.08, 0.04, 0.048, 0.47],
  [-0.76, 0.55, 0.05, 0.65],
  [0.74, 0.6, 0.046, 0.8],
  [0.18, 0.36, 0.05, 0.95],
];

/** Each plaque spot is a small cluster of flattened blobs for an organic edge. */
const CLUSTER_BLOBS: Array<{ dx: number; dy: number; s: number; z: number }> = [
  { dx: 0, dy: 0, s: 1, z: 0.565 },
  { dx: 0.64, dy: 0.34, s: 0.6, z: 0.572 },
  { dx: -0.52, dy: -0.3, s: 0.52, z: 0.572 },
  { dx: 0.16, dy: -0.56, s: 0.44, z: 0.578 },
];

export function ToothScene({ progress }: { progress: ProgressRef }) {
  const groupRef = useRef<THREE.Group>(null);
  const spotRefs = useRef<Array<THREE.Group | null>>([]);
  const geometry = useMemo(() => buildToothGeometry(), []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    const t = state.clock.getElapsedTime();
    const group = groupRef.current;
    if (!group) return;

    // Scroll drives the main rotation; a slow breathing motion keeps it alive.
    const targetY = -0.46 + p * 1.0 + Math.sin(t * 0.55) * 0.05;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 4, delta);
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      0.07 + p * 0.06 + Math.sin(t * 0.42) * 0.015,
      3,
      delta,
    );
    group.rotation.z = Math.sin(t * 0.5) * 0.022 - p * 0.05;
    group.position.y = Math.sin(t * 0.85) * 0.028;

    // Plaque dissolves spot by spot as the scroll progresses.
    for (let i = 0; i < PLAQUE_SPOTS.length; i += 1) {
      const spotGroup = spotRefs.current[i];
      if (!spotGroup) continue;
      const [, y, , order] = PLAQUE_SPOTS[i];
      const start = 0.04 + order * 0.66;
      const local = THREE.MathUtils.clamp((p - start) / 0.22, 0, 1);
      const eased = local * local * (3 - 2 * local);
      const scale = Math.max(0.0001, 1 - eased);
      spotGroup.scale.setScalar(scale);
      spotGroup.position.y = y - eased * 0.22;
      spotGroup.visible = scale > 0.015;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3.5, 4.5, 6]} intensity={2.9} color="#ffffff" />
      <directionalLight position={[-4.5, 1.2, 3]} intensity={1.05} color="#b9e2dc" />
      <directionalLight position={[0.5, -3, 2.5]} intensity={0.7} color="#93b4ff" />
      <pointLight position={[0, 1.4, 4]} intensity={10} distance={12} decay={2} color="#ffffff" />

      <group ref={groupRef} rotation={[0.07, -0.46, 0]} position={[0, 0, 0]}>
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color="#f1f4fa"
            roughness={0.22}
            metalness={0.02}
            clearcoat={1}
            clearcoatRoughness={0.1}
            sheen={0.55}
            sheenRoughness={0.45}
            sheenColor="#cfe6e2"
          />
        </mesh>

        {PLAQUE_SPOTS.map(([x, y, r, order], index) => (
          <group
            key={index}
            ref={(node) => {
              spotRefs.current[index] = node;
            }}
            position={[x, y, 0]}
          >
            {CLUSTER_BLOBS.map((blob, blobIndex) => (
              <mesh
                key={blobIndex}
                position={[blob.dx * r, blob.dy * r, blob.z]}
                scale={[r * blob.s, r * blob.s * 0.92, r * blob.s * 0.3]}
                rotation={[0, 0, order * Math.PI + blobIndex]}
              >
                <sphereGeometry args={[1, 18, 18]} />
                <meshPhysicalMaterial
                  color="#e4d190"
                  roughness={0.58}
                  metalness={0}
                  clearcoat={0.25}
                  clearcoatRoughness={0.5}
                  emissive="#5c4f1a"
                  emissiveIntensity={0.08}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </>
  );
}

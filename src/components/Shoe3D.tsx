import React, { useRef, useEffect, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF, Center, Html, useProgress, Float } from '@react-three/drei';
import { ShoeConfig } from '../types';
import * as THREE from 'three';

interface Shoe3DProps {
  config: ShoeConfig;
  wireframe?: boolean;
  view?: string;
}

const SHOE_MODEL_URL = 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/shoe-draco/model.gltf';

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center space-y-2">
        <div className="w-8 h-8 border-4 border-black dark:border-white border-t-transparent rounded-full animate-spin" />
        <div className="text-xs font-black uppercase tracking-widest text-black dark:text-white">
          {progress.toFixed(0)}%
        </div>
      </div>
    </Html>
  );
}

function ShoeModel({ config, wireframe }: { config: ShoeConfig, wireframe?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { nodes, materials } = useGLTF(SHOE_MODEL_URL) as any;

  // OPTIMIZATION 1: Clone materials ONCE and upgrade them to MeshPhysicalMaterial for hyper-realism.
  const clonedMaterials = useMemo(() => {
    const clones: Record<string, THREE.MeshPhysicalMaterial> = {};
    Object.entries(materials).forEach(([name, mat]: [string, any]) => {
      const physicalMat = new THREE.MeshPhysicalMaterial();
      physicalMat.copy(mat); // Copies maps, colors, and standard properties
      physicalMat.envMapIntensity = 1.2; // Boost environment reflections
      clones[name] = physicalMat;
    });
    return clones;
  }, [materials]);

  const textures: Record<string, string> = config.textures || {};

  // OPTIMIZATION 2: Update materials directly via a flat dictionary.
  useEffect(() => {
    Object.entries(clonedMaterials).forEach(([matName, mat]) => {
      let partColor = '#ffffff';
      let partTexture = 'smooth';

      switch (matName) {
        case 'laces': partColor = config.laces; partTexture = textures.laces || 'smooth'; break;
        case 'mesh': partColor = config.body; partTexture = textures.body || 'smooth'; break;
        case 'caps': partColor = config.tongue; partTexture = textures.tongue || 'smooth'; break;
        case 'inner': partColor = config.lining; partTexture = textures.lining || 'smooth'; break;
        case 'sole': partColor = config.sole; partTexture = textures.sole || 'smooth'; break;
        case 'stripes': partColor = config.logo; partTexture = textures.logo || 'smooth'; break;
        case 'band': partColor = config.tongue; partTexture = textures.tongue || 'smooth'; break;
        case 'patch': partColor = config.logo; partTexture = textures.logo || 'smooth'; break;
      }

      mat.color.set(partColor);
      mat.wireframe = !!wireframe;

      // Apply realistic physical properties based on texture selection
      switch (partTexture) {
        case 'matte': 
          mat.roughness = 0.85; 
          mat.metalness = 0.05; 
          mat.clearcoat = 0;
          break;
        case 'glossy': 
          mat.roughness = 0.15; 
          mat.metalness = 0.1; 
          mat.clearcoat = 1.0;
          mat.clearcoatRoughness = 0.1;
          break;
        case 'metallic': 
          mat.roughness = 0.2; 
          mat.metalness = 0.8; 
          mat.clearcoat = 0.3;
          mat.clearcoatRoughness = 0.2;
          break;
        case 'woven': 
          mat.roughness = 0.9; 
          mat.metalness = 0.0; 
          mat.clearcoat = 0;
          break;
        case 'smooth':
        default: 
          mat.roughness = 0.4; 
          mat.metalness = 0.05; 
          mat.clearcoat = 0.1;
          mat.clearcoatRoughness = 0.2;
          break;
      }
      
      mat.needsUpdate = true;
    });
  }, [clonedMaterials, config, textures, wireframe]);

  // OPTIMIZATION 3: Render explicit meshes using the cached nodes and cloned materials.
  return (
    <group ref={group} dispose={null}>
      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3} floatingRange={[-0.02, 0.02]}>
        <Center>
          {Object.entries(nodes).map(([name, node]: [string, any]) => {
            if (node.isMesh) {
              return (
                <mesh
                  key={name}
                  geometry={node.geometry}
                  material={clonedMaterials[node.material.name]}
                  castShadow
                  receiveShadow
                />
              );
            }
            return null;
          })}
        </Center>
      </Float>
    </group>
  );
}

useGLTF.preload(SHOE_MODEL_URL);

function CameraRig({ view }: { view?: string }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(4, 2, 4));

  useEffect(() => {
    switch(view) {
      case 'front': targetPos.current.set(0, 0, 6); break;
      case 'back': targetPos.current.set(0, 0, -6); break;
      case 'side': targetPos.current.set(6, 0, 0); break;
      case 'top': targetPos.current.set(0, 6, 0); break;
      case 'bottom': targetPos.current.set(0, -6, 0); break;
      case 'iso': default: targetPos.current.set(4, 2, 4); break;
    }
  }, [view]);

  useFrame((state, delta) => {
    state.camera.position.lerp(targetPos.current, 4 * delta);
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function Shoe3D({ config, wireframe, view }: Shoe3DProps) {
  return (
    <Canvas 
      id="shoe-canvas" 
      shadows 
      camera={{ position: [4, 2, 4], fov: 45 }} 
      gl={{ 
        preserveDrawingBuffer: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1
      }}
      dpr={[1, 2]}
    >
      {/* Soft ambient light to fill pitch-black areas */}
      <ambientLight intensity={0.3} />
      
      {/* Main key light for crisp shadows and highlights */}
      <directionalLight 
        position={[5, 10, 5]} 
        intensity={1.5} 
        castShadow 
        shadow-mapSize-width={2048} 
        shadow-mapSize-height={2048} 
        shadow-bias={-0.0001}
      />
      
      {/* Subtle fill light */}
      <directionalLight position={[-5, 5, -5]} intensity={0.5} />

      <CameraRig view={view} />
      
      <Suspense fallback={<Loader />}>
        <ShoeModel config={config} wireframe={wireframe} />
        {/* High-quality HDRI environment for realistic reflections */}
        <Environment preset="city" />
      </Suspense>
      
      {/* High-resolution, soft ambient occlusion shadow on the floor */}
      <ContactShadows 
        position={[0, -0.55, 0]} 
        opacity={0.6} 
        scale={10} 
        blur={2.5} 
        far={4} 
        resolution={1024} 
        color="#000000"
      />
      
      <OrbitControls 
        makeDefault 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 2 + 0.1} // Prevent camera from going too far below ground
        enableDamping
        dampingFactor={0.05}
      />
    </Canvas>
  );
}

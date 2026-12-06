import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Float,
  Text,
  Environment,
  ContactShadows,
} from '@react-three/drei';
import * as THREE from 'three';
import './RGScene.css';

function RGModel({ active, activationKey, onActivate }) {
  const group = useRef();
  const ring = useRef();
  const light = useRef();
  const pulse = useRef();
  const pulseMaterial = useRef();
  const pulseProgress = useRef(0);

  useEffect(() => {
    if (activationKey > 0) {
      pulseProgress.current = 0;

      if (pulse.current) {
        pulse.current.scale.setScalar(0.1);
      }
    }
  }, [activationKey]);

  useFrame((state, delta) => {
    const { pointer } = state;

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        pointer.x * 0.35,
        3,
        delta
      );

      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        -pointer.y * 0.2,
        3,
        delta
      );
    }

    if (ring.current) {
      const speed = active ? 2.5 : 0.35;

      ring.current.rotation.x += delta * speed;
      ring.current.rotation.y += delta * speed * 0.7;
    }

    if (light.current) {
      const normalIntensity =
        2.5 + Math.sin(state.clock.elapsedTime * 2) * 0.7;

      light.current.intensity = active
        ? 7
        : normalIntensity;
    }

    // Expanding energy pulse
    if (active && pulse.current && pulseMaterial.current) {
      pulseProgress.current += delta;

      const progress = Math.min(pulseProgress.current / 1.2, 1);

      pulse.current.scale.setScalar(0.1 + progress * 2.5);
      pulseMaterial.current.opacity = 0.8 * (1 - progress);
    }
  });

  return (
    <group>
      <pointLight
        ref={light}
        position={[0, 1, 2]}
        color="#E52525"
        intensity={3}
        distance={8}
      />

      <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.35}>
        <group ref={group}>

          {/* Main RG logo */}
          <Text
            fontSize={2.3}
            letterSpacing={-0.12}
            position={[0, 0, 0]}
            anchorX="center"
            anchorY="middle"
            onClick={onActivate}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'default';
            }}
          >
            RG
            <meshPhysicalMaterial
              color={active ? '#FFFFFF' : '#F5F5F5'}
              metalness={0.9}
              roughness={active ? 0.08 : 0.17}
              clearcoat={1}
              emissive="#E52525"
              emissiveIntensity={active ? 1.5 : 0.05}
            />
          </Text>

          {/* Main red orbital ring */}
          <mesh ref={ring} rotation={[1.1, 0.3, 0.2]}>
            <torusGeometry args={[2, 0.012, 16, 180]} />
            <meshBasicMaterial color="#E52525" />
          </mesh>

          {/* Inner ring */}
          <mesh rotation={[1.1, 0.3, 0.2]}>
            <torusGeometry args={[1.85, 0.004, 8, 180]} />
            <meshBasicMaterial
              color="#E52525"
              transparent
              opacity={0.35}
            />
          </mesh>

          {/* Expanding activation pulse */}
          <mesh ref={pulse} rotation={[1.1, 0.3, 0.2]}>
            <torusGeometry args={[1.8, 0.025, 12, 100]} />
            <meshBasicMaterial
              ref={pulseMaterial}
              color="#FF3030"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Red core */}
          <mesh position={[0, 0, -0.4]}>
            <sphereGeometry args={[0.12, 32, 32]} />
            <meshBasicMaterial
              color="#E52525"
              transparent
              opacity={0.6}
            />
          </mesh>

        </group>
      </Float>

      <ContactShadows
        position={[0, -2.1, 0]}
        opacity={0.45}
        scale={8}
        blur={2.5}
      />
    </group>
  );
}

function DigitalParticles() {
  const particles = useMemo(() => {
    const positions = [];

    for (let i = 0; i < 180; i++) {
      positions.push(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 7,
        (Math.random() - 0.5) * 5
      );
    }

    return new Float32Array(positions);
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length / 3}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#E52525"
        size={0.018}
        transparent
        opacity={0.65}
        sizeAttenuation
      />
    </points>
  );
}

export default function RGScene() {
  const [active, setActive] = useState(false);
  const [activationKey, setActivationKey] = useState(0);

  const activateCore = () => {
    setActive(true);
    setActivationKey((previous) => previous + 1);

    window.clearTimeout(window.coreActivationTimer);

    window.coreActivationTimer = window.setTimeout(() => {
      setActive(false);
    }, 1800);
  };

  useEffect(() => {
    return () => {
      window.clearTimeout(window.coreActivationTimer);
    };
  }, []);

  return (
    <section className="rg-lab-section" id="rogeno-lab">

      <div className="rg-lab-heading">
        <span>EXPERIMENT 001 / DIGITAL IDENTITY</span>

        <h2>
          ROGENO <span>LAB.</span>
        </h2>

        <p>WHERE CREATIVITY MEETS TECHNOLOGY</p>
      </div>

      <div className="rg-scene">
        <Canvas
          camera={{ position: [0, 0, 7], fov: 45 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.8} />

          <directionalLight
            position={[3, 4, 5]}
            intensity={2}
          />

          <pointLight
            position={[-3, -2, 2]}
            color="#E52525"
            intensity={4}
          />

          <RGModel
            active={active}
            activationKey={activationKey}
            onActivate={activateCore}
          />

          <DigitalParticles />

          <Environment preset="studio" />
        </Canvas>
      </div>

      <div className="rg-core-status">
        <span className={active ? 'status-dot active' : 'status-dot'} />

        {active ? 'CORE ACTIVATED' : 'CORE STANDBY'}
      </div>

      <div className="rg-lab-footer">
        <span>ROGENO GRAPHICS © 2026</span>
        <span>INTERACTIVE DIGITAL EXPERIMENT</span>
        <span>CLICK RG TO ACTIVATE ↗</span>
      </div>

    </section>
  );
}
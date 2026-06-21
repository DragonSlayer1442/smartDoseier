"use client";

import { Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useFBX, useAnimations } from "@react-three/drei";
import * as THREE from "three";

function FolderModel({ onAnimationComplete }: { onAnimationComplete: () => void }) {
  const fbx = useFBX("/models/iconFolder.fbx");
  const root = useRef<THREE.Group>(null);
  const { actions, mixer } = useAnimations(fbx.animations, root);
  const done = useRef(false);

  const complete = () => {
    if (done.current) return;
    done.current = true;
    onAnimationComplete();
  };

  useLayoutEffect(() => {
    if (!root.current) return;
    const box = new THREE.Box3().setFromObject(fbx);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const s = 2.5 / maxDim;

    root.current.scale.setScalar(s);
    root.current.position.set(-center.x * s, -center.y * s, -center.z * s);
    root.current.rotation.set(0.25, -0.5, 0);
  }, [fbx]);

  useEffect(() => {
    if (!mixer) return;
    const handler = (e: { action: THREE.AnimationAction }) => {
      if (e.action?.loop === THREE.LoopOnce) complete();
    };
    mixer.addEventListener("finished", handler);
    return () => mixer.removeEventListener("finished", handler);
  }, [mixer]);

  useEffect(() => {
    const names = Object.keys(actions);
    if (!names.length) {
      complete();
      return;
    }

    let best = names[0];
    let maxDur = 0;
    for (const name of names) {
      const clip = actions[name]?.getClip();
      if (clip && clip.duration > maxDur) {
        maxDur = clip.duration;
        best = name;
      }
    }

    Object.values(actions).forEach((a) => a?.stop());
    const action = actions[best];
    if (!action) {
      complete();
      return;
    }

    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  }, [actions]);

  useFrame((_, delta) => mixer?.update(delta));

  return (
    <group ref={root}>
      <primitive object={fbx} />
    </group>
  );
}

export function FolderScene({
  className,
  onAnimationComplete,
}: {
  className?: string;
  onAnimationComplete?: () => void;
}) {
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onAnimationComplete?.();
  };

  useEffect(() => {
    const t = setTimeout(finish, 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0.8, 5.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
        onCreated={({ gl }) => gl.setClearColor(0xffffff, 0)}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[4, 6, 5]} intensity={1.4} />
          <hemisphereLight intensity={0.5} groundColor="#888" color="#fff" />
          <FolderModel onAnimationComplete={finish} />
        </Suspense>
      </Canvas>
    </div>
  );
}

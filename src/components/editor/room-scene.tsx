"use client";

import { useMemo, useState } from "react";
import { useRef } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  OrbitControls,
  Grid,
  Environment,
  Lightformer,
  Bounds,
  ContactShadows,
  Edges,
  useCursor,
} from "@react-three/drei";
import * as THREE from "three";
import { useEditorStore, type PlacedItem } from "@/lib/store/editor-store";
import { itemHeight } from "@/lib/data/item-height";
import { FurnitureModel } from "./furniture-models";

/** cm → three.js world units (metres). */
const S = 0.01;

/**
 * Real WebGL room view backed by react-three-fiber. Reads the same editor store
 * as the 2D canvas, so edits stay in sync across views. Click an item to select
 * it; drag it across the floor to reposition. Orbit/zoom with the mouse.
 */
export function RoomScene() {
  const roomWidth = useEditorStore((s) => s.roomWidth);
  const roomDepth = useEditorStore((s) => s.roomDepth);

  const w = roomWidth * S;
  const d = roomDepth * S;
  const span = Math.max(w, d);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ position: [w * 0.9, span * 1.05, d * 1.35], fov: 42 }}
      className="!touch-none"
    >
      {/* Lighting: soft ambient fill + a warm key light casting shadows, plus a
          cool rim from the opposite side for depth. */}
      <hemisphereLight intensity={0.55} groundColor="#9a8f82" color="#fff6ec" />
      <directionalLight
        position={[w * 1.2, span * 1.8, d * 1.1]}
        intensity={1.5}
        color="#fff2e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-span * 1.6, span * 1.6, span * 1.6, -span * 1.6, 0.1, span * 6]}
        />
      </directionalLight>
      <directionalLight position={[-w, span, -d]} intensity={0.35} color="#dce8ff" />

      {/* Procedural studio environment built from light panels. The old
          `preset="apartment"` downloaded an HDR file from a public CDN at
          runtime, which crashed the whole 3D tab whenever that request was
          blocked or offline. This one needs no network at all. */}
      <Environment resolution={256} environmentIntensity={0.9}>
        <Lightformer form="rect" intensity={2.2} color="#fff4e6" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.0} color="#dce8ff" position={[6, 2, -3]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#ffe9cc" position={[0, 3, -6]} scale={4} />
      </Environment>

      <Bounds fit clip observe margin={1.15}>
        <Room />
      </Bounds>

      <OrbitControls
        makeDefault
        enablePan
        panSpeed={0.6}
        minDistance={0.8}
        maxDistance={span * 4 + 2}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  );
}

function Room() {
  const roomWidth = useEditorStore((s) => s.roomWidth);
  const roomDepth = useEditorStore((s) => s.roomDepth);
  const wallColor = useEditorStore((s) => s.wallColor);
  const floorColor = useEditorStore((s) => s.floorColor);
  const items = useEditorStore((s) => s.items);
  const select = useEditorStore((s) => s.select);

  const w = roomWidth * S;
  const d = roomDepth * S;
  const wallH = 1.3;
  const wallT = 0.06;

  return (
    <group>
      {/* Floor — clicking empty floor clears selection */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerDown={(e) => {
          e.stopPropagation();
          select(null);
        }}
      >
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color={floorColor} roughness={0.6} metalness={0.05} />
      </mesh>

      {/* Grounding contact shadow under everything for a photographic look */}
      <ContactShadows
        position={[0, 0.001, 0]}
        scale={Math.max(w, d) * 1.4}
        resolution={1024}
        far={wallH}
        blur={2.4}
        opacity={0.5}
      />

      {/* Subtle floor grid (50cm cells) */}
      <Grid
        args={[w, d]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#8a8a8a"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#6b6b6b"
        fadeDistance={Math.max(w, d) * 3}
        fadeStrength={1.5}
        position={[0, 0.003, 0]}
      />

      {/* Two back walls forming an L (north + west), with a skirting board */}
      <group>
        <mesh position={[0, wallH / 2, -d / 2 - wallT / 2]} receiveShadow castShadow>
          <boxGeometry args={[w + wallT, wallH, wallT]} />
          <meshStandardMaterial color={wallColor} roughness={0.95} />
        </mesh>
        <mesh position={[-w / 2 - wallT / 2, wallH / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[wallT, wallH, d]} />
          <meshStandardMaterial color={wallColor} roughness={0.95} />
        </mesh>
        {/* skirting */}
        <mesh position={[0, 0.04, -d / 2 - wallT * 0.4]} receiveShadow>
          <boxGeometry args={[w, 0.08, 0.02]} />
          <meshStandardMaterial color={shadeHex(wallColor, -0.12)} roughness={0.8} />
        </mesh>
        <mesh position={[-w / 2 - wallT * 0.4, 0.04, 0]} receiveShadow>
          <boxGeometry args={[0.02, 0.08, d]} />
          <meshStandardMaterial color={shadeHex(wallColor, -0.12)} roughness={0.8} />
        </mesh>
      </group>

      {items.map((item) => (
        <FurnitureItem key={item.id} item={item} />
      ))}
    </group>
  );
}

function FurnitureItem({ item }: { item: PlacedItem }) {
  const roomWidth = useEditorStore((s) => s.roomWidth);
  const roomDepth = useEditorStore((s) => s.roomDepth);
  const selectedId = useEditorStore((s) => s.selectedId);
  const select = useEditorStore((s) => s.select);
  const moveItem = useEditorStore((s) => s.moveItem);

  // `get` reads live three.js state inside event handlers, so we never mutate
  // objects returned from hooks during render (React Compiler safe).
  const get = useThree((s) => s.get);

  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered || dragging, dragging ? "grabbing" : "grab");

  // Offset between the grab point and the item centre, so the piece doesn't
  // snap its centre to the cursor when you pick it up.
  const grab = useRef({ x: 0, z: 0 });

  const selected = selectedId === item.id;

  const h = itemHeight(item.type) * S;
  const bw = item.w * S;
  const bd = item.d * S;

  const wx = (item.x - roomWidth / 2) * S;
  const wz = (item.y - roomDepth / 2) * S;

  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  const setOrbit = (enabled: boolean) => {
    const controls = get().controls as { enabled: boolean } | null;
    if (controls) controls.enabled = enabled;
  };

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    select(item.id);
    const { raycaster, camera, pointer } = get();
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(plane, hit)) {
      grab.current = { x: wx - hit.x, z: wz - hit.z };
    } else {
      grab.current = { x: 0, z: 0 };
    }
    setDragging(true);
    setOrbit(false);
    (e.target as Element)?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    e.stopPropagation();
    const { raycaster, camera, pointer } = get();
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(plane, hit)) {
      moveItem(
        item.id,
        (hit.x + grab.current.x) / S + roomWidth / 2,
        (hit.z + grab.current.z) / S + roomDepth / 2,
      );
    }
  };

  const endDrag = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    e.stopPropagation();
    setDragging(false);
    setOrbit(true);
    (e.target as Element)?.releasePointerCapture?.(e.pointerId);
  };

  return (
    <group
      position={[wx, 0, wz]}
      rotation={[0, (-item.rotation * Math.PI) / 180, 0]}
    >
      {/* The detailed model (visual only) */}
      <FurnitureModel type={item.type} w={bw} d={bd} h={h} color={item.color} />

      {/* Invisible hit box spanning the footprint — handles select + drag so
          pointer events don't fall through gaps between model parts. */}
      <mesh
        position={[0, h / 2, 0]}
        visible={false}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[bw, Math.max(h, 0.05), bd]} />
      </mesh>

      {/* Selection: a glowing floor ring + box edges */}
      {selected && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
            <ringGeometry args={[Math.max(bw, bd) * 0.62, Math.max(bw, bd) * 0.72, 48]} />
            <meshBasicMaterial color="#7c9cff" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[bw + 0.02, h + 0.02, bd + 0.02]} />
            <meshBasicMaterial visible={false} />
            <Edges scale={1} threshold={15} color="#7c9cff" />
          </mesh>
        </>
      )}
    </group>
  );
}

function shadeHex(hex: string, l: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, l);
  return `#${c.getHexString()}`;
}

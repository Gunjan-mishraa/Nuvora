"use client";

import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * Composed 3D furniture models built from primitives. Each model is centred on
 * the origin in X/Z and sits on the floor (base at y = 0), sized to the given
 * footprint `w` × `d` and total height `h` (all in world metres). Front faces
 * +Z. Colours derive tonal variations from the item's base colour so pieces
 * read as real objects rather than flat blocks.
 */
export function FurnitureModel({
  type,
  w,
  d,
  h,
  color,
}: {
  type: string;
  w: number;
  d: number;
  h: number;
  color: string;
}) {
  switch (type) {
    case "sofa":
    case "armchair":
      return <Seat w={w} d={d} h={h} color={color} />;
    case "coffee-table":
    case "dining-table":
    case "desk":
      return <TableModel w={w} d={d} h={h} color={color} />;
    case "bed":
    case "single-bed":
      return <BedModel w={w} d={d} h={h} color={color} />;
    case "bookshelf":
      return <Bookshelf w={w} d={d} h={h} color={color} />;
    case "wardrobe":
      return <Wardrobe w={w} d={d} h={h} color={color} />;
    case "tv-unit":
      return <TvUnit w={w} d={d} h={h} color={color} />;
    case "fridge":
      return <Fridge w={w} d={d} h={h} color={color} />;
    case "stove":
      return <Stove w={w} d={d} h={h} color={color} />;
    case "lamp":
      return <FloorLamp w={w} d={d} h={h} color={color} />;
    case "rug":
      return <Rug w={w} d={d} color={color} />;
    case "door":
      return <DoorModel w={w} d={d} h={h} color={color} />;
    case "bathtub":
      return <Bathtub w={w} d={d} h={h} color={color} />;
    default:
      return <Part w={w} h={h} d={d} y={h / 2} color={color} />;
  }
}

/* ------------------------------------------------------------------ helpers */

function shade(hex: string, lightness: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, lightness);
  return c;
}

/** A single rounded-box part. `y` is the centre height. */
function Part({
  w,
  h,
  d,
  x = 0,
  y,
  z = 0,
  color,
  roughness = 0.72,
  metalness = 0.04,
}: {
  w: number;
  h: number;
  d: number;
  x?: number;
  y: number;
  z?: number;
  color: THREE.ColorRepresentation;
  roughness?: number;
  metalness?: number;
}) {
  const radius = Math.min(0.03, w / 2.2, h / 2.2, d / 2.2);
  return (
    <RoundedBox
      args={[w, h, d]}
      radius={Math.max(0.004, radius)}
      smoothness={3}
      position={[x, y, z]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </RoundedBox>
  );
}

/* ------------------------------------------------------------------- models */

function Seat({ w, d, h, color }: Dims) {
  const arm = Math.min(w * 0.14, 0.16);
  const seatH = h * 0.42;
  const back = shade(color, -0.04);
  const cushion = shade(color, 0.06);
  const seatDepth = d * 0.82;
  return (
    <group>
      {/* seat base */}
      <Part w={w} h={seatH} d={seatDepth} y={seatH / 2 + 0.06} z={d * 0.06} color={color} />
      {/* backrest */}
      <Part w={w} h={h * 0.62} d={d * 0.16} y={h * 0.4} z={-d / 2 + d * 0.08} color={back} />
      {/* arms */}
      <Part w={arm} h={h * 0.5} d={d} x={-w / 2 + arm / 2} y={h * 0.34} color={back} />
      <Part w={arm} h={h * 0.5} d={d} x={w / 2 - arm / 2} y={h * 0.34} color={back} />
      {/* seat cushions */}
      <Part
        w={w - arm * 2 - 0.02}
        h={h * 0.16}
        d={seatDepth * 0.8}
        y={seatH + 0.12}
        z={d * 0.08}
        color={cushion}
        roughness={0.85}
      />
      {/* legs */}
      <Legs w={w} d={d} legH={0.06} inset={0.06} color={shade(color, -0.25)} />
    </group>
  );
}

function TableModel({ w, d, h, color }: Dims) {
  const topH = Math.max(0.03, h * 0.08);
  const legT = Math.min(0.06, w * 0.08);
  const legH = h - topH;
  const leg = shade(color, -0.15);
  const ix = w / 2 - legT / 2 - 0.03;
  const iz = d / 2 - legT / 2 - 0.03;
  return (
    <group>
      <Part w={w} h={topH} d={d} y={h - topH / 2} color={color} roughness={0.5} />
      {[
        [-ix, -iz],
        [ix, -iz],
        [-ix, iz],
        [ix, iz],
      ].map(([x, z], i) => (
        <Part key={i} w={legT} h={legH} d={legT} x={x} z={z} y={legH / 2} color={leg} />
      ))}
    </group>
  );
}

function BedModel({ w, d, h, color }: Dims) {
  const frame = shade(color, -0.12);
  const mattressH = h * 0.34;
  const frameH = h * 0.4;
  const sheet = shade(color, 0.08);
  const pillow = shade(color, 0.14);
  const pillowW = w > 1.2 ? w * 0.4 : w * 0.7;
  return (
    <group>
      {/* frame */}
      <Part w={w} h={frameH} d={d} y={frameH / 2 + 0.04} color={frame} />
      {/* mattress */}
      <Part w={w - 0.06} h={mattressH} d={d - 0.06} y={frameH + mattressH / 2} color={sheet} roughness={0.9} />
      {/* headboard */}
      <Part w={w} h={h * 0.9} d={d * 0.08} y={h * 0.45} z={-d / 2 + d * 0.04} color={frame} />
      {/* pillows (near headboard, front is +z so headboard at -z) */}
      {w > 1.2 ? (
        <>
          <Part w={pillowW} h={h * 0.14} d={d * 0.18} x={-w * 0.22} y={frameH + mattressH + 0.04} z={-d / 2 + d * 0.16} color={pillow} roughness={0.95} />
          <Part w={pillowW} h={h * 0.14} d={d * 0.18} x={w * 0.22} y={frameH + mattressH + 0.04} z={-d / 2 + d * 0.16} color={pillow} roughness={0.95} />
        </>
      ) : (
        <Part w={pillowW} h={h * 0.14} d={d * 0.18} y={frameH + mattressH + 0.04} z={-d / 2 + d * 0.16} color={pillow} roughness={0.95} />
      )}
    </group>
  );
}

function Bookshelf({ w, d, h, color }: Dims) {
  const back = shade(color, -0.08);
  const shelfCount = 4;
  const shelfT = 0.03;
  const inner = shade(color, 0.05);
  const shelves = [];
  for (let i = 1; i < shelfCount; i++) {
    const y = (h / shelfCount) * i;
    shelves.push(
      <Part key={i} w={w - 0.06} h={shelfT} d={d - 0.04} y={y} color={inner} />,
    );
  }
  return (
    <group>
      {/* back panel */}
      <Part w={w} h={h} d={d * 0.1} y={h / 2} z={-d / 2 + d * 0.05} color={back} />
      {/* sides */}
      <Part w={0.04} h={h} d={d} x={-w / 2 + 0.02} y={h / 2} color={color} />
      <Part w={0.04} h={h} d={d} x={w / 2 - 0.02} y={h / 2} color={color} />
      {/* top & bottom */}
      <Part w={w} h={0.04} d={d} y={h - 0.02} color={color} />
      <Part w={w} h={0.04} d={d} y={0.02} color={color} />
      {shelves}
    </group>
  );
}

function Wardrobe({ w, d, h, color }: Dims) {
  const door = shade(color, 0.04);
  const handle = shade(color, -0.4);
  return (
    <group>
      <Part w={w} h={h} d={d} y={h / 2} color={color} />
      {/* door split */}
      <Part w={0.012} h={h * 0.94} d={0.01} y={h / 2} z={d / 2} color={handle} />
      {/* door panels (slightly proud) */}
      <Part w={w / 2 - 0.03} h={h * 0.92} d={0.02} x={-w / 4} y={h / 2} z={d / 2} color={door} />
      <Part w={w / 2 - 0.03} h={h * 0.92} d={0.02} x={w / 4} y={h / 2} z={d / 2} color={door} />
      {/* handles */}
      <Part w={0.02} h={h * 0.16} d={0.03} x={-0.04} y={h / 2} z={d / 2 + 0.01} color={handle} metalness={0.6} roughness={0.3} />
      <Part w={0.02} h={h * 0.16} d={0.03} x={0.04} y={h / 2} z={d / 2 + 0.01} color={handle} metalness={0.6} roughness={0.3} />
    </group>
  );
}

function TvUnit({ w, d, h, color }: Dims) {
  const cabinetH = h * 0.32;
  const screenH = h * 0.55;
  const screenW = Math.min(w * 0.9, 1.4);
  return (
    <group>
      {/* cabinet */}
      <Part w={w} h={cabinetH} d={d} y={cabinetH / 2} color={color} />
      {/* screen bezel */}
      <Part w={screenW} h={screenH} d={0.04} y={cabinetH + screenH / 2 + 0.06} z={-d * 0.1} color="#111114" roughness={0.4} />
      {/* screen panel */}
      <Part w={screenW - 0.06} h={screenH - 0.06} d={0.01} y={cabinetH + screenH / 2 + 0.06} z={-d * 0.1 + 0.03} color="#2b3a4a" roughness={0.15} metalness={0.3} />
      {/* stand */}
      <Part w={screenW * 0.3} h={0.06} d={d * 0.3} y={cabinetH + 0.03} z={-d * 0.1} color="#111114" />
    </group>
  );
}

function Fridge({ w, d, h, color }: Dims) {
  const handle = shade(color, -0.35);
  return (
    <group>
      <Part w={w} h={h} d={d} y={h / 2} color={color} roughness={0.35} metalness={0.5} />
      {/* freezer split line */}
      <Part w={w} h={0.012} d={0.012} y={h * 0.66} z={d / 2} color={handle} />
      {/* handles */}
      <Part w={0.03} h={h * 0.2} d={0.04} x={w / 2 - 0.06} y={h * 0.5} z={d / 2 + 0.01} color={handle} metalness={0.6} roughness={0.3} />
      <Part w={0.03} h={h * 0.14} d={0.04} x={w / 2 - 0.06} y={h * 0.78} z={d / 2 + 0.01} color={handle} metalness={0.6} roughness={0.3} />
    </group>
  );
}

function Stove({ w, d, h, color }: Dims) {
  const top = shade(color, -0.2);
  const burner = shade(color, -0.45);
  const bx = w * 0.24;
  const bz = d * 0.24;
  return (
    <group>
      <Part w={w} h={h} d={d} y={h / 2} color={color} roughness={0.4} metalness={0.4} />
      {/* cooktop */}
      <Part w={w - 0.04} h={0.02} d={d - 0.04} y={h + 0.01} color={top} roughness={0.3} metalness={0.5} />
      {/* burners */}
      {[
        [-bx, -bz],
        [bx, -bz],
        [-bx, bz],
        [bx, bz],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, h + 0.02, z]} castShadow>
          <cylinderGeometry args={[Math.min(w, d) * 0.14, Math.min(w, d) * 0.14, 0.015, 20]} />
          <meshStandardMaterial color={burner} roughness={0.5} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function FloorLamp({ w, d, h, color }: Dims) {
  const r = Math.min(w, d);
  const shadeColor = shade(color, 0.1);
  return (
    <group>
      {/* base */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[r * 0.4, r * 0.45, 0.04, 24]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* pole */}
      <mesh position={[0, h * 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, h, 12]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* shade */}
      <mesh position={[0, h - r * 0.5, 0]} castShadow>
        <cylinderGeometry args={[r * 0.55, r * 0.7, h * 0.28, 24, 1, true]} />
        <meshStandardMaterial color={shadeColor} roughness={0.6} side={THREE.DoubleSide} emissive={shadeColor} emissiveIntensity={0.25} />
      </mesh>
      {/* warm glow */}
      <pointLight position={[0, h - r * 0.4, 0]} intensity={0.6} distance={2.5} color="#ffd9a0" />
    </group>
  );
}

function Rug({ w, d, color }: Omit<Dims, "h">) {
  return (
    <group>
      <Part w={w} h={0.012} d={d} y={0.006} color={color} roughness={0.95} metalness={0} />
      {/* border */}
      <Part w={w * 0.86} h={0.014} d={d * 0.8} y={0.008} color={shade(color, 0.12)} roughness={0.95} />
    </group>
  );
}

function DoorModel({ w, d, h, color }: Dims) {
  const frame = shade(color, -0.15);
  return (
    <group>
      <Part w={w} h={h} d={d} y={h / 2} color={frame} />
      <Part w={w * 0.82} h={h * 0.92} d={d * 1.2} y={h / 2} color={color} roughness={0.6} />
      {/* handle */}
      <mesh position={[w * 0.3, h * 0.48, d]} castShadow>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

function Bathtub({ w, d, h, color }: Dims) {
  const inner = shade(color, -0.06);
  return (
    <group>
      {/* outer shell */}
      <Part w={w} h={h} d={d} y={h / 2} color={color} roughness={0.25} metalness={0.1} />
      {/* inner basin (sunk) */}
      <Part w={w - 0.14} h={h * 0.7} d={d - 0.14} y={h - (h * 0.7) / 2 + 0.02} color={inner} roughness={0.2} />
      {/* faucet */}
      <mesh position={[-w / 2 + 0.08, h + 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.1, 12]} />
        <meshStandardMaterial color="#c0c4c8" roughness={0.2} metalness={0.8} />
      </mesh>
    </group>
  );
}

/* --------------------------------------------------------------- shared bits */

function Legs({
  w,
  d,
  legH,
  inset,
  color,
}: {
  w: number;
  d: number;
  legH: number;
  inset: number;
  color: THREE.ColorRepresentation;
}) {
  const ix = w / 2 - inset;
  const iz = d / 2 - inset;
  return (
    <>
      {[
        [-ix, -iz],
        [ix, -iz],
        [-ix, iz],
        [ix, iz],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, legH / 2, z]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, legH, 10]} />
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} />
        </mesh>
      ))}
    </>
  );
}

interface Dims {
  w: number;
  d: number;
  h: number;
  color: string;
}

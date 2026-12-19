import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import type { SuitAnimationId } from '../data/armoryData';

/** Maps Armory animation IDs to common skeletal clip naming patterns. */
export const CLIP_MATCHERS: Record<SuitAnimationId, RegExp> = {
  idle: /idle|stand|breath|wait/i,
  walk: /walk|stride|patrol/i,
  run: /run|sprint|jog/i,
  turn: /turn|pivot|rotate|spin/i,
  takeoff: /take\s*off|fly|flight|hover|launch|ascend/i,
  land: /land|descend|drop|touch/i,
  repulsor: /repulsor|aim|shoot|blast|attack|fire|cast/i,
  'hero-landing': /hero|kneel|crouch|superhero|slam|impact/i,
};

export interface GlbDiagnostics {
  source: 'Uploaded File' | 'Default Path';
  fileName: string;
  fileSizeBytes: number;
  sceneCount: number;
  /** Ordinary THREE.Mesh count (excluding SkinnedMesh) */
  regularMeshCount: number;
  /** THREE.SkinnedMesh count */
  skinnedMeshCount: number;
  /** Total meshes (regular + skinned) */
  totalMeshCount: number;
  meshNames: string[];
  hasSemanticPartNames: boolean;
  hasSkeleton: boolean;
  skeletonCount: number;
  boneCount: number;
  clipNames: string[];
  clipDetails: { name: string; durationSec: number; tracks: number }[];
  supportedAnimations: SuitAnimationId[];
  jsonSummary: {
    meshes: number;
    skins: number;
    nodes: number;
    animations: number;
    extensionsRequired: string[];
  };
  /** Honest classification of the actual loaded model */
  classification: 'rigged-animated' | 'rigged-static' | 'unrigged-static' | 'empty';
  activeClip: string | null;
}

export interface ParsedGlbResult {
  gltf: GLTF;
  diagnostics: GlbDiagnostics;
}

/**
 * Peeks at raw GLB header / JSON chunk so we can detect Draco/Meshopt or invalid files
 * before GLTFLoader throws cryptic errors.
 */
function inspectRawGlbHeader(buffer: ArrayBuffer): {
  isGlb: boolean;
  isJsonGltf: boolean;
  requiredExtensions: string[];
} {
  if (buffer.byteLength < 12) {
    return { isGlb: false, isJsonGltf: false, requiredExtensions: [] };
  }
  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  // 0x46546C67 === 'glTF' in ASCII little-endian
  if (magic === 0x46546c67) {
    let requiredExtensions: string[] = [];
    try {
      if (buffer.byteLength >= 20) {
        const chunkLength = view.getUint32(12, true);
        const chunkType = view.getUint32(16, true);
        // 0x4E4F534A === 'JSON'
        if (chunkType === 0x4e4f534a && 20 + chunkLength <= buffer.byteLength) {
          const jsonBytes = new Uint8Array(buffer, 20, chunkLength);
          const jsonText = new TextDecoder().decode(jsonBytes);
          const parsed = JSON.parse(jsonText) as { extensionsRequired?: string[] };
          if (Array.isArray(parsed.extensionsRequired)) {
            requiredExtensions = parsed.extensionsRequired;
          }
        }
      }
    } catch {
      /* ignore header JSON peek errors */
    }
    return { isGlb: true, isJsonGltf: false, requiredExtensions };
  }

  // Check if UTF-8 JSON (.gltf)
  const firstByte = new Uint8Array(buffer, 0, Math.min(32, buffer.byteLength));
  const prefix = new TextDecoder().decode(firstByte).trimStart();
  if (prefix.startsWith('{')) {
    return { isGlb: false, isJsonGltf: true, requiredExtensions: [] };
  }
  return { isGlb: false, isJsonGltf: false, requiredExtensions: [] };
}

/**
 * Inspects gltf.scene, EVERY entry in gltf.scenes, skeletons, bones,
 * gltf.animations, and gltf.parser.json directly without modifying the model.
 */
export function inspectLoadedGltf(
  gltf: GLTF,
  meta: { source: 'Uploaded File' | 'Default Path'; fileName: string; fileSizeBytes: number },
): GlbDiagnostics {
  const seenMeshes = new Set<string>();
  const seenSkinned = new Set<string>();
  const seenBones = new Set<string>();
  const seenSkeletons = new Set<THREE.Skeleton>();
  const meshNameSet = new Set<string>();

  const scenesToScan: THREE.Object3D[] = [];
  if (gltf.scene) scenesToScan.push(gltf.scene);
  if (Array.isArray(gltf.scenes)) {
    gltf.scenes.forEach((s) => {
      if (s && !scenesToScan.includes(s)) scenesToScan.push(s);
    });
  }

  for (const scene of scenesToScan) {
    scene.traverse((obj) => {
      // Count THREE.SkinnedMesh separately from ordinary THREE.Mesh
      if (obj instanceof THREE.SkinnedMesh || (obj as THREE.SkinnedMesh).isSkinnedMesh) {
        if (!seenSkinned.has(obj.uuid)) {
          seenSkinned.add(obj.uuid);
          if (obj.name) meshNameSet.add(obj.name);
          const sm = obj as THREE.SkinnedMesh;
          if (sm.skeleton) {
            seenSkeletons.add(sm.skeleton);
            sm.skeleton.bones?.forEach((b) => {
              if (b?.uuid) seenBones.add(b.uuid);
            });
          }
        }
      } else if (obj instanceof THREE.Mesh || (obj as THREE.Mesh).isMesh) {
        seenMeshes.add(obj.uuid);
        if (obj.name) meshNameSet.add(obj.name);
      }

      if (obj instanceof THREE.Bone || (obj as THREE.Bone).isBone) {
        seenBones.add(obj.uuid);
      }
    });
  }

  const meshNames = Array.from(meshNameSet);
  const semanticRx = /head|helm|mask|chest|torso|arc|core|reactor|arm|hand|gauntlet|shoulder|leg|thigh|shin|knee|boot|foot/i;
  const hasSemanticPartNames = meshNames.some((n) => semanticRx.test(n));

  const regularMeshCount = seenMeshes.size;
  const skinnedMeshCount = seenSkinned.size;
  const totalMeshCount = regularMeshCount + skinnedMeshCount;
  const skeletonCount = seenSkeletons.size;
  const boneCount = seenBones.size;
  const hasSkeleton = skeletonCount > 0 || skinnedMeshCount > 0 || boneCount > 0;

  const animations = Array.isArray(gltf.animations) ? gltf.animations : [];
  const clipDetails = animations.map((clip, i) => ({
    name: clip.name?.trim() || `(unnamed clip ${i + 1})`,
    durationSec: Number(clip.duration.toFixed(3)),
    tracks: clip.tracks.length,
  }));
  const clipNames = clipDetails.map((c) => c.name);

  const supportedAnimations = (Object.keys(CLIP_MATCHERS) as SuitAnimationId[]).filter((id) =>
    clipNames.some((name) => CLIP_MATCHERS[id].test(name)),
  );

  // Inspect raw GLTF JSON via gltf.parser
  const parserJson = (gltf.parser?.json ?? {}) as {
    meshes?: unknown[];
    skins?: unknown[];
    nodes?: unknown[];
    animations?: unknown[];
    extensionsRequired?: string[];
  };

  const jsonSummary = {
    meshes: Array.isArray(parserJson.meshes) ? parserJson.meshes.length : 0,
    skins: Array.isArray(parserJson.skins) ? parserJson.skins.length : 0,
    nodes: Array.isArray(parserJson.nodes) ? parserJson.nodes.length : 0,
    animations: Array.isArray(parserJson.animations) ? parserJson.animations.length : 0,
    extensionsRequired: Array.isArray(parserJson.extensionsRequired)
      ? parserJson.extensionsRequired
      : [],
  };

  let classification: GlbDiagnostics['classification'] = 'empty';
  if (totalMeshCount === 0 && !hasSkeleton) classification = 'empty';
  else if (hasSkeleton && clipNames.length > 0) classification = 'rigged-animated';
  else if (hasSkeleton) classification = 'rigged-static';
  else classification = 'unrigged-static';

  const diagnostics: GlbDiagnostics = {
    source: meta.source,
    fileName: meta.fileName,
    fileSizeBytes: meta.fileSizeBytes,
    sceneCount: scenesToScan.length,
    regularMeshCount,
    skinnedMeshCount,
    totalMeshCount,
    meshNames,
    hasSemanticPartNames,
    hasSkeleton,
    skeletonCount,
    boneCount,
    clipNames,
    clipDetails,
    supportedAnimations,
    jsonSummary,
    classification,
    activeClip: clipNames[0] ?? null,
  };

  // Explicit, inspectable browser Developer Console diagnostics
  console.group(`[Stark Armory] GLTF Deep Diagnostics — ${meta.fileName} (${meta.source})`);
  console.log('File size (bytes):', meta.fileSizeBytes);
  console.log('Classification:', classification);
  console.log('gltf.scene:', gltf.scene);
  console.log('gltf.scenes:', gltf.scenes);
  console.log('gltf.parser:', gltf.parser);
  console.log('gltf.animations:', gltf.animations);
  console.log('Raw GLTF JSON summary:', jsonSummary);
  console.table({
    'Scenes scanned': scenesToScan.length,
    'Ordinary THREE.Mesh': regularMeshCount,
    'THREE.SkinnedMesh': skinnedMeshCount,
    'Total Meshes': totalMeshCount,
    'Skeletons': skeletonCount,
    'Skeleton Present': hasSkeleton ? 'Yes' : 'No',
    'Bones': boneCount,
    'Animation Clips': clipNames.length,
  });
  if (clipDetails.length > 0) {
    console.table(clipDetails);
  } else {
    console.info('Animation clips: None embedded in this file.');
  }
  console.groupEnd();

  return diagnostics;
}

/**
 * Parses a GLB/GLTF directly from an ArrayBuffer using Three.js GLTFLoader.parse
 * (zero blob URL caching ambiguity, real parsing error messages).
 */
export async function parseGlbFromArrayBuffer(
  buffer: ArrayBuffer,
  meta: { source: 'Uploaded File' | 'Default Path'; fileName: string },
): Promise<ParsedGlbResult> {
  const header = inspectRawGlbHeader(buffer);
  if (!header.isGlb && !header.isJsonGltf) {
    throw new Error(
      `File "${meta.fileName}" is not a valid GLB binary or GLTF JSON file (missing glTF header).`,
    );
  }

  if (header.requiredExtensions.includes('KHR_draco_mesh_compression')) {
    throw new Error(
      `Model "${meta.fileName}" requires KHR_draco_mesh_compression (Draco decoder is not bundled). Re-export the GLB in Blender without Draco compression, or configure a Draco decoder.`,
    );
  }

  if (header.requiredExtensions.includes('EXT_meshopt_compression')) {
    throw new Error(
      `Model "${meta.fileName}" requires EXT_meshopt_compression (Meshopt decoder is not bundled). Re-export uncompressed GLB.`,
    );
  }

  const loader = new GLTFLoader();

  const gltf = await new Promise<GLTF>((resolve, reject) => {
    try {
      loader.parse(
        buffer,
        '',
        (result) => resolve(result),
        (err) => {
          const message =
            err instanceof Error
              ? err.message
              : typeof err === 'string'
                ? err
                : `GLTFLoader failed to parse "${meta.fileName}".`;
          reject(new Error(message));
        },
      );
    } catch (syncErr) {
      const message =
        syncErr instanceof Error ? syncErr.message : `Unexpected error parsing "${meta.fileName}".`;
      reject(new Error(message));
    }
  });

  const diagnostics = inspectLoadedGltf(gltf, {
    source: meta.source,
    fileName: meta.fileName,
    fileSizeBytes: buffer.byteLength,
  });

  return { gltf, diagnostics };
}

/**
 * Safely disposes geometries, materials, and embedded textures on a Three.js Object3D tree
 * so replacing uploaded GLB models never leaks GPU memory.
 */
export function disposeObject3D(root: THREE.Object3D | null | undefined) {
  if (!root) return;
  const disposedTextures = new Set<THREE.Texture>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeometries = new Set<THREE.BufferGeometry>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      disposedGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of list) {
        if (disposedMaterials.has(mat)) continue;
        disposedMaterials.add(mat);
        for (const value of Object.values(mat)) {
          if (value && (value as THREE.Texture).isTexture && !disposedTextures.has(value as THREE.Texture)) {
            disposedTextures.add(value as THREE.Texture);
            (value as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

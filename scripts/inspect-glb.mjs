import fs from 'node:fs';
import path from 'node:path';

const targetPath = process.argv[2] ?? path.resolve('public/models/iron-man.glb');

console.log('======================================================');
console.log('  STARK ARMORY — GLB BINARY & STRUCTURE DIAGNOSTIC');
console.log('======================================================');
console.log('File path:', targetPath);

if (!fs.existsSync(targetPath)) {
  console.error('ERROR: File does not exist at', targetPath);
  process.exit(1);
}

const stats = fs.statSync(targetPath);
const buffer = fs.readFileSync(targetPath);
console.log(`File size: ${stats.size.toLocaleString()} bytes (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`);

if (buffer.byteLength < 12) {
  console.error('1. Valid GLB: NO (file smaller than 12-byte GLB header)');
  process.exit(1);
}

const magic = buffer.readUInt32LE(0);
const magicAscii = buffer.subarray(0, 4).toString('ascii');
const version = buffer.readUInt32LE(4);
const declaredLength = buffer.readUInt32LE(8);
const isValidMagic = magic === 0x46546c67; // 'glTF'
const lengthMatches = declaredLength === buffer.byteLength;

console.log(`1. Valid GLB header: ${isValidMagic ? 'YES' : 'NO'} (magic="${magicAscii}", version=${version}, declaredLength=${declaredLength.toLocaleString()}, actualLength=${buffer.byteLength.toLocaleString()}, lengthMatch=${lengthMatches ? 'YES' : 'NO'})`);

if (!isValidMagic) {
  console.error('File is not a valid GLB binary.');
  process.exit(1);
}

// Parse GLB chunks
let offset = 12;
let jsonChunkText = null;
let binChunkLength = 0;
let chunkCount = 0;

while (offset + 8 <= buffer.byteLength) {
  const chunkLen = buffer.readUInt32LE(offset);
  const chunkType = buffer.readUInt32LE(offset + 4);
  const chunkTypeAscii = buffer.subarray(offset + 4, offset + 8).toString('ascii');
  offset += 8;
  chunkCount += 1;

  if (offset + chunkLen > buffer.byteLength) {
    console.warn(`WARNING: Chunk ${chunkCount} (${chunkTypeAscii}) exceeds file bounds.`);
    break;
  }

  if (chunkType === 0x4e4f534a) {
    jsonChunkText = buffer.subarray(offset, offset + chunkLen).toString('utf8');
  } else if (chunkType === 0x004e4942) {
    binChunkLength = chunkLen;
  }
  offset += chunkLen;
}

console.log(`Chunks parsed: ${chunkCount} (BIN chunk size: ${binChunkLength.toLocaleString()} bytes)`);

if (!jsonChunkText) {
  console.error('ERROR: No JSON chunk found inside GLB.');
  process.exit(1);
}

let json;
try {
  json = JSON.parse(jsonChunkText);
} catch (err) {
  console.error('ERROR: Failed to parse JSON chunk:', err.message);
  process.exit(1);
}

const scenes = Array.isArray(json.scenes) ? json.scenes : [];
const nodes = Array.isArray(json.nodes) ? json.nodes : [];
const meshes = Array.isArray(json.meshes) ? json.meshes : [];
const skins = Array.isArray(json.skins) ? json.skins : [];
const animations = Array.isArray(json.animations) ? json.animations : [];
const materials = Array.isArray(json.materials) ? json.materials : [];
const textures = Array.isArray(json.textures) ? json.textures : [];
const images = Array.isArray(json.images) ? json.images : [];
const accessors = Array.isArray(json.accessors) ? json.accessors : [];
const extensionsUsed = Array.isArray(json.extensionsUsed) ? json.extensionsUsed : [];
const extensionsRequired = Array.isArray(json.extensionsRequired) ? json.extensionsRequired : [];

// Count mesh instances, skinned mesh instances, and total primitives
let meshNodeCount = 0;
let skinnedMeshNodeCount = 0;
const meshDefsWithSkin = new Set();
const allBoneNodeIndices = new Set();
const skeletonRoots = new Set();

for (const node of nodes) {
  if (typeof node.mesh === 'number') {
    meshNodeCount += 1;
    if (typeof node.skin === 'number') {
      skinnedMeshNodeCount += 1;
      meshDefsWithSkin.add(node.mesh);
    }
  }
}

for (const skin of skins) {
  if (typeof skin.skeleton === 'number') {
    skeletonRoots.add(skin.skeleton);
  }
  if (Array.isArray(skin.joints)) {
    for (const j of skin.joints) {
      allBoneNodeIndices.add(j);
    }
  }
}

// Also count any primitive attributes carrying JOINTS_0 / WEIGHTS_0
let primitivesCount = 0;
let primitivesWithJoints = 0;
let totalTriangles = 0;
for (const mesh of meshes) {
  const prims = Array.isArray(mesh.primitives) ? mesh.primitives : [];
  for (const p of prims) {
    primitivesCount += 1;
    if (p.attributes && ('JOINTS_0' in p.attributes || 'WEIGHTS_0' in p.attributes)) {
      primitivesWithJoints += 1;
    }
    if (typeof p.indices === 'number' && accessors[p.indices]) {
      totalTriangles += Math.floor((accessors[p.indices].count ?? 0) / 3);
    }
  }
}

console.log('\n--- GEOMETRY & RIG REPORT ---');
console.log(`Generator: ${json.asset?.generator ?? 'Unknown'} | glTF version: ${json.asset?.version ?? 'Unknown'}`);
console.log(`Scenes: ${scenes.length} (default scene index: ${json.scene ?? 'none'})`);
console.log(`Nodes: ${nodes.length}`);
console.log(`2. Mesh definitions (json.meshes): ${meshes.length}`);
console.log(`   Mesh node instances in scene graph: ${meshNodeCount}`);
console.log(`   Mesh primitives: ${primitivesCount} (approx triangles: ${totalTriangles.toLocaleString()})`);
console.log(`3. Skinned mesh node instances (node.skin defined): ${skinnedMeshNodeCount}`);
console.log(`   Unique mesh defs referencing a skin: ${meshDefsWithSkin.size}`);
console.log(`   Primitives with JOINTS_0/WEIGHTS_0 attributes: ${primitivesWithJoints}`);
console.log(`4. Skeletons / Skins (json.skins): ${skins.length}`);
console.log(`5. Bones / Unique joints across all skins: ${allBoneNodeIndices.size}`);

if (skins.length > 0) {
  console.log('   Skin details:');
  skins.forEach((s, i) => {
    const skelName = typeof s.skeleton === 'number' ? nodes[s.skeleton]?.name ?? `node_${s.skeleton}` : 'unspecified';
    console.log(`     - Skin [${i}] name="${s.name ?? '(unnamed)'}", joints=${s.joints?.length ?? 0}, root="${skelName}"`);
  });
}

if (allBoneNodeIndices.size > 0) {
  const sampleBones = Array.from(allBoneNodeIndices)
    .slice(0, 15)
    .map((idx) => nodes[idx]?.name ?? `node_${idx}`);
  console.log(`   Sample bone names (${Math.min(15, allBoneNodeIndices.size)} of ${allBoneNodeIndices.size}): ${sampleBones.join(', ')}`);
}

console.log('\n--- ANIMATION CLIPS ---');
console.log(`6. Animation clips count: ${animations.length}`);
if (animations.length === 0) {
  console.log('   Animation names: NONE');
} else {
  animations.forEach((anim, i) => {
    const channels = Array.isArray(anim.channels) ? anim.channels.length : 0;
    const samplers = Array.isArray(anim.samplers) ? anim.samplers : [];
    let maxDur = 0;
    for (const samp of samplers) {
      const acc = accessors[samp.input];
      if (acc && Array.isArray(acc.max) && typeof acc.max[0] === 'number') {
        maxDur = Math.max(maxDur, acc.max[0]);
      }
    }
    console.log(`   - [${i}] "${anim.name ?? '(unnamed)'}" | channels=${channels}, samplers=${samplers.length}, duration≈${maxDur.toFixed(3)}s`);
  });
}

console.log('\n--- MATERIALS, TEXTURES & EXTENSIONS ---');
console.log(`7. Materials present: ${materials.length > 0 ? 'YES' : 'NO'} (count: ${materials.length})`);
console.log(`   Textures present: ${textures.length > 0 ? 'YES' : 'NO'} (count: ${textures.length})`);
console.log(`   Images present: ${images.length > 0 ? 'YES' : 'NO'} (count: ${images.length})`);
if (materials.length > 0) {
  const sampleMats = materials.slice(0, 10).map((m) => m.name ?? '(unnamed)');
  console.log(`   Sample material names: ${sampleMats.join(', ')}`);
}
if (images.length > 0) {
  images.slice(0, 10).forEach((img, i) => {
    const sourceInfo = img.bufferView !== undefined ? 'embedded bufferView' : img.uri ?? 'unknown';
    console.log(`   - Image [${i}] name="${img.name ?? '(unnamed)'}", mime="${img.mimeType ?? 'unknown'}", source=${sourceInfo}`);
  });
}

console.log(`Extensions used: ${extensionsUsed.length > 0 ? extensionsUsed.join(', ') : 'None'}`);
console.log(`Extensions REQUIRED: ${extensionsRequired.length > 0 ? extensionsRequired.join(', ') : 'None'}`);

console.log('\n--- SAMPLE MESH NAMES (first 15) ---');
console.log(meshes.slice(0, 15).map((m, i) => `[${i}] ${m.name ?? '(unnamed)'}`).join(' | ') || 'None');

console.log('\n--- SUMMARY VERDICT ---');
if (skins.length > 0 || allBoneNodeIndices.size > 0 || skinnedMeshNodeCount > 0) {
  if (animations.length > 0) {
    console.log('VERDICT: RIGGED & ANIMATED GLB MODEL');
  } else {
    console.log('VERDICT: RIGGED STATIC GLB MODEL (has skeleton/bones, no embedded animation clips)');
  }
} else if (meshes.length > 0) {
  console.log('VERDICT: UNRIGGED STATIC GLB MODEL (has meshes, NO skeleton/skins/bones/animations)');
} else {
  console.log('VERDICT: EMPTY GLB (0 meshes)');
}
console.log('======================================================');

import * as THREE from 'three';

export function geometryToBinaryStl(geometry: THREE.BufferGeometry): ArrayBuffer {
  const indexed = geometry.index ? geometry : geometry.toNonIndexed();
  const nonIndexed = indexed.toNonIndexed();
  const positions = nonIndexed.attributes.position.array as Float32Array;

  const faceCount = positions.length / 9;
  const buffer = new ArrayBuffer(84 + faceCount * 50);
  const view = new DataView(buffer);

  view.setUint32(80, faceCount, true);

  let offset = 84;
  const normal = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const v3 = new THREE.Vector3();

  for (let i = 0; i < positions.length; i += 9) {
    v1.set(positions[i], positions[i + 1], positions[i + 2]);
    v2.set(positions[i + 3], positions[i + 4], positions[i + 5]);
    v3.set(positions[i + 6], positions[i + 7], positions[i + 8]);
    normal.copy(v2).sub(v1).cross(v3.clone().sub(v1)).normalize();

    [normal.x, normal.y, normal.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z].forEach((n) => {
      view.setFloat32(offset, n, true);
      offset += 4;
    });

    view.setUint16(offset, 0, true);
    offset += 2;
  }

  return buffer;
}

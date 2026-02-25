import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface LampViewerProps {
  vertices: Float32Array | null;
  indices: Uint32Array | null;
  xray: boolean;
  explode: number;
}

export function LampViewer({ vertices, indices, xray, explode }: LampViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const frameRef = useRef<number | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const innerMeshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f1115');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 3000);
    camera.position.set(180, 160, 220);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(3, 5, 4);
    scene.add(key);

    const grid = new THREE.GridHelper(400, 20, 0x334455, 0x223344);
    grid.position.y = -85;
    scene.add(grid);

    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      if (!mount || !cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = mount.clientWidth / mount.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(mount.clientWidth, mount.clientHeight);
    };

    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      controls.dispose();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (meshRef.current) {
      scene.remove(meshRef.current);
      meshRef.current.geometry.dispose();
      (meshRef.current.material as THREE.Material).dispose();
      meshRef.current = null;
    }

    if (innerMeshRef.current) {
      scene.remove(innerMeshRef.current);
      innerMeshRef.current.geometry.dispose();
      (innerMeshRef.current.material as THREE.Material).dispose();
      innerMeshRef.current = null;
    }

    if (!vertices || !indices) return;

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      color: '#67b4ff',
      metalness: 0.1,
      roughness: 0.55,
      transparent: xray,
      opacity: xray ? 0.3 : 1,
      side: THREE.DoubleSide,
    });

    const innerMaterial = new THREE.MeshStandardMaterial({
      color: '#b5d8ff',
      wireframe: xray,
      transparent: true,
      opacity: xray ? 0.45 : 0,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    const inner = new THREE.Mesh(geometry.clone(), innerMaterial);

    mesh.position.y = -85 + explode * 2;
    inner.position.y = -85 - explode * 2;
    inner.scale.setScalar(1 - explode * 0.02);

    meshRef.current = mesh;
    innerMeshRef.current = inner;

    scene.add(mesh);
    scene.add(inner);
  }, [vertices, indices, xray, explode]);

  return <div className="viewer-root" ref={mountRef} />;
}

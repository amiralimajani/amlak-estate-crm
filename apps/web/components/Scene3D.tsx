'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Scene3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0e0e0e, 8, 22);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 2, 9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(5, 8, 5);
    scene.add(dir);
    const point = new THREE.PointLight(0xb89b69, 1.5, 20);
    point.position.set(-4, 3, 4);
    scene.add(point);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.5;
    scene.add(ground);

    // Buildings (3D boxes)
    const buildingMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.7, metalness: 0.2 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xb89b69, emissive: 0x9a7f52, emissiveIntensity: 0.4 });
    const buildings: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const w = 0.6 + Math.random() * 1.2;
      const h = 1.5 + Math.random() * 3.5;
      const d = 0.6 + Math.random() * 1.2;
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = Math.random() > 0.75 ? accentMat : buildingMat;
      const mesh = new THREE.Mesh(geo, mat);
      const x = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 14 - 4;
      mesh.position.set(x, h / 2 - 1.5, z);
      scene.add(mesh);
      buildings.push(mesh);
    }

    // Floating 3D "property cards" (planes with glow)
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);
    const cardGeo = new THREE.PlaneGeometry(1.6, 1.0);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xb89b69,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      });
      const card = new THREE.Mesh(cardGeo, mat);
      const angle = (i / 6) * Math.PI * 2;
      card.position.set(Math.cos(angle) * 4, 1.5 + Math.sin(i) * 0.5, Math.sin(angle) * 4);
      card.lookAt(0, 1.5, 0);
      cardGroup.add(card);
    }

    // Particles
    const particleCount = 400;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0xd4b98a, size: 0.05, transparent: true, opacity: 0.7 });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Mouse interaction
    const mouse = { x: 0, y: 0 };
    const onMove = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    mount.addEventListener('mousemove', onMove);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      particles.rotation.y = t * 0.05;
      cardGroup.rotation.y = t * 0.15;
      buildings.forEach((b, i) => {
        b.position.y = (b.geometry as THREE.BoxGeometry).parameters.height / 2 - 1.5 + Math.sin(t * 0.5 + i) * 0.05;
      });
      camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.05;
      camera.position.y += (2 + mouse.y * 1 - camera.position.y) * 0.05;
      camera.lookAt(0, 1, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      mount.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" />;
}

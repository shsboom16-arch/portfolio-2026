// 3D chrome s7s mark for the hero: the seven blocks of the logo fly in and
// lock together, then follow the pointer and drift apart as you scroll away.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = document.getElementById('mark3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The seven polygons of the s7s mark (SVG units, viewBox 0 207 2988 2986)
const BLOCKS = [
    [480, 207, 2349, 207, 2349, 653, 480, 653],
    [2349, 653, 2980, 653, 999, 2634, 368, 2634],
    [0, 207, 368, 207, 368, 1498, 0, 1498],
    [368, 1498, 1362, 1498, 915, 1945, 368, 1945],
    [2277, 1498, 2619, 1498, 2619, 1945, 1830, 1945],
    [2619, 1945, 2988, 1945, 2988, 2746, 2619, 2746],
    [0, 2746, 2619, 2746, 2619, 3193, 0, 3193],
];
const CX = 1494, CY = 1700, S = 1 / 1500;

function start() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf5f5f3, metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1 });
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 4, 5);
    scene.add(key);

    const group = new THREE.Group();
    scene.add(group);
    const pieces = BLOCKS.map((p, i) => {
        const shape = new THREE.Shape();
        for (let k = 0; k < p.length; k += 2) {
            const x = (p[k] - CX) * S, y = -(p[k + 1] - CY) * S;
            k ? shape.lineTo(x, y) : shape.moveTo(x, y);
        }
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3 });
        geo.translate(0, 0, -0.16);
        geo.computeBoundingBox();
        const c = new THREE.Vector3();
        geo.boundingBox.getCenter(c);
        geo.translate(-c.x, -c.y, -c.z);
        const mesh = new THREE.Mesh(geo, chrome);
        mesh.position.copy(c);
        group.add(mesh);
        return { mesh, home: c.clone(), dir: c.clone().setZ(0).normalize().add(new THREE.Vector3(0, 0, (i % 2 ? 1 : -1) * 0.6)), from: null, rot: null, delay: i * 0.09 };
    });

    let t0 = performance.now();
    function scatter() {
        t0 = performance.now();
        pieces.forEach(p => {
            p.from = p.home.clone().add(new THREE.Vector3((Math.random() - .5) * 7, (Math.random() - .5) * 5, 2 + Math.random() * 3));
            p.rot = new THREE.Euler((Math.random() - .5) * 4, (Math.random() - .5) * 4, (Math.random() - .5) * 2);
        });
    }
    if (!reduce) scatter();

    function size() {
        const w = box.clientWidth, h = box.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    size();
    addEventListener('resize', size);

    // pointer + scroll
    let px = 0, py = 0, rx = 0, ry = 0;
    addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    box.addEventListener('click', () => { if (!reduce) scatter(); });
    const hero = box.closest('section');

    let visible = true;
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(box);

    const ease = t => 1 - Math.pow(1 - t, 3);
    function frame(now) {
        if (visible) {
            const T = (now - t0) / 1000;
            const r = hero.getBoundingClientRect();
            const sp = Math.min(1, Math.max(0, -r.top / (r.height * .8)));
            pieces.forEach(p => {
                const k = p.from ? ease(Math.min(1, Math.max(0, (T - p.delay) / 1.4))) : 1;
                const base = p.from ? p.from.clone().lerp(p.home, k) : p.home.clone();
                base.addScaledVector(p.dir, sp * 1.6);
                p.mesh.position.copy(base);
                if (p.rot) p.mesh.rotation.set(p.rot.x * (1 - k), p.rot.y * (1 - k) + sp * .6, p.rot.z * (1 - k));
            });
            rx += (py * .35 - rx) * .06;
            ry += (px * .6 - ry) * .06;
            const idle = reduce ? 0 : now / 1000;
            group.rotation.set(rx + Math.sin(idle * .8) * .05, ry + Math.sin(idle * .5) * .12 + sp * .8, 0);
            group.position.y = reduce ? 0 : Math.sin(idle * 1.1) * .06;
            key.position.x = 3 + px * 3;
            renderer.render(scene, camera);
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    box.classList.add('ready');
}

try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (box && gl) start();
} catch (e) {
    // keep the flat SVG mark
}

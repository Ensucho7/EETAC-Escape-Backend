// Portada 3D: la porta del logo (entreoberta) i les sis formes de les assignatures.
// Mentre fas scroll, la porta s'obre, la càmera hi entra i les formes s'escampen.
// Si no hi ha WebGL o no es pot carregar Three.js, es queda el logo en SVG.
import * as THREE from "three";

const stage = document.getElementById("stage");
const canvas = document.getElementById("scene");
const tip = document.getElementById("shapeTip");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const css = getComputedStyle(document.documentElement);
const C = {
    accent: new THREE.Color(css.getPropertyValue("--accent").trim() || "#0b84ff"),
    accentStrong: new THREE.Color(css.getPropertyValue("--accent-strong").trim() || "#0066d6"),
    ink: new THREE.Color(css.getPropertyValue("--ink").trim() || "#0d1117"),
    white: new THREE.Color("#ffffff"),
    paper: new THREE.Color("#f4f7fb")
};

function webglOk() {
    try { return !!(canvas.getContext("webgl2") || canvas.getContext("webgl")); } catch { return false; }
}

if (webglOk()) init();

function init() {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);

    // Llums: suaus, com un dia ennuvolat, i una ombra definida per a l'aire "joc"
    scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe6ef, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-4, 8, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -6;
    sun.shadow.radius = 4;
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    // Contorn gruixut "de dibuix": una còpia per darrere, una mica més gran, en negre
    const inkMat = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
    const outline = (geo, scale = 1.07) => {
        const m = new THREE.Mesh(geo, inkMat);
        m.scale.setScalar(scale);
        return m;
    };
    const boxWithOutline = (w, h, d, mat, t = .07) => {
        const g = new THREE.Group();
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.castShadow = true; mesh.receiveShadow = true;
        g.add(mesh);
        if (t > 0) g.add(new THREE.Mesh(new THREE.BoxGeometry(w + t, h + t, d + t), inkMat));
        return g;
    };
    const flat = color => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, flatShading: true });

    /* ---------- La porta ---------- */
    const DW = 1.6, DH = 2.8, DD = .12, POST = .2;
    const door = new THREE.Group();
    world.add(door);

    // Interior: llum que surt de l'altra banda (degradat blanc → blau pàl·lid)
    const glowTex = (() => {
        const c = document.createElement("canvas"); c.width = c.height = 256;
        const g = c.getContext("2d");
        const grd = g.createRadialGradient(128, 150, 10, 128, 128, 180);
        grd.addColorStop(0, "#ffffff"); grd.addColorStop(.55, "#eaf4ff"); grd.addColorStop(1, "#bcdcff");
        g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    // Passadís de llum darrere la porta (caixa oberta pel davant: només es veuen les cares interiors)
    const TW = DW + .3, TD = 2.2;
    const wall = new THREE.MeshBasicMaterial({ color: 0xe3efff, side: THREE.BackSide });
    const floorIn = new THREE.MeshBasicMaterial({ color: 0xcfe3fb, side: THREE.BackSide });
    const back = new THREE.MeshBasicMaterial({ map: glowTex, side: THREE.BackSide });
    const tunnel = new THREE.Mesh(new THREE.BoxGeometry(TW, DH + .2, TD), [wall, wall, wall, floorIn, wall, back]);
    tunnel.position.set(0, (DH + .2) / 2 - .05, -TD / 2 + .02);
    door.add(tunnel);

    // Marc
    const frameMat = flat(C.ink);
    const postL = boxWithOutline(POST, DH + POST, .42, frameMat, .0); postL.position.set(-DW / 2 - POST / 2, (DH + POST) / 2, 0);
    const postR = boxWithOutline(POST, DH + POST, .42, frameMat, .0); postR.position.set(DW / 2 + POST / 2, (DH + POST) / 2, 0);
    const lintel = boxWithOutline(DW + POST * 2, POST, .42, frameMat, .0); lintel.position.set(0, DH + POST / 2, 0);
    door.add(postL, postR, lintel);

    // Fulla de la porta, amb la frontissa a l'esquerra
    const hinge = new THREE.Group();
    hinge.position.set(-DW / 2, 0, -.06);
    door.add(hinge);
    const leaf = boxWithOutline(DW - .04, DH - .04, DD, flat(C.accent));
    leaf.position.set(DW / 2, DH / 2, 0);
    hinge.add(leaf);
    // Forat del pany (blanc), a les dues cares
    const keyMat = new THREE.MeshBasicMaterial({ color: C.white });
    const keyShape = new THREE.Shape();
    keyShape.absarc(0, 0, .12, 0, Math.PI * 2);
    const keyBody = new THREE.Shape([new THREE.Vector2(-.06, -.05), new THREE.Vector2(.06, -.05), new THREE.Vector2(.09, -.38), new THREE.Vector2(-.09, -.38)]);
    for (const side of [1, -1]) {
        const k = new THREE.Group();
        k.add(new THREE.Mesh(new THREE.ShapeGeometry(keyShape, 24), keyMat), new THREE.Mesh(new THREE.ShapeGeometry(keyBody), keyMat));
        k.position.set(DW / 2, DH * .6, side * (DD / 2 + .004));
        if (side < 0) k.rotation.y = Math.PI;
        hinge.add(k);
    }
    // Pom
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), flat(C.white));
    knob.position.set(DW - .22, DH * .47, DD / 2 + .06);
    hinge.add(knob);

    // Terra: línia negra com al logo, ombres i la taca de llum que entra
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .07 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    world.add(ground);
    const floorLine = new THREE.Mesh(new THREE.BoxGeometry(4.6, .08, .5), flat(C.ink));
    floorLine.position.set(0, -.04, .05);
    door.add(floorLine);
    const spillShape = new THREE.Shape([new THREE.Vector2(-DW / 2, 0), new THREE.Vector2(DW / 2, 0), new THREE.Vector2(DW * 1.1, 3.4), new THREE.Vector2(-DW * 1.3, 3.4)]);
    const spillMat = new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0, depthWrite: false });
    const spill = new THREE.Mesh(new THREE.ShapeGeometry(spillShape), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0, .005, .3);
    door.add(spill);

    // Partícules de pols dins el raig de llum (quadradets, estil píxel)
    const N = 90, dust = new Float32Array(N * 3), seeds = [];
    for (let i = 0; i < N; i++) {
        seeds.push({ x: (Math.random() - .5) * DW * 1.6, y: Math.random() * DH, z: .3 + Math.random() * 2.4, s: .2 + Math.random() * .6 });
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
    const dustMat = new THREE.PointsMaterial({ color: C.accent, size: .045, transparent: true, opacity: 0, depthWrite: false });
    door.add(new THREE.Points(dustGeo, dustMat));

    /* ---------- Les sis formes ---------- */
    const star = (() => {
        const s = new THREE.Shape();
        for (let i = 0; i < 10; i++) {
            const r = i % 2 ? .2 : .46, a = Math.PI / 2 + i * Math.PI / 5;
            const p = [Math.cos(a) * r, Math.sin(a) * r];
            i ? s.lineTo(...p) : s.moveTo(...p);
        }
        s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: false });
        g.center();
        return g;
    })();
    const defs = [
        { code: "MV", geo: new THREE.SphereGeometry(.38, 20, 14), color: C.accent, pos: [-2.4, 2.7, .6] },
        { code: "CESA", geo: new THREE.ConeGeometry(.48, .8, 3), color: C.white, pos: [2.3, 3.1, -.3] },
        { code: "INFO", geo: new THREE.BoxGeometry(.62, .62, .62), color: C.white, pos: [-2.7, .95, 1.1] },
        { code: "ERM", geo: new THREE.OctahedronGeometry(.46), color: C.accent, pos: [2.6, 1.35, .9] },
        { code: "ER", geo: new THREE.CylinderGeometry(.42, .42, .42, 5), color: C.paper, pos: [-1.3, 3.8, -.6] },
        { code: "EG", geo: star, color: C.accent, pos: [1.35, .55, 1.7] }
    ];
    const names = { MV: "Mecànica de vol", CESA: "CESA", INFO: "Informàtica", ERM: "Estructures", ER: "Emissors i receptors", EG: "Expressió gràfica" };
    const shapes = defs.map((d, i) => {
        const g = new THREE.Group();
        const mesh = new THREE.Mesh(d.geo, flat(d.color));
        mesh.castShadow = true;
        mesh.userData.index = i;
        g.add(mesh, outline(d.geo, d.code === "EG" ? 1.1 : 1.08));
        g.userData = { ...d, base: new THREE.Vector3(...d.pos), phase: i * 1.7, spin: new THREE.Vector3(.3 + i * .05, .5 - i * .04, .1), hover: 0, jump: 0, mesh };
        g.position.copy(g.userData.base);
        g.rotation.set(i, i * .6, 0);
        door.add(g);
        return g;
    });
    const pickables = shapes.map(s => s.userData.mesh);

    /* ---------- Mida i enquadrament ---------- */
    let narrow = false;
    function resize() {
        const w = stage.clientWidth, h = stage.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        narrow = w <= 980 || camera.aspect < 1.05;
        camera.updateProjectionMatrix();
        // A l'escriptori la porta va a la dreta (el text és a l'esquerra); al mòbil, a dalt al mig
        door.position.set(narrow ? 0 : Math.min(2.6, 1.2 + (camera.aspect - 1) * 1.6), narrow ? 1.35 : 0, 0);
        door.scale.setScalar(narrow ? .62 : 1);
    }
    resize();
    addEventListener("resize", resize);

    /* ---------- Interacció ---------- */
    const pointer = new THREE.Vector2(9, 9), smooth = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    let hovered = null;
    stage.parentElement.addEventListener("pointermove", e => {
        const r = stage.getBoundingClientRect();
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    });
    stage.parentElement.addEventListener("pointerleave", () => pointer.set(9, 9));
    stage.parentElement.addEventListener("click", e => {
        if (e.target.closest("a, button")) return;
        if (hovered) hovered.userData.jump = 1;
    });

    /* ---------- Bucle ---------- */
    const clock = new THREE.Clock();
    let running = false, open = 0, elapsed = 0;
    const tmp = new THREE.Vector3();

    function frame() {
        if (!running) return;
        requestAnimationFrame(frame);
        const dt = Math.min(clock.getDelta(), .05);
        elapsed += dt;
        const t = reduce ? 0 : elapsed;
        const p = window.heroProgress || 0;

        // Porta: comença entreoberta i s'obre amb l'scroll (amb una mica d'inèrcia)
        const target = .32 + p * 1.18;
        open += (target - open) * (reduce ? 1 : .12);
        hinge.rotation.y = open;
        const lit = Math.min(1, Math.max(0, (open - .2) / 1.2));
        spillMat.opacity = .05 + lit * .12;
        dustMat.opacity = lit * .8;

        // Pols flotant dins el raig
        for (let i = 0; i < N; i++) {
            const s = seeds[i];
            dust[i * 3] = s.x + Math.sin(t * s.s + i) * .08;
            dust[i * 3 + 1] = (s.y + t * s.s * .18) % DH;
            dust[i * 3 + 2] = s.z;
        }
        dustGeo.attributes.position.needsUpdate = true;

        // Càmera: paral·laxi amb el ratolí i entrada cap a la porta amb l'scroll
        smooth.lerp(pointer.x > 5 ? new THREE.Vector2() : pointer, .05);
        const ease = p * p * (3 - 2 * p);
        const dist = (narrow ? 13 : 10.5) - ease * (narrow ? 12.2 : 9.6);
        const doorX = door.position.x;
        // Al mòbil el text ocupa la meitat de baix: mirem més avall perquè la porta quedi a dalt
        const lookY = narrow ? -.05 + ease * 2.25 : 1.55 - ease * .1;
        camera.position.set(
            doorX * ease + (narrow ? 0 : -.4) * (1 - ease) + smooth.x * .7 * (1 - ease),
            (narrow ? 1.1 + ease * .9 : 1.9 - ease * .5) + smooth.y * .4 * (1 - ease),
            dist
        );
        camera.lookAt(doorX * (narrow ? 1 : .45 + ease * .55), lookY, 0);

        // Formes: suren, giren i s'escampen quan la porta s'obre
        ray.setFromCamera(pointer, camera);
        const hit = pointer.x < 5 ? ray.intersectObjects(pickables, false)[0] : null;
        const nowHovered = hit ? shapes[hit.object.userData.index] : null;
        if (nowHovered !== hovered) {
            hovered = nowHovered;
            document.body.style.cursor = hovered ? "pointer" : "";
            tip.classList.toggle("show", !!hovered);
            if (hovered) tip.textContent = `${hovered.userData.code} · ${names[hovered.userData.code]}`;
        }
        shapes.forEach((s, i) => {
            const u = s.userData;
            u.hover += ((s === hovered ? 1 : 0) - u.hover) * .15;
            u.jump = Math.max(0, u.jump - dt * 1.6);
            const hop = Math.sin(u.jump * Math.PI) * .6;
            const spread = 1 + ease * 1.4;
            s.position.set(
                u.base.x * spread,
                u.base.y * (1 + ease * .5) + Math.sin(t * .9 + u.phase) * .12 + hop,
                u.base.z + ease * 1.5
            );
            const k = 1 + u.hover * .3;
            s.scale.setScalar(k);
            const speed = 1 + u.hover * 4 + u.jump * 10;
            s.rotation.x += u.spin.x * dt * speed * (reduce ? 0 : 1);
            s.rotation.y += u.spin.y * dt * speed * (reduce ? 0 : 1);
        });
        if (hovered) {
            hovered.getWorldPosition(tmp).project(camera);
            const r = stage.getBoundingClientRect();
            tip.style.left = `${(tmp.x * .5 + .5) * r.width}px`;
            tip.style.top = `${(-tmp.y * .5 + .5) * r.height - 18}px`;
        }

        renderer.render(scene, camera);
    }

    // Només es dibuixa mentre la portada és visible
    new IntersectionObserver(([e]) => {
        const vis = e.isIntersecting;
        if (vis && !running) { running = true; clock.getDelta(); frame(); }
        if (!vis) { running = false; document.body.style.cursor = ""; tip.classList.remove("show"); }
    }).observe(document.getElementById("hero"));

    renderer.render(scene, camera);
    requestAnimationFrame(() => stage.classList.add("ready"));
}

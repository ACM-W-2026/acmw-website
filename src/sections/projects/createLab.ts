import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CSS3DObject, CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";
import { journeySegment, LAB_PROJECTS } from "./labData";

type Pose = { position: THREE.Vector3; target: THREE.Vector3 };

export function createLab(host: HTMLElement, source: HTMLElement, onStation: (index: number) => void) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#0D131C", 20, 48);
  const cssScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 80);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.6;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Only the camera moves. The light and shadow casters stay in world space.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const css = new CSS3DRenderer();
  css.domElement.className = "lab-css-scene";
  host.append(renderer.domElement, css.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.zIndex = "1";
  renderer.domElement.style.pointerEvents = "none";
  scene.add(new THREE.HemisphereLight(0xe1e9fa, 0x33405a, 3.1));
  const key = new THREE.DirectionalLight(0xffe5c5, 3.5);
  key.position.set(-5, 7, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 40 });
  key.shadow.bias = -0.001;
  scene.add(key);
  const fill = new THREE.PointLight(0x1595d0, 35, 18); fill.position.set(5, 5, -5); scene.add(fill);
  const pinkFill = new THREE.PointLight(0xed247a, 22, 20); pinkFill.position.set(-7, 5, 4); scene.add(pinkFill);
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const material = (color: string, metalness = 0) => {
    const id = `${color}-${metalness}`;
    if (!materials.has(id)) materials.set(id, new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness }));
    return materials.get(id)!;
  };
  const box = (parent: THREE.Object3D, size: number[], pos: number[], color: string, radius = 0.04) => {
    const geometry = radius ? new RoundedBoxGeometry(size[0], size[1], size[2], 2, radius) : new THREE.BoxGeometry(...size as [number, number, number]);
    const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(geometry, material(color));
    mesh.position.set(...pos as [number, number, number]); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const cylinder = (parent: THREE.Object3D, radius: number, height: number, pos: number[], color: string) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 16), material(color, 0.3));
    mesh.position.set(...pos as [number, number, number]); mesh.castShadow = true; parent.add(mesh); return mesh;
  };
  const glow = (parent: THREE.Object3D, size: number[], pos: number[], color: string) => {
    const mesh = box(parent, size, pos, color, 0.005);
    mesh.material = new THREE.MeshBasicMaterial({ color }); return mesh;
  };

  // Architectural shell: a deliberately open camera aisle, not a navigable game level.
  box(scene, [25, 0.25, 26], [0, -0.17, -1], "#252c3c");
  const wallpaperCanvas = document.createElement("canvas");
  wallpaperCanvas.width = wallpaperCanvas.height = 512;
  const paint = wallpaperCanvas.getContext("2d")!;
  paint.fillStyle = "#1c263d"; paint.fillRect(0, 0, 512, 512);
  for (let y = -128; y < 640; y += 128) for (let x = -128; x < 640; x += 128) {
    paint.lineWidth = 2;
    paint.strokeStyle = (x + y) % 256 === 0 ? "#24476a" : "#49304f";
    paint.beginPath(); paint.moveTo(x, y + 64); paint.lineTo(x + 64, y); paint.lineTo(x + 128, y + 64); paint.lineTo(x + 64, y + 128); paint.closePath(); paint.stroke();
  }
  // Paint the stars into the wall texture so the room and its furniture occlude them.
  const starColors = ["#e7eefc", "#e7eefc", "#e7eefc", "#3aa9dd", "#ed247a"];
  for (let i = 0; i < 23; i++) {
    const x = 11 + ((i * 181 + i * i * 17) % 490);
    const y = 11 + ((i * 97 + i * i * 41) % 490);
    const color = starColors[i % starColors.length];
    const radius = i % 4 === 0 ? 2.6 : 1.2 + (i % 3) * 0.25;
    const halo = paint.createRadialGradient(x, y, 0, x, y, radius * 3.5);
    halo.addColorStop(0, `${color}b3`);
    halo.addColorStop(0.3, `${color}60`);
    halo.addColorStop(1, `${color}00`);
    paint.fillStyle = halo;
    paint.fillRect(x - radius * 3.5, y - radius * 3.5, radius * 7, radius * 7);
    paint.fillStyle = `${color}cc`;
    paint.beginPath();
    paint.arc(x, y, radius, 0, Math.PI * 2);
    paint.fill();
  }
  const wallpaper = new THREE.CanvasTexture(wallpaperCanvas);
  wallpaper.colorSpace = THREE.SRGBColorSpace;
  wallpaper.wrapS = wallpaper.wrapT = THREE.RepeatWrapping;
  wallpaper.repeat.set(6, 2);
  const wallMaterial = new THREE.MeshStandardMaterial({ map: wallpaper, roughness: 0.95 });
  const walls = [
    box(scene, [25, 8, 0.3], [0, 3.9, -11], "#1c263d"),
    box(scene, [0.3, 8, 26], [-12.5, 3.9, -1], "#1c263d"),
    box(scene, [0.3, 8, 26], [12.5, 3.9, -1], "#1c263d"),
  ];
  walls.forEach(wall => { wall.material = wallMaterial; });
  for (let i = -12; i <= 12; i++) {
    box(scene, [0.018, 0.012, 26], [i, -0.035, -1], "#3a4358", 0);
    box(scene, [25, 0.012, 0.018], [0, -0.035, i - 1], "#3a4358", 0);
  }
  for (let x = -10; x <= 10; x += 2.5) {
    box(scene, [0.05, 6, 0.08], [x, 3.3, -10.8], "#435359", 0);
    box(scene, [2.3, 0.55, 0.12], [x, 0.4, -10.75], "#a4afbf");
    for (let row = 0; row < 5; row++) box(scene, [2.05, 0.035, 0.035], [x, 0.22 + row * 0.085, -10.67], "#5e7087", 0.008);
  }
  box(scene, [25, 0.2, 26], [0, 8, -1], "#768295");
  for (let x = -12; x <= 12; x += 2) box(scene, [0.035, 0.035, 26], [x, 7.88, -1], "#3a455c", 0);
  for (let z = -13; z <= 12; z += 2) box(scene, [25, 0.035, 0.035], [0, 7.88, z], "#3a455c", 0);
  for (let z = -8; z <= 8; z += 4) {
    box(scene, [24.5, 0.14, 0.3], [0, 7.7, z], "#354055");
    glow(scene, [4, 0.04, 0.16], [-5, 7.6, z], "#ffd8a0");
    glow(scene, [4, 0.04, 0.16], [5, 7.6, z], "#ffd8a0");
  }
  // Side windows with deep frames, shelf storage and an acoustic wall rhythm.
  for (const z of [-6, -2, 2, 6]) {
    box(scene, [0.16, 2.8, 3.2], [-12.28, 4.5, z], "#192d38");
    glow(scene, [0.02, 2.4, 2.8], [-12.18, 4.5, z], "#557787");
    box(scene, [0.2, 0.06, 3], [-12.1, 4.5, z], "#28373f", 0);
    box(scene, [0.2, 2.6, 0.06], [-12.1, 4.5, z], "#28373f", 0);
  }
  for (let z = -8; z < 8; z += 0.4) box(scene, [0.12, 3.3, 0.08], [12.25, 3.9, z], "#243b5e", 0);
  box(scene, [3.2, 2.4, 0.75], [8.8, 1.2, -10.3], "#4a5555");
  for (let y = 0.4; y < 2.4; y += 0.55) box(scene, [2.95, 0.03, 0.02], [8.8, y, -9.91], "#25333a", 0);
  // Original advocacy notices: decorative copy, not quotations or news reports.
  const noticeTextures: THREE.CanvasTexture[] = [];
  const noticeLogo = new Image();
  for (const side of [-1, 1]) {
    const notice = document.createElement("canvas"); notice.width = 800; notice.height = 850;
    const ink = notice.getContext("2d")!;
    ink.fillStyle = "#84694f"; ink.fillRect(0, 0, 800, 850);
    const headlines = side < 0 ? ["WOMEN BELONG", "IN EVERY LAB.", "Equal opportunity.", "Extraordinary ideas.", "Build a world where", "every voice is heard."] : ["HER IDEAS.", "OUR FUTURE.", "More women in computing.", "More possibilities for everyone.", "Challenge the bias.", "Change the system."];
    ink.fillStyle = "#f0e7d4"; ink.fillRect(45, 50, 710, 410);
    ink.fillStyle = side < 0 ? "#a12762" : "#18557b"; ink.fillRect(45, 50, 710, 90);
    ink.fillStyle = "#fff4e5"; ink.font = "22px sans-serif"; ink.fillText("SSN ACM-W  /  VOICES & IDEAS", side > 0 ? 155 : 75, 105);
    ink.fillStyle = "#273448"; ink.font = side < 0 ? "bold 64px sans-serif" : "bold 54px sans-serif"; ink.fillText(headlines[0], 75, 235); ink.fillText(headlines[1], 75, 315);
    ink.font = "27px Georgia"; ink.fillText(headlines[2], 75, 380); ink.fillText(headlines[3], 75, 422);
    ink.save(); ink.translate(390, 640); ink.rotate(side * 0.04); ink.fillStyle = side < 0 ? "#dce9ee" : "#efd9e3"; ink.fillRect(-340,-130,680,270);
    ink.fillStyle = "#334057"; ink.font = "bold 37px Georgia"; ink.fillText(headlines[4], -300, -30); ink.fillText(headlines[5], -300, 25);
    ink.font = "20px sans-serif"; ink.fillText("Learn. Lead. Lift each other.", -300, 91); ink.restore();
    for (const [x,y] of [[100,70],[700,70],[130,530],[650,540]]) { ink.beginPath(); ink.arc(x,y,10,0,Math.PI*2); ink.fillStyle="#b8326c"; ink.fill(); }
    const texture = new THREE.CanvasTexture(notice); texture.colorSpace = THREE.SRGBColorSpace; noticeTextures.push(texture);
    if (side > 0) {
      noticeLogo.onload = () => { ink.drawImage(noticeLogo, 535, 145, 190, 238); ink.fillStyle = "#f0e7d4"; ink.fillRect(65, 62, 75, 68); ink.drawImage(noticeLogo, 20, 75, 410, 410, 73, 66, 59, 59); texture.needsUpdate = true; invalid = true; };
      noticeLogo.src = "/assets/ssn-acmw-logo.png";
    }
    box(scene, [3.6, 4, 0.17], [side * 7.2, 4.35, -10.65], "#6b7c91", 0.05);
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.8),new THREE.MeshStandardMaterial({map:texture,roughness:.95})); poster.position.set(side * 7.2,4.35,-10.55); scene.add(poster);
  }
  // Blackboard.
  box(scene, [7.5, 5.15, 0.22], [0, 4.15, -10.45], "#34415c", 0.07);
  box(scene, [7.2, 4.85, 0.08], [0, 4.15, -10.29], "#0d1525", 0.02);
  box(scene, [7.6, 0.12, 0.45], [0, 1.65, -10.15], "#34415c");
  box(scene, [0.3, 0.05, 0.07], [1.4, 1.74, -10.03], "#ed247a");
  box(scene, [0.5, 0.12, 0.17], [-1, 1.78, -10.04], "#1595d0");

  const originals: { element: HTMLElement; parent: Node; next: ChildNode | null; style: string | null }[] = [];
  const cssObjects: CSS3DObject[] = [];
  // CSS3D hit testing can miss controls when camera and screen are exactly face-on.
  const onScreenClick = (event: MouseEvent) => {
    if (event.target !== host) return;
    for (const object of cssObjects) {
      if (object.element.inert || object.element.style.visibility === "hidden") continue;
      for (const control of object.element.querySelectorAll<HTMLElement>("button, a")) {
        const rect = control.getBoundingClientRect();
        if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
          control.click();
          return;
        }
      }
    }
  };
  host.addEventListener("click", onScreenClick);
  function attach(element: HTMLElement, position: THREE.Vector3, rotation: number, width: number, pixels: number) {
    originals.push({ element, parent: element.parentNode!, next: element.nextSibling, style: element.getAttribute("style") });
    const object = new CSS3DObject(element);
    object.position.copy(position); object.rotation.y = rotation;
    object.scale.setScalar(width / pixels);
    element.style.userSelect = "text";
    cssScene.add(object); cssObjects.push(object);
    // Punch a depth-tested transparent window through WebGL so foreground desks occlude HTML.
    const aperture = new THREE.Mesh(new THREE.PlaneGeometry(width, element.offsetHeight * width / pixels), new THREE.MeshBasicMaterial({ color: 0, opacity: 0, blending: THREE.NoBlending, side: THREE.DoubleSide }));
    aperture.position.copy(position); aperture.rotation.y = rotation; scene.add(aperture);
    return object;
  }
  attach(source.querySelector<HTMLElement>('[data-lab-screen="board"]')!, new THREE.Vector3(0, 4.15, -10.23), 0, 6.9, 1000);
  const poses: Pose[] = [{ position: new THREE.Vector3(0, 4.25, -0.8), target: new THREE.Vector3(0, 4.05, -10.3) }];
  const stations: { group: THREE.Group; center: THREE.Vector3; rotation: number }[] = [];
  LAB_PROJECTS.forEach((project, index) => {
    const group = new THREE.Group();
    const angle = index === 0 ? 0.36 : index === 1 ? -0.3 : 0.12;
    group.position.set(index === 1 ? 5.9 : -5.4, 0, -5.4 + index * 5.7);
    group.rotation.y = angle; scene.add(group);
    // Graphite laminate worktop, metal legs, cable tray, and pedestal workstation.
    box(group, [5.5, 0.22, 2.7], [0, 1.8, 0], "#222e46", 0.09);
    box(group, [5.25, 0.12, 2.45], [0, 1.65, 0], "#1a2235");
    for (const x of [-2.3, 2.3]) for (const z of [-0.9, 0.9]) box(group, [0.15, 1.6, 0.15], [x, 0.8, z], "#1a2235");
    box(group, [0.65, 1.35, 1.4], [1.75, 0.7, 0], "#1a272e");
    for (let y = 0.3; y < 1.1; y += 0.12) box(group, [0.45, 0.025, 0.02], [1.75, y, 0.72], "#48565a", 0);
    glow(group, [0.07, 0.07, 0.02], [1.94, 1.18, 0.72], project.color);
    box(group, [1.15, 0.1, 0.7], [0, 1.98, -0.4], "#25343c");
    box(group, [0.22, 0.65, 0.18], [0, 2.26, -0.55], "#3c4b52");
    const monitor = box(group, [4.55, 3.05, 0.22], [0, 3.55, -0.55], "#182237", 0.12);
    monitor.material = material("#182237", 0.55);
    box(group, [4.48, 2.98, 0.035], [0, 3.55, -0.424], "#4c6079", 0.09);
    cylinder(group, 0.022, 0.018, [0, 5.025, -0.405], "#111725").rotation.x = Math.PI / 2;
    box(group, [4.34, 2.79, 0.035], [0, 3.56, -0.419], "#08141b", 0.03);
    glow(group, [0.06, 0.025, 0.01], [2.02, 2.12, -0.395], project.color);
    glow(group, [0.85, 0.018, 0.01], [0, 2.11, -0.395], "#1595d0");
    // Keyboard with individually modeled keys and mouse.
    box(group, [2.1, 0.08, 0.65], [-0.3, 1.97, 0.65], "#151e30");
    for (let row = 0; row < 4; row++) for (let col = 0; col < 13; col++) box(group, [0.115, 0.026, 0.1], [-1.22 + col * 0.15, 2.02, 0.43 + row * 0.13], col === 0 ? "#1595d0" : col === 12 ? "#bc286b" : "#657591", 0.012);
    box(group, [0.65, 0.028, 0.1], [-0.3, 2.025, 0.96], "#1595d0", 0.01);
    const mouse = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material("#8b97ab", 0.25));
    mouse.scale.set(0.19, 0.12, 0.3); mouse.position.set(1.15, 2.01, 0.69); group.add(mouse);
    box(group, [0.012, 0.018, 0.2], [1.15, 2.12, 0.58], "#243048", 0.004);
    const wheel = cylinder(group, 0.025, 0.07, [1.15, 2.13, 0.58], "#1c2536"); wheel.rotation.z = Math.PI / 2;
    // Side stool leaves the camera aisle unobstructed.
    const chair = new THREE.Group(); chair.position.set(-1.8, 0, 2.05); chair.rotation.y = -0.4; group.add(chair);
    cylinder(chair, 0.12, 0.9, [0, 0.5, 0], "#394b52");
    box(chair, [1.1, 0.2, 1], [0, 1, 0], "#174d78", 0.12);
    box(chair, [1.1, 1.1, 0.18], [0, 1.65, -0.5], "#174d78", 0.12);
    box(chair, [0.95, 0.07, 0.025], [0, 2.08, -0.395], "#ed247a", 0.02);
    for (const x of [-0.62, 0.62]) { box(chair, [0.1, 0.45, 0.1], [x, 1.18, 0], "#27324a"); box(chair, [0.18, 0.1, 0.65], [x, 1.42, 0], "#27324a"); }
    for (let j = 0; j < 5; j++) { const leg = box(chair, [0.95, 0.08, 0.12], [0, 0.15, 0], "#26373d"); leg.rotation.y = j * Math.PI * 2 / 5; }
    // Compact task light: warm emitter underneath a metal head, clear of the bezel.
    cylinder(group, 0.18, 0.06, [-2.5, 1.96, -0.65], "#253148");
    cylinder(group, 0.025, 1.05, [-2.5, 2.5, -0.65], "#8796ac");
    const arm = box(group, [0.045, 0.045, 0.45], [-2.5, 3.03, -0.45], "#8796ac", 0.015); arm.rotation.x = -0.2;
    box(group, [0.32, 0.09, 0.48], [-2.5, 3.02, -0.15], "#33415a", 0.04);
    glow(group, [0.26, 0.018, 0.4], [-2.5, 2.965, -0.15], "#ffe0a0");
    const lampLight = new THREE.PointLight(0xffcf8b, 9, 4.5, 2); lampLight.position.set(-2.5, 2.88, -0.1); group.add(lampLight);
    box(group, [0.75, 0.035, 0.85], [-1.7, 1.94, 0.58], "#7e8da6", 0.05);
    box(group, [0.7, 0.012, 0.8], [-1.7, 1.965, 0.58], "#283950", 0.04);
    group.updateMatrixWorld(true);
    const center = group.localToWorld(new THREE.Vector3(0, 3.56, -0.395));
    attach(source.querySelector<HTMLElement>(`[data-lab-screen="${project.slug}"]`)!, center, angle, 4.25, 1100);
    const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    poses.push({ position: center.clone().addScaledVector(normal, 4.6), target: center.clone() });
    stations.push({ group, center, rotation: angle });
  });
  // Keep the close control outside CSS3D so browser hit testing stays reliable.
  const closeOverlay = document.createElement("button");
  closeOverlay.type = "button";
  closeOverlay.className = "screen-close lab-screen-close-overlay";
  closeOverlay.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6L18 18M6 18L18 6"/></svg>';
  closeOverlay.style.display = "none";
  closeOverlay.onclick = () => goTo(0);
  host.after(closeOverlay);
  let frame = 0;
  let progress = 0;
  let active = -1;
  let jump: { from: number; to: number; start: number; duration: number } | null = null;
  let invalid = true;
  const target = new THREE.Vector3();
  const position = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const clamp = (n: number) => Math.max(0, Math.min(poses.length - 1, n));
  const scrollProgress = () => clamp(window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * (poses.length - 1));
  const syncHash = (index: number) => history.replaceState(history.state, "", index ? `#${LAB_PROJECTS[index - 1].slug}` : location.pathname + location.search);
  const goTo = (index: number, immediate = false) => {
    const to = clamp(index);
    if (immediate) { progress = to; window.scrollTo({ top: to / (poses.length - 1) * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" }); invalid = true; }
    else jump = { from: progress, to, start: performance.now(), duration: 1200 + Math.abs(to - progress) * 550 };
    syncHash(to);
  };
  const resize = () => {
    const width = host.clientWidth; const height = host.clientHeight;
    renderer.setSize(width, height); css.setSize(width, height);
    camera.aspect = width / height; camera.updateProjectionMatrix(); invalid = true;
  };
  const onScroll = () => { if (!jump) { progress = scrollProgress(); invalid = true; } };
  const cancel = () => { jump = null; invalid = true; };
  const onKey = (e: KeyboardEvent) => { if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) cancel(); };
  const onHash = () => { const index = LAB_PROJECTS.findIndex(p => p.slug === location.hash.slice(1)); goTo(index + 1); };
  const lost = (e: Event) => { e.preventDefault(); host.dispatchEvent(new CustomEvent("lab-context-lost", { bubbles: true })); };
  renderer.domElement.addEventListener("webglcontextlost", lost);
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", onHash);
  const previousBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  progress = scrollProgress();
  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (document.hidden) return;
    if (jump) {
      const t = Math.min(1, (now - jump.start) / jump.duration);
      progress = jump.from + (jump.to - jump.from) * (t * t * (3 - 2 * t));
      window.scrollTo({ top: progress / (poses.length - 1) * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" });
      invalid = true;
      if (t === 1) jump = null;
    }
    if (!invalid) return;
    invalid = false;
    const segment = journeySegment(progress, poses.length);
    const a = poses[segment.from], b = poses[segment.to], t = segment.blend;
    position.lerpVectors(a.position, b.position, t);
    target.lerpVectors(a.target, b.target, t);
    // Pull back into the aisle between monitors; approach each screen face-on.
    position.z += Math.sin(t * Math.PI) * 3;
    position.y += Math.sin(t * Math.PI) * 0.5;
    if (camera.aspect < 1.25) {
      offset.subVectors(position, target).normalize();
      position.addScaledVector(offset, (1.25 / camera.aspect - 1) * (segment.from === 0 && t < 0.5 ? 4 : 3.3));
    }
    camera.position.copy(position); camera.lookAt(target);
    const nextActive = Math.round(progress);
    if (nextActive !== active) { active = nextActive; onStation(active); }
    cssObjects.forEach((obj, i) => {
      const element = obj.element;
      // Hide back-facing HTML, matching the physical monitor surface.
      const facing = new THREE.Vector3(0, 0, 1).applyQuaternion(obj.quaternion).dot(camera.position.clone().sub(obj.position)) > 0;
      element.style.visibility = facing ? "visible" : "hidden";
      const interactive = (i === 0 && progress < 0.3) || (i > 0 && Math.abs(progress - i) < 0.27);
      element.inert = !interactive;
      element.style.pointerEvents = interactive ? "auto" : "none";
    });
    renderer.render(scene, camera); css.render(cssScene, camera);
    closeOverlay.style.display = "none";
    cssObjects.forEach(object => {
      const close = object.element.querySelector<HTMLElement>(".screen-close");
      if (!close) return;
      close.style.visibility = "hidden";
      if (object.element.inert || object.element.style.visibility === "hidden") return;
      const rect = close.getBoundingClientRect();
      closeOverlay.setAttribute("aria-label", close.getAttribute("aria-label")!);
      closeOverlay.title = "Back to projects board";
      Object.assign(closeOverlay.style, { display: "flex", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    });
  }
  frame = requestAnimationFrame(render);
  return { goTo, dispose() {
    closeOverlay.remove();
    cssObjects.forEach(object => object.element.querySelectorAll<HTMLElement>(".screen-close").forEach(close => { close.style.visibility = ""; }));
    host.removeEventListener("click", onScreenClick);
    cancelAnimationFrame(frame); observer.disconnect();
    window.removeEventListener("scroll", onScroll); window.removeEventListener("wheel", cancel); window.removeEventListener("touchstart", cancel); window.removeEventListener("keydown", onKey); window.removeEventListener("hashchange", onHash);
    document.documentElement.style.scrollBehavior = previousBehavior;
    originals.reverse().forEach(({ element, parent, next, style }) => { if (style === null) element.removeAttribute("style"); else element.setAttribute("style", style); element.inert = false; parent.insertBefore(element, next && next.parentNode === parent ? next : null); });
    scene.traverse(object => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); const list = Array.isArray(object.material) ? object.material : [object.material]; list.forEach(m => m.dispose()); } });
    noticeLogo.onload = null; noticeLogo.src = "";
    noticeTextures.forEach(texture => texture.dispose()); wallpaper.dispose(); renderer.dispose(); host.replaceChildren();
  } };
}

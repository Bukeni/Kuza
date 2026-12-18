const page = document.body.dataset.page || 'home';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mascot = document.createElement('aside');
mascot.className = 'studio-mascot';
mascot.setAttribute('aria-label', 'Kuza Kreative animated guide');
mascot.innerHTML = `
  <div class="mascot-bubble" role="status" aria-live="polite" aria-atomic="true">
    <p class="mascot-message"></p>
    <div class="mascot-controls">
      <button type="button" class="mascot-control mascot-replay" aria-label="Hear another creative prompt" title="Hear another creative prompt">↻</button>
      <button type="button" class="mascot-control mascot-pause" aria-label="Pause character animation" aria-pressed="false" title="Pause character animation">Ⅱ</button>
      <button type="button" class="mascot-control mascot-dismiss" aria-label="Dismiss message" title="Dismiss message">×</button>
    </div>
  </div>
  <button type="button" class="mascot-wake" aria-label="Say hello to the Kuza character" title="Say hello to the Kuza character">✳</button>
  <div class="mascot-stage" aria-hidden="true">
    <canvas class="mascot-canvas"></canvas>
    <span class="mascot-spark mascot-spark-one">✳</span>
    <span class="mascot-spark mascot-spark-two">✦</span>
    <span class="mascot-fallback">✳</span>
  </div>`;

document.body.append(mascot);

const bubble = mascot.querySelector('.mascot-bubble');
const message = mascot.querySelector('.mascot-message');
const replayButton = mascot.querySelector('.mascot-replay');
const wakeButton = mascot.querySelector('.mascot-wake');
const pauseButton = mascot.querySelector('.mascot-pause');
const dismissButton = mascot.querySelector('.mascot-dismiss');
const canvas = mascot.querySelector('.mascot-canvas');
const initialPrompts = {
  home: ['Hey there! Welcome to Kuza Kreative!', 'wave'],
  services: ["Here's where the magic happens!", 'curious'],
  work: ['Check this out!', 'point'],
  about: ['Like what you see?', 'warm'],
  contact: ["Let's create something amazing together!", 'open'],
};
let messageTimer;
let lastSpokenAt = 0;
let paused = false;
let interacted = false;
let firstScrollPrompted = false;
let targetPose = 'idle';
let randomReactionIndex = 0;
let renderReducedPose = null;

function say(text, pose = 'idle', duration = 4600) {
  window.clearTimeout(messageTimer);
  message.textContent = text;
  targetPose = pose;
  if (prefersReducedMotion && renderReducedPose) renderReducedPose();
  mascot.classList.add('is-speaking', 'is-arriving');
  lastSpokenAt = performance.now();
  window.setTimeout(() => mascot.classList.remove('is-arriving'), 500);
  messageTimer = window.setTimeout(() => mascot.classList.remove('is-speaking'), duration);
}

function dismissMessage() {
  window.clearTimeout(messageTimer);
  mascot.classList.remove('is-speaking');
}

const pagePrompt = initialPrompts[page] || initialPrompts.home;
window.setTimeout(() => say(pagePrompt[0], pagePrompt[1], page === 'home' ? 4700 : 5100), 250);

if (page === 'home') {
  window.setTimeout(() => {
    if (!interacted) say('Hmm... what could we create together?', 'think', 3900);
  }, 5350);
  window.setTimeout(() => {
    if (!interacted) say('Your next big idea starts with a hello.', 'point', 4700);
  }, 10000);
}

replayButton.addEventListener('click', () => {
  interacted = true;
  randomReactionIndex = (randomReactionIndex + 1) % 3;
  const prompts = [
    ['A good story can take you anywhere.', 'curious'],
    ['Ideas are better when we make them together.', 'warm'],
    ['Ready to make something move?', 'point'],
  ];
  say(...prompts[randomReactionIndex]);
});

wakeButton.addEventListener('click', () => {
  interacted = true;
  say('Hey there! What shall we make today?', 'wave');
});

dismissButton.addEventListener('click', dismissMessage);
pauseButton.addEventListener('click', () => {
  paused = !paused;
  pauseButton.textContent = paused ? '▶' : 'Ⅱ';
  pauseButton.setAttribute('aria-pressed', String(paused));
  pauseButton.setAttribute('aria-label', paused ? 'Resume character animation' : 'Pause character animation');
  pauseButton.title = paused ? 'Resume character animation' : 'Pause character animation';
  if (!paused) say('Back to dreaming up good things!', 'warm', 3200);
});

document.querySelectorAll('[data-open-brief]').forEach((button) => {
  button.addEventListener('click', () => {
    interacted = true;
    say("Let's create something amazing together!", 'open', 3600);
  });
});

const cueMap = [
  ['.manifesto', "There's more below! Scroll down 👇", 'down'],
  ['.service-row', "Here's where the magic happens!", 'curious'],
  ['.case-study', 'Check this out!', 'point'],
  ['.about-feature', 'This is where ideas take shape!', 'think'],
  ['.values-row', 'Good stories start with good people!', 'warm'],
  ['.contact-layout', "Let's create something amazing together!", 'open'],
];
const observedCues = new WeakSet();

if ('IntersectionObserver' in window) {
  const cueObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || observedCues.has(entry.target)) return;
      observedCues.add(entry.target);
      const cue = cueMap.find(([selector]) => entry.target.matches(selector));
      if (cue && performance.now() - lastSpokenAt > 2800) say(cue[1], cue[2], 4300);
    });
  }, { threshold: 0.45 });

  cueMap.forEach(([selector]) => {
    document.querySelectorAll(selector).forEach((element) => cueObserver.observe(element));
  });
}

window.addEventListener('scroll', () => {
  interacted = true;
  const scrollAmount = window.scrollY;
  const photo = document.querySelector('.hero-photo');
  if (!prefersReducedMotion && photo) {
    photo.style.setProperty('--parallax-offset', `${Math.min(scrollAmount * 0.035, 18)}px`);
  }
  if (page === 'home' && scrollAmount > 90 && !firstScrollPrompted) {
    firstScrollPrompted = true;
    say("There's more below! Scroll down 👇", 'down', 4800);
    return;
  }
  if (scrollAmount > 650 && performance.now() - lastSpokenAt > 14000) {
    const reactions = [['Look at those ideas go!', 'warm'], ["You're in the right place.", 'curious']];
    randomReactionIndex = (randomReactionIndex + 1) % reactions.length;
    say(...reactions[randomReactionIndex]);
    mascot.classList.add('is-peeking');
    window.setTimeout(() => mascot.classList.remove('is-peeking'), 900);
  }
}, { passive: true });

const revealTargets = document.querySelectorAll('.hero-copy, .hero-visual, .manifesto-inner, .inner-heading, .service-row, .case-study, .about-feature, .contact-layout, .values-row, .approach-inner');
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('has-scroll-reveal');
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal-pending');
    element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  revealTargets.forEach((element) => revealObserver.observe(element));
}

for (const link of document.querySelectorAll('a[href$=".html"]')) {
  link.addEventListener('click', (event) => {
    if (prefersReducedMotion || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
    event.preventDefault();
    document.documentElement.classList.add('is-navigating');
    window.setTimeout(() => window.location.assign(destination.href), 150);
  });
}

let THREE;
try {
  THREE = await import('https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js');
} catch (error) {
  console.error('Kuza character could not load Three.js:', error);
  mascot.classList.add('mascot-fallback-mode');
}

if (!THREE) {
  window.__kuzaMascotReady = false;
} else {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
  camera.position.set(0, -0.02, 8.9);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  scene.add(new THREE.HemisphereLight(0xfff8ec, 0x645044, 2.2));
  const keyLight = new THREE.DirectionalLight(0xfff5e8, 3.2);
  keyLight.position.set(-3.6, 4.5, 5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x9bd5c3, 1.7);
  rimLight.position.set(3.2, 1.5, -2.5);
  scene.add(rimLight);
  const fillLight = new THREE.PointLight(0xf7ba77, 0.8, 10);
  fillLight.position.set(2, -1.2, 3);
  scene.add(fillLight);

  const character = new THREE.Group();
  scene.add(character);
  const skin = new THREE.MeshStandardMaterial({ color: 0xe0a273, roughness: 0.7 });
  const skinLight = new THREE.MeshStandardMaterial({ color: 0xf0b787, roughness: 0.68 });
  const hair = new THREE.MeshStandardMaterial({ color: 0xd96d32, roughness: 0.78 });
  const hairLight = new THREE.MeshStandardMaterial({ color: 0xf18a42, roughness: 0.76 });
  const sweater = new THREE.MeshStandardMaterial({ color: 0x8744b7, roughness: 0.78 });
  const stripePink = new THREE.MeshStandardMaterial({ color: 0xe749a6, roughness: 0.68 });
  const stripeGold = new THREE.MeshStandardMaterial({ color: 0xe9b84e, roughness: 0.72 });
  const denim = new THREE.MeshStandardMaterial({ color: 0x285bc4, roughness: 0.86 });
  const denimLight = new THREE.MeshStandardMaterial({ color: 0x4777da, roughness: 0.82 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0xd76b36, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x69717a, roughness: 0.77 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xfff6e8, roughness: 0.82 });
  const ink = new THREE.MeshStandardMaterial({ color: 0x2a211e, roughness: 0.48 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe78476, roughness: 0.85, transparent: true, opacity: 0.62 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xfffcf4, roughness: 0.25 });
  const iris = new THREE.MeshStandardMaterial({ color: 0x443028, roughness: 0.4 });
  const highlight = new THREE.MeshBasicMaterial({ color: 0xffffff });

  function mesh(geometry, material, parent, position = [0, 0, 0], scale = [1, 1, 1]) {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(...position);
    item.scale.set(...scale);
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    return item;
  }

  function sphere(parent, material, position, scale) {
    return mesh(new THREE.SphereGeometry(1, 24, 16), material, parent, position, scale);
  }

  function capsule(parent, material, radius, length, position) {
    return mesh(new THREE.CapsuleGeometry(radius, length, 5, 14), material, parent, position);
  }

  function tube(parent, points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return mesh(new THREE.TubeGeometry(curve, 22, radius, 8, false), material, parent);
  }

  const shadow = mesh(new THREE.CircleGeometry(0.92, 40), new THREE.MeshBasicMaterial({ color: 0x23201d, transparent: true, opacity: 0.14, depthWrite: false }), character, [0, -2.08, -0.32], [1.12, 0.20, 1]);
  const upperBody = new THREE.Group();
  character.add(upperBody);

  const chairSeat = mesh(new THREE.BoxGeometry(1.08, 0.15, 0.68), chairMat, character, [0, -1.08, -0.05]);
  mesh(new THREE.BoxGeometry(0.88, 1.18, 0.13), chairMat, character, [0, -0.34, -0.50]);
  capsule(character, chairMat, 0.055, 1.05, [-0.46, -1.50, -0.36]);
  capsule(character, chairMat, 0.055, 1.05, [0.46, -1.50, -0.36]);
  capsule(character, chairMat, 0.055, 0.92, [-0.43, -1.55, 0.34]);
  capsule(character, chairMat, 0.055, 0.92, [0.43, -1.55, 0.34]);
  mesh(new THREE.BoxGeometry(1.04, 0.07, 0.08), chairMat, character, [0, -1.77, 0.36]);

  sphere(character, denim, [0, -0.82, 0.12], [0.42, 0.28, 0.39]);
  for (const side of [-1, 1]) {
    const thigh = capsule(character, denim, 0.18, 0.42, [side * 0.25, -0.98, 0.18]);
    thigh.rotation.z = -side * 0.12;
    sphere(character, denimLight, [side * 0.30, -1.22, 0.24], [0.19, 0.18, 0.19]);
    const shin = capsule(character, denim, 0.155, 0.43, [side * 0.34, -1.52, 0.28]);
    shin.rotation.z = side * 0.035;
    mesh(new THREE.BoxGeometry(0.43, 0.085, 0.55), soleMat, character, [side * 0.36, -1.94, 0.43]);
    sphere(character, shoeMat, [side * 0.36, -1.83, 0.44], [0.23, 0.15, 0.32]);
  }

  capsule(upperBody, sweater, 0.43, 0.66, [0, -0.03, 0]);
  sphere(upperBody, skin, [0, 0.80, 0], [0.15, 0.20, 0.15]);
  [-0.48, -0.26, -0.03, 0.20, 0.42].forEach((y, index) => {
    const band = mesh(new THREE.TorusGeometry(0.38, 0.036, 8, 32), index % 2 ? stripePink : stripeGold, upperBody, [0, y, 0]);
    band.rotation.x = Math.PI / 2;
    band.position.z = 0.055;
  });

  const head = new THREE.Group();
  head.position.set(0, 1.02, 0.02);
  upperBody.add(head);
  sphere(head, skin, [0, 0.18, 0], [0.59, 0.68, 0.50]);
  sphere(head, skinLight, [-0.56, 0.12, 0.01], [0.12, 0.18, 0.12]);
  sphere(head, skinLight, [0.56, 0.12, 0.01], [0.12, 0.18, 0.12]);
  mesh(new THREE.SphereGeometry(0.63, 32, 22, 0, Math.PI * 2, 0, 2.06), hair, head, [0, 0.39, -0.01], [1.02, 1, 0.92]);
  sphere(head, hairLight, [-0.27, 0.64, 0.24], [0.28, 0.19, 0.30]);
  sphere(head, hairLight, [0.02, 0.70, 0.28], [0.30, 0.19, 0.29]);
  sphere(head, hair, [0.31, 0.62, 0.22], [0.28, 0.21, 0.30]);
  sphere(head, hair, [-0.51, -0.02, 0], [0.15, 0.42, 0.31]);
  sphere(head, hair, [0.51, -0.02, 0], [0.15, 0.42, 0.31]);

  const glasses = new THREE.MeshStandardMaterial({ color: 0x49302a, roughness: 0.42, metalness: 0.12 });
  const eyes = [];
  const pupils = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.225, 0.19, 0.45);
    head.add(eye);
    sphere(eye, eyeWhite, [0, 0, 0], [0.143, 0.17, 0.065]);
    const pupil = new THREE.Group();
    pupil.position.set(0.01, 0.005, 0.055);
    eye.add(pupil);
    sphere(pupil, iris, [0, 0, 0], [0.059, 0.079, 0.035]);
    sphere(pupil, highlight, [-0.016, 0.03, 0.031], [0.021, 0.023, 0.012]);
    eyes.push(eye);
    pupils.push(pupil);
    mesh(new THREE.TorusGeometry(0.175, 0.024, 10, 28), glasses, head, [side * 0.225, 0.19, 0.535]);
    tube(head, [[side * 0.36, 0.29, 0.51], [side * 0.25, 0.34, 0.53], [side * 0.12, 0.31, 0.52]], 0.024, hair);
    sphere(head, cheekMat, [side * 0.38, -0.04, 0.43], [0.11, 0.065, 0.024]);
  }
  tube(head, [[-0.055, 0.19, 0.54], [0, 0.21, 0.57], [0.055, 0.19, 0.54]], 0.022, glasses);
  sphere(head, skinLight, [0, 0.06, 0.53], [0.072, 0.09, 0.075]);
  tube(head, [[-0.16, -0.10, 0.48], [-0.08, -0.17, 0.52], [0, -0.19, 0.53], [0.09, -0.16, 0.52], [0.16, -0.09, 0.48]], 0.021, ink);

  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.40, 0.50, 0.01);
    upperBody.add(shoulder);
    capsule(shoulder, sweater, 0.135, 0.36, [0, -0.21, 0]);
    [-0.10, -0.27].forEach((y, index) => {
      const band = mesh(new THREE.TorusGeometry(0.13, 0.024, 7, 18), index ? stripePink : stripeGold, shoulder, [0, y, 0]);
      band.rotation.x = Math.PI / 2;
    });
    const elbow = new THREE.Group();
    elbow.position.y = -0.43;
    shoulder.add(elbow);
    capsule(elbow, skin, 0.105, 0.34, [0, -0.19, 0]);
    const wrist = new THREE.Group();
    wrist.position.y = -0.40;
    elbow.add(wrist);
    sphere(wrist, skinLight, [0, -0.03, 0.02], [0.125, 0.145, 0.11]);
    capsule(wrist, skinLight, 0.028, 0.105, [-0.085, -0.08, 0.025]);
    capsule(wrist, skinLight, 0.028, 0.10, [0.085, -0.085, 0.025]);
    capsule(wrist, skinLight, 0.026, 0.09, [0, -0.12, 0.03]);
    const pointingFinger = capsule(wrist, skinLight, 0.03, 0.15, [-0.12, 0.04, 0.035]);
    pointingFinger.rotation.z = Math.PI / 2;
    return { shoulder, elbow, wrist };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const poses = {
    idle: { right: -0.34, rightElbow: 0.10, rightWrist: 0, left: 0.34, leftElbow: -0.10, leftWrist: 0, tilt: 0, yaw: 0, lean: 0, wave: 0 },
    wave: { right: 2.42, rightElbow: -0.43, rightWrist: 0, left: 0.34, leftElbow: -0.10, leftWrist: 0, tilt: 0.03, yaw: 0.10, lean: 0.02, wave: 1 },
    curious: { right: -0.32, rightElbow: 0.10, rightWrist: 0, left: 0.32, leftElbow: -0.10, leftWrist: 0, tilt: -0.12, yaw: 0.26, lean: -0.02, wave: 0 },
    think: { right: -0.34, rightElbow: 0.10, rightWrist: 0, left: 2.30, leftElbow: -0.88, leftWrist: -0.10, tilt: -0.19, yaw: -0.18, lean: -0.04, wave: 0 },
    point: { right: -1.78, rightElbow: 0.36, rightWrist: 1.55, left: 0.32, leftElbow: -0.10, leftWrist: 0, tilt: -0.02, yaw: -0.11, lean: 0.05, wave: 0 },
    down: { right: 0.46, rightElbow: -0.18, rightWrist: -0.15, left: 0.32, leftElbow: -0.10, leftWrist: 0, tilt: 0.02, yaw: 0.1, lean: 0, wave: 1 },
    warm: { right: 1.85, rightElbow: -0.40, rightWrist: 0, left: -1.85, leftElbow: 0.38, leftWrist: 0, tilt: 0, yaw: 0, lean: 0, wave: 0 },
    open: { right: 1.82, rightElbow: -0.20, rightWrist: 0, left: -1.82, leftElbow: 0.20, leftWrist: 0, tilt: 0.01, yaw: 0, lean: 0, wave: 0 },
  };

  let blinkUntil = 0;
  let nextBlink = 1.8 + Math.random() * 2.3;
  let gazeX = 0;
  let gazeY = 0;
  let nextGaze = 2;
  let gazeTargetX = 0;
  let gazeTargetY = 0;
  let lastFrame = 0;
  const clock = new THREE.Clock();

  function setPose(name) {
    targetPose = poses[name] ? name : 'idle';
  }

  renderReducedPose = () => {
    const pose = poses[targetPose];
    rightArm.shoulder.rotation.z = pose.right;
    rightArm.elbow.rotation.z = pose.rightElbow;
    rightArm.wrist.rotation.z = pose.rightWrist;
    leftArm.shoulder.rotation.z = pose.left;
    leftArm.elbow.rotation.z = pose.leftElbow;
    leftArm.wrist.rotation.z = pose.leftWrist;
    character.rotation.z = pose.lean;
    head.rotation.z = pose.tilt;
    head.rotation.y = pose.yaw;
    renderer.render(scene, camera);
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    canvas.dataset.rendered = 'true';
    mascot.classList.add('mascot-ready');
    window.__kuzaMascotReady = true;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mascot.querySelector('.mascot-stage'));
  window.addEventListener('resize', resize, { passive: true });

  function animate(now) {
    window.requestAnimationFrame(animate);
    if (document.hidden || paused || !mascot.classList.contains('is-speaking') || now - lastFrame < (prefersReducedMotion ? 1000 : 32)) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const pose = poses[targetPose];
    lastFrame = now;

    rightArm.shoulder.rotation.z = THREE.MathUtils.damp(rightArm.shoulder.rotation.z, pose.right, 5.2, delta);
    rightArm.elbow.rotation.z = THREE.MathUtils.damp(rightArm.elbow.rotation.z, pose.rightElbow, 5.6, delta);
    rightArm.wrist.rotation.z = THREE.MathUtils.damp(rightArm.wrist.rotation.z, pose.rightWrist, 5.8, delta);
    leftArm.shoulder.rotation.z = THREE.MathUtils.damp(leftArm.shoulder.rotation.z, pose.left, 5.0, delta);
    leftArm.elbow.rotation.z = THREE.MathUtils.damp(leftArm.elbow.rotation.z, pose.leftElbow, 5.2, delta);
    leftArm.wrist.rotation.z = THREE.MathUtils.damp(leftArm.wrist.rotation.z, pose.leftWrist, 5.2, delta);
    character.rotation.z = THREE.MathUtils.damp(character.rotation.z, pose.lean + Math.sin(elapsed * 1.35) * 0.014, 4.5, delta);
    character.position.y = -0.02 + Math.sin(elapsed * 2.1) * 0.025;
    upperBody.scale.y = 1 + Math.sin(elapsed * 2.1) * 0.008;
    head.rotation.z = THREE.MathUtils.damp(head.rotation.z, pose.tilt + Math.sin(elapsed * 1.1) * 0.018, 4, delta);
    head.rotation.y = THREE.MathUtils.damp(head.rotation.y, pose.yaw + Math.sin(elapsed * 0.75) * 0.035, 3.5, delta);
    head.rotation.x = Math.sin(elapsed * 0.9) * 0.018;
    gazeX = THREE.MathUtils.damp(gazeX, gazeTargetX, 5, delta);
    gazeY = THREE.MathUtils.damp(gazeY, gazeTargetY, 5, delta);
    pupils.forEach((pupil, index) => {
      pupil.position.x = 0.015 + gazeX * (index === 0 ? -1 : 1);
      pupil.position.y = 0.002 + gazeY;
    });
    if (elapsed > nextGaze) {
      gazeTargetX = (Math.random() - 0.5) * 0.075;
      gazeTargetY = targetPose === 'think' ? 0.07 : (Math.random() - 0.5) * 0.05;
      nextGaze = elapsed + 2.1 + Math.random() * 2.7;
    }
    if (elapsed > nextBlink) {
      blinkUntil = elapsed + 0.16;
      nextBlink = elapsed + 2.4 + Math.random() * 3.5;
    }
    const blinking = elapsed < blinkUntil;
    const blinkScale = blinking ? 0.12 : 1;
    eyes.forEach((eye) => { eye.scale.y = THREE.MathUtils.damp(eye.scale.y, blinkScale, blinking ? 35 : 22, delta); });
    const waving = pose.wave > 0.5;
    const wave = waving ? Math.sin(elapsed * 8.5) * 0.26 : 0;
    rightArm.elbow.rotation.z += wave;
    rightArm.wrist.rotation.z += waving ? Math.sin(elapsed * 8.5 + 0.8) * 0.20 : 0;
    leftArm.wrist.rotation.z += targetPose === 'think' ? Math.sin(elapsed * 1.5) * 0.045 : 0;
    renderer.render(scene, camera);
    canvas.dataset.rendered = 'true';
    mascot.classList.add('mascot-ready');
    window.__kuzaMascotReady = true;
  }

  resize();
  window.__kuzaMascot = { setPose, say, canvas, scene, renderer };
  if (prefersReducedMotion) {
    renderReducedPose();
    canvas.dataset.rendered = 'true';
    mascot.classList.add('mascot-ready');
    window.__kuzaMascotReady = true;
  } else {
    window.requestAnimationFrame(animate);
  }
}

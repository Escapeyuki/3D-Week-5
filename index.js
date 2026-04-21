import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

let scene;
let camera;
let renderer;
let mouse;
let cursorPosition = new THREE.Vector3();

let flowers = [];

function createFlower() {
  let group = new THREE.Group();
  let stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 5), new THREE.MeshStandardMaterial({ color: "green"}))

  stem.position.y = 0.5;
  group.add(stem);

  for (let i = 0; i < 6; i++) {
    let petal = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 5), new THREE.MeshStandardMaterial({ color: "pink"}));
    const angle = (i / 6) * Math.PI * 2;
    petal.position.set(Math.cos(angle) * 0.3, 1.1, Math.sin(angle) * 0.3);
    group.add(petal);
  }

    let center = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshStandardMaterial({ color: "yellow" })
  );
  center.position.y = 1.1;
  group.add(center);
 
  return group;

}

  const loader = new THREE.TextureLoader();
  const texture = await loader.loadAsync("grass_texture.jpeg");
  
  let raycaster = new THREE.Raycaster();
  let ground;

function init() {
  scene = new THREE.Scene();

  new HDRLoader().load("suburban_garden_1k.hdr", function (envMap) {
    console.log("hdr environment map loaded!");
    envMap.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = envMap;
    
  })

  let aspect = window.innerWidth / window.innerHeight
  camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
  camera.position.z = 5;
  camera.position.y = 5;
  camera.lookAt(0, 0, 0)

  renderer = new THREE.WebGLRenderer();
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(5, 10, 5)
  scene.add(sun);
  const amblight = new THREE.AmbientLight(0xffffff, 2);
  scene.add(amblight);

  const grass_texture = new THREE.MeshBasicMaterial( { map: texture } );
  ground = new THREE.Mesh(new THREE.BoxGeometry(100, 0.001, 100), grass_texture);
  ground.position.y = -0.1;
  scene.add(ground)

  let gridHelper = new THREE.GridHelper(100, 100);
  scene.add(gridHelper)

  let controls = new OrbitControls(camera, renderer.domElement);


  let cursorMarker = new THREE.Mesh( new THREE.SphereGeometry(0.2), new THREE.MeshStandardMaterial({ color: "yellow" }))
  scene.add(cursorMarker)

  mouse = new THREE.Vector2(0, 0);
  document.addEventListener(
    "mousemove",
    (ev) => {
      mouse.x = (ev.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(ev.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      let intersections = raycaster.intersectObject(ground);

      if (intersections[0]) {
        cursorPosition.copy(intersections[0].point);
        cursorMarker.position.copy(cursorPosition);

      }
    }
  );

    for (let i = 0; i < 100; i++) {
    const flower = createFlower();
 
    const x = (Math.random() - 0.5) * 20;
    const z = (Math.random() - 0.5) * 20;
    flower.position.set(x, 0, z);
 
    flower.rotation.y = Math.random() * Math.PI * 2;
 
    // Start invisible — scale 0
    flower.scale.set(0, 0, 0);
 
    scene.add(flower);
 
    flowers.push({
      mesh: flower,
      x: x,
      z: z,
      scale: 0,       
    });
  }
 

  loop();
}

function loop() {

  flowers.forEach((f) => { console.log(f)
    let dx = f.x - cursorPosition.x;
    let dz = f.z - cursorPosition.z;
    let distance = Math.sqrt(dx * dx + dz * dz);

    if (distance < 4) {
      f.scale = Math.min(1, f.scale + 0.05);
       
    } else {
      f.scale = Math.max(0, f.scale - 0.02);

    }

    f.mesh.scale.set(f.scale, f.scale, f.scale);
  })

  renderer.render(scene, camera);
  window.requestAnimationFrame(loop);


}

init();

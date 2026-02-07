import "./style.css";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
// import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader'
// import fragmentShader from './shaders/fragment.glsl'
// import vertexShader from './shaders/vertex.glsl'
import { Clock } from "three";
import { GetSceneBounds } from "./utils";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import Lenis from "lenis";
import gsap from "gsap";
import vertexShader from "./shaders/vertex.glsl";
import fragmentShader from "./shaders/fragment.glsl";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const { PI } = Math;

const lenis = new Lenis();

gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

lenis.on("scroll", ScrollTrigger.update);

const canvas = document.querySelector("canvas.three-scene");

canvas.width = innerWidth;
canvas.height = innerHeight;

const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});

const camera = new THREE.PerspectiveCamera(
  75,
  innerWidth / innerHeight,
  1,
  1000,
);
camera.position.z = 5;

const Manager = new THREE.LoadingManager();
const Draco = new DRACOLoader(Manager);
const GLB = new GLTFLoader(Manager);
const TextureLoader = new THREE.TextureLoader(Manager);

Draco.setDecoderPath("/draco/");
Draco.setDecoderConfig({ type: "wasm" });
GLB.setDRACOLoader(Draco);

const AbstractBg = TextureLoader.load("/images/abstract.jpg");
AbstractBg.minFilter = THREE.LinearFilter;
AbstractBg.magFilter = THREE.LinearFilter;
AbstractBg.generateMipmaps = false;

const { width: SceneWidth, height: SceneHeight } = GetSceneBounds(
  renderer,
  camera,
);

let canvasRect = canvas.getBoundingClientRect();

const uniforms = {
  abstract: { value: AbstractBg },
  uProgress: { value: 0 },
  resolution: { value: new THREE.Vector2(canvasRect.width, canvasRect.height) },
  strength: { value: 20 }
};

lenis.on("scroll", ({ progress }) => {
  uniforms.uProgress.value = progress * 0.9;
});

const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms,
});

const Cube = new THREE.Mesh(
  new THREE.PlaneGeometry(SceneWidth, SceneHeight),
  material,
);

scene.add(Cube);

const clock = new Clock();
let PrevTime = clock.getElapsedTime();

function Animate() {
  const CurrentTime = clock.getElapsedTime();
  const DT = CurrentTime - PrevTime;
  PrevTime = CurrentTime;
  renderer.render(scene, camera);
  requestAnimationFrame(Animate);
}

requestAnimationFrame(Animate);

function resize() {
  if(innerHeight > 900) {
    uniforms.strength.value = 100
  } else {
    uniforms.strength.value = 20
  }
  canvasRect = canvas.getBoundingClientRect();
  // Update camera aspect
  camera.aspect = canvasRect.width / canvasRect.height;
  camera.updateProjectionMatrix();

  // Update renderer size
  renderer.setSize(canvasRect.width, canvasRect.height);
  renderer.setPixelRatio(window.devicePixelRatio);

  // Update canvas size (optional)
  canvas.width = canvasRect.width;
  canvas.height = canvasRect.height;

  // Update uniforms
  uniforms.resolution.value.set(canvasRect.width, canvasRect.height);

  // Update plane geometry to match new scene bounds
  const { width: SceneWidth, height: SceneHeight } = GetSceneBounds(
    renderer,
    camera,
  );
  Cube.geometry.dispose();
  Cube.geometry = new THREE.PlaneGeometry(SceneWidth, SceneHeight);
}

// Listen for resize
window.addEventListener("resize", resize);

// Call once initially to make sure everything matches
resize();

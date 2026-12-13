
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ELEMENTOS HTML
const container = document.querySelector("#planetCanvas");
const slider = document.querySelector("#timelineSlider");
const playButton = document.querySelector("#playButton");
const resetButton = document.querySelector("#resetButton");

// CENA
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 1, 5);

// RENDERIZADOR
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// CONTROLES 3D
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.minDistance = 2.5;
controls.maxDistance = 8;

// ESTRELAS DO ESPAÇO
const starPositions = [];

for (let i = 0; i < 1500; i++) {
    starPositions.push(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
    );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.055
});

const stars = new THREE.Points(starGeometry, starMaterial);

scene.add(stars);

// ILUMINAÇÃO AMBIENTE
const ambientLight = new THREE.AmbientLight(0x8ca4bd, 0.35);

scene.add(ambientLight);

// LUZ DE SIRIUS
const siriusLight = new THREE.DirectionalLight(0xffffff, 3);

siriusLight.position.set(4, 1, 3);

scene.add(siriusLight);

// REPRESENTAÇÃO VISUAL DE SIRIUS
const siriusGeometry = new THREE.SphereGeometry(0.35, 32, 32);

const siriusMaterial = new THREE.MeshBasicMaterial({
    color: 0xffe5a1
});

const sirius = new THREE.Mesh(siriusGeometry, siriusMaterial);

sirius.position.set(4, 1, 3);

scene.add(sirius);

// BRILHO DE SIRIUS
const glowGeometry = new THREE.SphereGeometry(0.52, 32, 32);

const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffbd55,
    transparent: true,
    opacity: 0.2
});

const siriusGlow = new THREE.Mesh(glowGeometry, glowMaterial);

siriusGlow.position.copy(sirius.position);

scene.add(siriusGlow);

// TERRA
const earthGeometry = new THREE.SphereGeometry(1, 64, 64);

const earthMaterial = new THREE.MeshStandardMaterial({
    color: 0x477da8,
    roughness: 1
});

const earth = new THREE.Mesh(earthGeometry, earthMaterial);

scene.add(earth);

// TEXTURA DA TERRA
const textureLoader = new THREE.TextureLoader();

textureLoader.load(
    "assets/images/planeta-textura.png",

    (texture) => {

        texture.colorSpace = THREE.SRGBColorSpace;

        earth.material.map = texture;
        earth.material.color.set(0xffffff);

        earth.material.roughness = 1;
        earth.material.metalness = 0;

        earth.material.needsUpdate = true;

    },

    undefined,

    () => {
        console.error("Erro ao carregar a textura do planeta.");
    }
);

// ATMOSFERA
const atmosphereGeometry = new THREE.SphereGeometry(1.035, 64, 64);

const atmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0x4ba9ff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide
});

const atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
);

scene.add(atmosphere);

// ESTADO DA SIMULAÇÃO
let progress = 0;
let playing = false;
let previousTime = 0;

// ATUALIZAÇÃO DA LINHA DO TEMPO
function updateSimulation(value) {

    progress = Math.max(0, Math.min(100, Number(value)));

    slider.value = progress;

    const percentage = progress / 100;

    // A LUZ DIMINUI GRADUALMENTE
    const lightIntensity = Math.max(
        0,
        3 * (1 - percentage)
    );

    siriusLight.intensity = lightIntensity;

    // A ESTRELA PERDE O BRILHO
    siriusMaterial.color.setRGB(
        1,
        0.9 * (1 - percentage),
        0.6 * (1 - percentage)
    );

    glowMaterial.opacity = 0.2 * (1 - percentage);

    // TEMPERATURA ILUSTRATIVA
    const temperature = Math.round(
        15 - (75 * percentage)
    );

    document.querySelector("#temperatureValue").textContent =
        temperature;

    // TERMÔMETRO
    const thermometerWidth = Math.max(
        0,
        100 - percentage * 100
    );

    document.querySelector("#thermometerFill").style.width =
        thermometerWidth + "%";

    document.querySelector("#thermometerFill").style.background =
        percentage > 0.5 ? "#67bce9" : "#f0a34d";

    // ESTADO DE SIRIUS
    document.querySelector("#starStatus").textContent =
        percentage === 0
            ? "Brilho normal"
            : percentage < 1
                ? "Brilho reduzido"
                : "Sem emissão de luz na simulação";

    // EVENTOS DA LINHA DO TEMPO
    let title = "";
    let description = "";

    if (progress < 10) {

        title = "Equilíbrio";
        description = "A Terra recebe iluminação normalmente.";

    } else if (progress < 30) {

        title = "O apagão começa";
        description = "A emissão luminosa de Sirius começa a diminuir.";

    } else if (progress < 65) {

        title = "Resfriamento";
        description = "A iluminação diminui e a temperatura ilustrativa cai.";

    } else if (progress < 100) {

        title = "Mudanças globais";
        description = "O planeta apresenta condições progressivamente mais frias.";

    } else {

        title = "Estado final";
        description = "A simulação chegou ao estágio final do apagão.";
    }

    document.querySelector("#eventTitle").textContent = title;
    document.querySelector("#eventDescription").textContent = description;

    document.querySelector("#timelinePercentage").textContent =
        Math.round(progress) + "%";

    document.querySelector("#temperatureStatus").textContent =
        temperature > 0
            ? "Temperatura acima de zero"
            : "Temperatura abaixo de zero";
}

// CONTROLE MANUAL
slider.addEventListener("input", () => {
    updateSimulation(slider.value);
});

// PLAY / PAUSE
playButton.addEventListener("click", () => {

    playing = !playing;

    playButton.textContent = playing
        ? "Ⅱ Pausar simulação"
        : "▶ Continuar simulação";

});

// REINICIAR
resetButton.addEventListener("click", () => {

    playing = false;

    playButton.textContent = "▶ Iniciar simulação";

    updateSimulation(0);
});

// ANIMAÇÃO
function animate(time) {

    requestAnimationFrame(animate);

    // ROTAÇÃO SUAVE DA TERRA
    earth.rotation.y += 0.0015;

    // A ATMOSFERA ACOMPANHA A TERRA
    atmosphere.rotation.y = earth.rotation.y;

    // ESTRELAS AO FUNDO
    stars.rotation.y += 0.00005;

    // AVANÇO AUTOMÁTICO
    if (playing) {

        if (!previousTime) previousTime = time;

        const delta = time - previousTime;

        previousTime = time;

        updateSimulation(
            Math.min(100, progress + delta * 0.004)
        );

        if (progress >= 100) {

            playing = false;

            playButton.textContent = "▶ Reiniciar reprodução";
        }

    } else {

        previousTime = 0;
    }

    controls.update();

    renderer.render(scene, camera);
}

animate();

// RESPONSIVIDADE
window.addEventListener("resize", () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

});

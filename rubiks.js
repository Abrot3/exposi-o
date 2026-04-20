// Setup da Cena 3D do Cubo Mágico em Three.js Vanilla
const container = document.getElementById('canvas-3d');

if (container) {
    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(4, 4, 5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 3;
    controls.maxDistance = 10;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.5;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const spotLight = new THREE.SpotLight(0xffffff, 3);
    spotLight.position.set(10, 10, 10);
    spotLight.angle = 0.2;
    spotLight.penumbra = 1;
    spotLight.castShadow = true;
    scene.add(spotLight);

    const pointLight1 = new THREE.PointLight(0x00f0ff, 2);
    pointLight1.position.set(-10, -10, -10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xb026ff, 2);
    pointLight2.position.set(10, -10, 10);
    scene.add(pointLight2);

    // Colors
    const colors = {
        up: 0xffffff,      // White
        down: 0xffd500,    // Yellow
        front: 0x009e60,   // Green
        back: 0x0051ba,    // Blue
        right: 0xc41e3a,   // Red
        left: 0xff5800,    // Orange
        core: 0x050505     // Black
    };

    // Material definitions
    const blackMaterial = new THREE.MeshStandardMaterial({ color: colors.core, roughness: 0.8 });
    const getSticker = (colorHex) => new THREE.MeshStandardMaterial({ 
        color: colorHex, 
        roughness: 0.2, 
        metalness: 0.1 
    });

    const cubeGroup = new THREE.Group();
    
    // Geometry
    const geometry = new THREE.BoxGeometry(0.96, 0.96, 0.96);

    // Build 3x3x3 Cube
    for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                
                // Materials Array [Right, Left, Top, Bottom, Front, Back]
                const materials = [
                    x === 1 ? getSticker(colors.right) : blackMaterial,
                    x === -1 ? getSticker(colors.left) : blackMaterial,
                    y === 1 ? getSticker(colors.up) : blackMaterial,
                    y === -1 ? getSticker(colors.down) : blackMaterial,
                    z === 1 ? getSticker(colors.front) : blackMaterial,
                    z === -1 ? getSticker(colors.back) : blackMaterial,
                ];

                const mesh = new THREE.Mesh(geometry, materials);
                mesh.position.set(x, y, z);
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                cubeGroup.add(mesh);
            }
        }
    }

    scene.add(cubeGroup);

    // Fake Shadow Plane (emulating ContactShadows from Drei)
    const shadowGeo = new THREE.PlaneGeometry(15, 15);
    const shadowMat = new THREE.MeshBasicMaterial({ 
        color: 0x00f0ff, 
        transparent: true, 
        opacity: 0.15 
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2;
    scene.add(shadowPlane);

    // Resize handler
    const updateScale = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera.aspect = width / height;
        
        // Ajuste de FOV responsivo para mobile
        if (width < 768) {
            camera.fov = 60; // Abre o ângulo em telas menores
            camera.position.set(5, 5, 6);
        } else {
            camera.fov = 45;
            camera.position.set(4, 4, 5);
        }
        
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    };

    window.addEventListener('resize', updateScale);
    updateScale(); // Initial call

    // Animation Loop
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // Custom cube bobbing and rotation
        cubeGroup.position.y = Math.sin(elapsedTime * 1.2) * 0.15;
        cubeGroup.rotation.y += 0.005;
        cubeGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.1;

        controls.update(); // required if controls.enableDamping or controls.autoRotate are set
        renderer.render(scene, camera);
    }

    animate();
}

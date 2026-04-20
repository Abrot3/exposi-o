/**
 * Sistema de Mapa Hierárquico: Globo (3D) -> Europa (2D Pan/Zoom) -> Budapeste (2D)
 */

class HierarchicalMap {
    constructor() {
        this.container = document.getElementById('map-canvas-3d');
        if (!this.container) return;

        this.backBtn = document.getElementById('map-back-btn');
        this.canvas3d = document.getElementById('map-canvas-3d');
        this.layer2d = document.getElementById('map-2d-layer');
        this.countryView = document.getElementById('country-view');
        this.cityView = document.getElementById('city-view');

        // Estados
        this.STATES = { GLOBE: 0, COUNTRY: 1, CITY: 2 };
        this.currentState = this.STATES.GLOBE;

        // Three.js Core
        this.scene = new THREE.Scene();
        this.clock = new THREE.Clock();
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        // Pan & Zoom Engine State
        this.pz = {
            scale: 1,
            x: 0,
            y: 0,
            isDragging: false,
            startX: 0,
            startY: 0,
            minScale: 1,
            maxScale: 5,
            lastTouchDist: 0 // Para pinch zoom
        };

        this.init();
    }

    init() {
        // Camera
        this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.camera.position.set(0, 15, 25);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.canvas3d.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        sunLight.position.set(10, 20, 10);
        this.scene.add(sunLight);

        // Nível 1: Globo
        this.createLevel1Globe();

        // Setup Pan & Zoom para Nível 2
        this.initPanZoom();

        // Listeners DNA (HTML Pins)
        this.setupHTMLEvents();

        this.updateVisibility();
        this.animate();

        // Events
        window.addEventListener('resize', () => this.onResize());
        this.renderer.domElement.addEventListener('click', (e) => this.onClick(e));
        this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        
        // Suporte Mobile para o Globo
        this.renderer.domElement.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                const touch = e.touches[0];
                this.onClick({ clientX: touch.clientX, clientY: touch.clientY });
            }
        });

        if (this.backBtn) this.backBtn.addEventListener('click', () => this.goBack());
    }

    createLevel1Globe() {
        const loader = new THREE.TextureLoader();
        const texture = loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');
        const geo = new THREE.SphereGeometry(8, 64, 64);
        const mat = new THREE.MeshPhongMaterial({ map: texture, shininess: 5 });
        this.globe = new THREE.Mesh(geo, mat);
        this.scene.add(this.globe);

        const pos = this.latLongToVector3(47.49, 19.04, 8);
        this.add3DMarker(pos, () => this.transitionTo(this.STATES.COUNTRY));
    }

    add3DMarker(pos, callback) {
        const marker = new THREE.Group();
        marker.position.copy(pos);
        marker.userData = { callback: callback };
        const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 3 })
        );
        marker.add(core);

        const ringGeo = new THREE.TorusGeometry(0.35, 0.02, 16, 48);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.7 });
        this.globeRing = new THREE.Mesh(ringGeo, ringMat);
        this.globeRing.lookAt(new THREE.Vector3(0, 0, 0));
        marker.add(this.globeRing);
        this.scene.add(marker);
        this.marker3d = marker;
    }

    // --- Motor de Pan & Zoom (Nível 2) ---
    initPanZoom() {
        this.pzContainer = document.getElementById('europe-map-container');
        this.pzContent = document.getElementById('europe-pannable-content');
        if (!this.pzContainer || !this.pzContent) return;

        // Mouse Events
        this.pzContainer.addEventListener('wheel', (e) => {
            if (this.currentState !== this.STATES.COUNTRY) return;
            e.preventDefault();
            const delta = -e.deltaY;
            const factor = delta > 0 ? 1.1 : 0.9;
            this.updateZoom(factor);
        }, { passive: false });

        this.pzContainer.addEventListener('mousedown', (e) => {
            if (this.currentState !== this.STATES.COUNTRY) return;
            this.handleDragStart(e.clientX, e.clientY);
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.pz.isDragging || this.currentState !== this.STATES.COUNTRY) return;
            this.updatePan(e.clientX, e.clientY);
        });

        window.addEventListener('mouseup', () => {
            this.pz.isDragging = false;
        });

        // Touch Events (Mobile)
        this.pzContainer.addEventListener('touchstart', (e) => {
            if (this.currentState !== this.STATES.COUNTRY) return;
            if (e.touches.length === 1) {
                this.handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
            } else if (e.touches.length === 2) {
                this.pz.lastTouchDist = this.getTouchDist(e.touches);
            }
            e.preventDefault();
        }, { passive: false });

        this.pzContainer.addEventListener('touchmove', (e) => {
            if (this.currentState !== this.STATES.COUNTRY) return;
            if (e.touches.length === 1 && this.pz.isDragging) {
                this.updatePan(e.touches[0].clientX, e.touches[0].clientY);
            } else if (e.touches.length === 2) {
                const dist = this.getTouchDist(e.touches);
                const factor = dist / this.pz.lastTouchDist;
                this.updateZoom(factor);
                this.pz.lastTouchDist = dist;
            }
            e.preventDefault();
        }, { passive: false });

        this.pzContainer.addEventListener('touchend', () => {
            this.pz.isDragging = false;
            this.pz.lastTouchDist = 0;
        });
    }

    handleDragStart(clientX, clientY) {
        this.pz.isDragging = true;
        this.pz.startX = clientX - this.pz.x;
        this.pz.startY = clientY - this.pz.y;
    }

    getTouchDist(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    updateZoom(factor) {
        const newScale = Math.min(Math.max(this.pz.scale * factor, this.pz.minScale), this.pz.maxScale);
        this.pz.scale = newScale;
        this.applyPZTransform();
    }

    updatePan(clientX, clientY) {
        const dx = clientX - this.pz.startX;
        const dy = clientY - this.pz.startY;

        const bounds = this.getBounds();
        this.pz.x = Math.min(Math.max(dx, bounds.minX), bounds.maxX);
        this.pz.y = Math.min(Math.max(dy, bounds.minY), bounds.maxY);

        this.applyPZTransform();
    }

    getBounds() {
        const rect = this.pzContainer.getBoundingClientRect();
        const imgAspectRatio = 1.5;
        const baseWidth = rect.height * imgAspectRatio;
        const baseHeight = rect.height;

        const currentWidth = baseWidth * this.pz.scale;
        const currentHeight = baseHeight * this.pz.scale;

        const limitX = Math.max(0, (currentWidth - rect.width) / 2);
        const limitY = Math.max(0, (currentHeight - rect.height) / 2);

        return {
            minX: -limitX, maxX: limitX,
            minY: -limitY, maxY: limitY
        };
    }

    applyPZTransform() {
        this.pzContent.style.transform = `translate(${this.pz.x}px, ${this.pz.y}px) scale(${this.pz.scale})`;
    }

    setupHTMLEvents() {
        document.querySelectorAll('.pin').forEach(pin => {
            pin.addEventListener('click', (e) => {
                const target = pin.getAttribute('data-target');
                const index = pin.getAttribute('data-index');
                if (target === 'CITY') this.transitionTo(this.STATES.CITY);
                else if (index !== null) {
                    window.dispatchEvent(new CustomEvent('locationSelected', { detail: { index: parseInt(index) } }));
                }
            });
            // Adicional para Mobile
            pin.addEventListener('touchstart', (e) => {
               // Apenas ativa se não estiver arrastando o mapa
               if (!this.pz.isDragging) {
                    const target = pin.getAttribute('data-target');
                    const index = pin.getAttribute('data-index');
                    if (target === 'CITY') this.transitionTo(this.STATES.CITY);
                    else if (index !== null) {
                        window.dispatchEvent(new CustomEvent('locationSelected', { detail: { index: parseInt(index) } }));
                    }
               }
            });
        });
    }

    transitionTo(state) {
        if (this.currentState === state) return;
        this.currentState = state;
        this.updateVisibility();
        if (state === this.STATES.COUNTRY) {
            this.pz.scale = 1.5; 
            setTimeout(() => {
                const rect = this.pzContainer.getBoundingClientRect();
                const imgAspectRatio = 1.5;
                const baseWidth = rect.height * imgAspectRatio;
                const baseHeight = rect.height;
                this.pz.x = -((0.742 - 0.5) * baseWidth * this.pz.scale);
                this.pz.y = -((0.615 - 0.5) * baseHeight * this.pz.scale);
                const bounds = this.getBounds();
                this.pz.x = Math.min(Math.max(this.pz.x, bounds.minX), bounds.maxX);
                this.pz.y = Math.min(Math.max(this.pz.y, bounds.minY), bounds.maxY);
                this.applyPZTransform();
            }, 50);
        }
    }

    goBack() {
        if (this.currentState === this.STATES.CITY) this.transitionTo(this.STATES.COUNTRY);
        else if (this.currentState === this.STATES.COUNTRY) this.transitionTo(this.STATES.GLOBE);
    }

    updateVisibility() {
        const isGlobe = this.currentState === this.STATES.GLOBE;
        this.canvas3d.classList.toggle('hidden', !isGlobe);
        this.layer2d.classList.toggle('hidden', isGlobe);
        this.backBtn.classList.toggle('hidden', isGlobe);
        this.countryView.classList.toggle('hidden', this.currentState !== this.STATES.COUNTRY);
        this.cityView.classList.toggle('hidden', this.currentState !== this.STATES.CITY);
    }

    latLongToVector3(lat, lon, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);
        return new THREE.Vector3(-(radius * Math.sin(phi) * Math.cos(theta)), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
    }

    onMouseMove(event) {
        if (this.currentState !== this.STATES.GLOBE) return;
        const rect = this.container.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / this.container.clientWidth) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / this.container.clientHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObject(this.marker3d, true);
        this.container.style.cursor = intersects.length > 0 ? 'pointer' : 'grab';
    }

    onClick(event) {
        if (this.currentState !== this.STATES.GLOBE) return;
        const rect = this.container.getBoundingClientRect();
        if (event.clientX !== undefined) {
             this.mouse.x = ((event.clientX - rect.left) / this.container.clientWidth) * 2 - 1;
             this.mouse.y = -((event.clientY - rect.top) / this.container.clientHeight) * 2 + 1;
        }
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObject(this.marker3d, true);
        if (intersects.length > 0) this.transitionTo(this.STATES.COUNTRY);
    }

    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const time = this.clock.getElapsedTime();
        if (this.currentState === this.STATES.GLOBE) {
            if (this.globeRing) {
                const s = 1 + Math.sin(time * 3) * 0.15;
                this.globeRing.scale.set(s, s, s);
            }
            this.controls.update();
            this.renderer.render(this.scene, this.camera);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => { window.hierarchicalMap = new HierarchicalMap(); });

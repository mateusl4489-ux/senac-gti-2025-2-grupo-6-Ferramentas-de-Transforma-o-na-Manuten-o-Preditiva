document.addEventListener("DOMContentLoaded", () => {
    
    // --- Elementos do DOM ---
    const loginForm = document.getElementById("login-form");
    const loginPage = document.getElementById("login-page");
    const appPage = document.getElementById("app-page");
    const logoutBtn = document.getElementById("logout-btn");
    
    // Modais
    const alertModal = document.getElementById("alert-modal");
    const osModal = document.getElementById("os-modal");
    const btnSeeLater = document.getElementById("btn-see-later");
    const btnCreateOS = document.getElementById("btn-create-os");
    const btnCloseOS = document.getElementById("btn-close-os");

    // Modal de Componentes
    const componentModal = document.getElementById("component-modal");
    const btnShowComponents = document.getElementById("btn-show-components");
    const btnCloseComponent = document.getElementById("btn-close-component");
    const componentList = document.getElementById("component-list");
    const componentDetails = document.getElementById("component-details");

    // --- Variáveis Globais do Three.js ---
    let alertSensor; 
    let buildingComponents = []; 
    let highlightMaterial; 
    let previouslyHighlighted = null; 

    // --- 1. SIMULAÇÃO DE LOGIN ---
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault(); 
        loginPage.style.display = "none";
        appPage.style.display = "flex"; 
        initThreeJS();
        
        setTimeout(() => {
            alertModal.style.display = "flex";
        }, 5000); 
    });

    // --- 2. SIMULAÇÃO DE LOGOUT ---
    logoutBtn.addEventListener("click", () => {
        loginPage.style.display = "flex";
        appPage.style.display = "none";
        window.location.reload(); 
    });

    // --- 3. LÓGICA DOS MODAIS (Alerta e O.S.) ---
    btnSeeLater.addEventListener("click", () => {
        alertModal.style.display = "none";
    });
    btnCreateOS.addEventListener("click", () => {
        alertModal.style.display = "none";
        document.getElementById("os-date").textContent = new Date().toLocaleString('pt-BR');
        osModal.style.display = "flex";
    });
    btnCloseOS.addEventListener("click", () => {
        osModal.style.display = "none";
    });

    // --- 4. LÓGICA DO MODAL DE COMPONENTES ---
    btnShowComponents.addEventListener("click", (e) => {
        e.preventDefault();
        populateComponentList();
        componentModal.style.display = "flex";
    });
    btnCloseComponent.addEventListener("click", () => {
        componentModal.style.display = "none";
        resetComponentHighlight(); 
        componentDetails.innerHTML = "<p>Selecione um item...</p>";
    });

    function populateComponentList() {
        componentList.innerHTML = ''; 
        
        buildingComponents.forEach(component => {
            const item = document.createElement('div');
            item.className = 'component-item';
            item.textContent = component.name; 
            
            item.addEventListener('click', () => {
                const activeItem = componentList.querySelector('.active');
                if (activeItem) {
                    activeItem.classList.remove('active');
                }
                item.classList.add('active');
                highlightComponent(component);
                showComponentDetails(component);
            });
            componentList.appendChild(item);
        });
    }

    function showComponentDetails(component) {
        const details = component.userData.details;
        componentDetails.innerHTML = `
            <div class="component-detail-item">
                <strong>Descrição:</strong>
                <span>${details.descricao}</span>
            </div>
            <div class="component-detail-item">
                <strong>Tamanho (m):</strong>
                <span>${details.tamanho}</span>
            </div>
            <div class="component-detail-item">
                <strong>Capacidade:</strong>
                <span>${details.capacidade}</span>
            </div>
            <div class="component-detail-item">
                <strong>Propriedade (Ex.):</strong>
                <span>${details.propriedade}</span>
            </div>
        `;
    }

    function highlightComponent(component) {
        resetComponentHighlight(); 
        component.material = highlightMaterial;
        previouslyHighlighted = component;
    }

    function resetComponentHighlight() {
        if (previouslyHighlighted) {
            previouslyHighlighted.material = previouslyHighlighted.userData.originalMaterial;
        }
        previouslyHighlighted = null;
    }


    // --- 5. GÊMEO DIGITAL (THREE.JS) ---
    
    function initThreeJS() {
        const container = document.getElementById('digital-twin-container');
        container.innerHTML = ''; 

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x1c1c1c); 
        
        const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.set(10, 10, 15); 
        
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        container.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true; 
        controls.target.set(0, 4, 0); 

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
        directionalLight.position.set(5, 10, 7);
        scene.add(directionalLight);

        // --- Criação das Instalações ---
        buildingComponents = []; 
        const building = new THREE.Group();
        scene.add(building);

        // --- Materiais ---
        const floorMaterial = new THREE.MeshBasicMaterial({ color: 0x007bff, wireframe: true, transparent: true, opacity: 0.1 });
        const pillarMaterial = new THREE.MeshBasicMaterial({ color: 0xecf0f1, wireframe: true, opacity: 0.3, transparent: true });
        const hvacMaterial = new THREE.MeshBasicMaterial({ color: 0xaaaaaa, wireframe: true, opacity: 0.8, transparent: true });
        const plumbingMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff, wireframe: true, opacity: 0.8, transparent: true });
        const electricalMaterial = new THREE.MeshBasicMaterial({ color: 0xffa500, wireframe: true, opacity: 0.8, transparent: true });
        highlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00, wireframe: false, transparent: true, opacity: 0.7 });
        
        // --- Dimensões ---
        const numFloors = 3;
        const floorHeight = 4;
        const buildingWidth = 8;
        const buildingDepth = 8;
        const pillarSize = 0.5;

        // --- Loop para criar ESTRUTURA (Lajes e Pilares) ---
        for (let i = 0; i < numFloors; i++) {
            // (Código de Lajes e Pilares permanece o mesmo)
            const currentFloorY = i * floorHeight;
            const floor = new THREE.Mesh(new THREE.BoxGeometry(buildingWidth, 0.2, buildingDepth), floorMaterial.clone()); 
            floor.position.set(0, currentFloorY, 0);
            floor.name = `LAJE_${i}`;
            floor.userData.originalMaterial = floor.material;
            floor.userData.details = {
                descricao: `Laje de Concreto (Andar ${i})`, tamanho: `${buildingWidth} x 0.2 x ${buildingDepth}`,
                capacidade: "500 kg/m²", propriedade: `Retenção de Calor: 1.8 W/m²K`
            };
            building.add(floor);
            buildingComponents.push(floor); 

            const pillarGeometry = new THREE.BoxGeometry(pillarSize, floorHeight, pillarSize);
            const pillarY = currentFloorY + (floorHeight / 2);
            const pillarPositions = [
                { x: (buildingWidth / 2) - pillarSize, z: (buildingDepth / 2) - pillarSize }, { x: -(buildingWidth / 2) + pillarSize, z: (buildingDepth / 2) - pillarSize },
                { x: (buildingWidth / 2) - pillarSize, z: -(buildingDepth / 2) + pillarSize }, { x: -(buildingWidth / 2) + pillarSize, z: -(buildingDepth / 2) + pillarSize }
            ];
            pillarPositions.forEach((pos, pIndex) => {
                const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial.clone()); 
                pillar.position.set(pos.x, pillarY, pos.z);
                pillar.name = `PILAR_${i}_${pIndex}`;
                pillar.userData.originalMaterial = pillar.material;
                pillar.userData.details = {
                    descricao: `Pilar de Concreto Armado (Andar ${i})`, tamanho: `${pillarSize} x ${floorHeight} x ${pillarSize}`,
                    capacidade: "2000 kN", propriedade: `Resistência Fogo: R90`
                };
                building.add(pillar);
                buildingComponents.push(pillar);
            });
        }
        
        // --- INSTALAÇÃO 1: Duto de HVAC (Caixa reta - OK) ---
        const hvacDuct = new THREE.Mesh(new THREE.BoxGeometry(buildingWidth, 0.5, 0.5), hvacMaterial.clone());
        hvacDuct.position.set(0, 3.5, 2); 
        hvacDuct.name = `DUTO_HVAC_ANDAR_1`;
        hvacDuct.userData.originalMaterial = hvacDuct.material;
        hvacDuct.userData.details = {
            descricao: `Duto principal de Ventilação - Andar 1`, tamanho: `${buildingWidth} x 0.5 x 0.5`,
            capacidade: "500 CFM", propriedade: "Material: Aço Galvanizado"
        };
        building.add(hvacDuct);
        buildingComponents.push(hvacDuct);

        // --- [NOVO] INSTALAÇÃO 2: Prumada Hidráulica (CANO COM CURVAS) ---
        // 1. Criar um "caminho" (path) para o cano
        const pipePath = new THREE.CatmullRomCurve3([
            new THREE.Vector3(3.5, 0, -3.5),  // Ponto A: Início no térreo
            new THREE.Vector3(3.5, 3.8, -3.5), // Ponto B: Sobe até o andar 1
            new THREE.Vector3(3.5, 3.8, -2.5), // Ponto C: Curva de 90 graus
            new THREE.Vector3(0, 3.8, -2.5),   // Ponto D: Atravessa até o meio
            new THREE.Vector3(-3.5, 3.8, -2.5) // Ponto E: Vai até a Ala B
        ]);
        // 2. Criar a geometria do "Tubo" a partir do caminho
        const pipeGeometry = new THREE.TubeGeometry(pipePath, 32, 0.15, 8, false); // path, segmentos, raio, segmentos radiais
        const plumbingRiser = new THREE.Mesh(pipeGeometry, plumbingMaterial.clone());
        // Não precisa de Posição, pois o caminho já é absoluto
        plumbingRiser.name = `REDE_HIDRAULICA_ANDAR_1`;
        plumbingRiser.userData.originalMaterial = plumbingRiser.material;
        plumbingRiser.userData.details = {
            descricao: `Rede de Água Fria (AF-01) - Andar 1`,
            tamanho: `Diâmetro 0.3m, Comprimento ~10.5m`,
            capacidade: "10 L/s",
            propriedade: "Material: PVC"
        };
        building.add(plumbingRiser);
        buildingComponents.push(plumbingRiser);

        // --- [NOVO] INSTALAÇÃO 3: Duto Elétrico (CANO COM CURVAS) ---
        // 1. Criar o caminho para o duto
        const trayPath = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-3.8, 7.5, 3.8), // Ponto A: Canto (Ala B)
            new THREE.Vector3(-3.8, 7.5, 0),   // Ponto B: Reto
            new THREE.Vector3(-2, 7.5, 0),     // Ponto C: Curva de 90 graus
            new THREE.Vector3(0, 7.5, 0),      // Ponto D: Atravessa
            new THREE.Vector3(3.8, 7.5, 0)     // Ponto E: Chega na outra ponta
        ]);
        // 2. Criar a geometria do "Tubo" (usamos Tubo para Eletroduto/Eletrocalha)
        const trayGeometry = new THREE.TubeGeometry(trayPath, 32, 0.2, 8, false); // Raio 0.2
        const electricalTray = new THREE.Mesh(trayGeometry, electricalMaterial.clone());
        electricalTray.name = `DUTO_ELETRICO_ANDAR_2_ALAB`;
        electricalTray.userData.originalMaterial = electricalTray.material;
        electricalTray.userData.details = {
            descricao: `Duto principal Elétrico (ED-02)`,
            tamanho: `Diâmetro 0.4m, Comprimento ~11.4m`,
            capacidade: "150 cabos",
            propriedade: "Material: Alumínio"
        };
        building.add(electricalTray);
        buildingComponents.push(electricalTray);

        
        // --- Sensores ---
        const sensorGeometry = new THREE.SphereGeometry(0.2, 16, 16);
        const sensorMaterialNormal = new THREE.MeshBasicMaterial({ color: 0xe74c3c }); 
        const sensorMaterialAlert = new THREE.MeshBasicMaterial({ color: 0xff0000 }); 

        // Sensores normais
        const sensorsPositions = [
            new THREE.Vector3(0, 0.5, 0),    // Térreo
            new THREE.Vector3(3.5, 3.8, -3.3), // Sensor na curva do cano de água
            new THREE.Vector3(0, 3.5, 2.5)     // Sensor no duto de HVAC
        ];
        sensorsPositions.forEach(pos => {
            const sensor = new THREE.Mesh(sensorGeometry, sensorMaterialNormal.clone());
            sensor.position.copy(pos); 
            building.add(sensor);
        });

        // Sensor de Alerta (Ala B)
        // Posicionado na curva do Duto Elétrico!
        alertSensor = new THREE.Mesh(sensorGeometry, sensorMaterialAlert.clone());
        alertSensor.position.copy(new THREE.Vector3(-2.2, 7.5, 0)); // Ao lado da curva do duto
        building.add(alertSensor);
        
        // --- Loop de Animação ---
        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime(); 

            if (alertSensor) {
                const pulse = (Math.sin(elapsedTime * 5) + 1) / 2;
                const scale = 1 + pulse * 0.8;
                alertSensor.scale.set(scale, scale, scale);
            }
            controls.update();
            renderer.render(scene, camera);
        }

        window.addEventListener('resize', () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });

        animate();
    }
});
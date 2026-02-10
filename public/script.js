// 3D Global Network Background (Three.js)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('canvas-bg'),
    alpha: true,
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Configuration for interactive state
const sysConfig = {
    speedMultiplier: 1,
    accentColor: 0x22d3ee,
    isHacked: false,
    lastHackTime: 0,
    lastUpgradeTime: 0
};

// Particles & Lines Setup - LARGER UNIVERSE
const particlesCount = 200; // Increased density
const positions = new Float32Array(particlesCount * 3);
const velocities = new Float32Array(particlesCount * 3);
const particleNodes = [];

for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 15; // Increased spread
    positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 15;

    velocities[i * 3] = (Math.random() - 0.5) * 0.01;
    velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.08, // Bigger points
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.8
});

const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particleSystem);

// Lines between connections
const linesGeometry = new THREE.BufferGeometry();
const linesMaterial = new THREE.LineBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.2
});

const lines = new THREE.LineSegments(linesGeometry, linesMaterial);
scene.add(lines);

camera.position.z = 7; // Moved back for wider field of view

// Interaction
const mouse = new THREE.Vector2();
const targetRotation = new THREE.Vector2();

window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    targetRotation.x = mouse.y * 0.2;
    targetRotation.y = mouse.x * 0.2;
});

// Click Interaction (Ripple/Ping)
window.addEventListener('mousedown', () => {
    particlesMaterial.color.setHex(0x8b5cf6);
    linesMaterial.opacity = 0.4;
    setTimeout(() => {
        particlesMaterial.color.setHex(0x38bdf8);
        linesMaterial.opacity = 0.15;
    }, 300);
});

function animate() {
    requestAnimationFrame(animate);

    const positions = particlesGeometry.attributes.position.array;
    const linePositions = [];

    const effectiveMultiplier = sysConfig.isHacked ? 10 : sysConfig.speedMultiplier;

    for (let i = 0; i < particlesCount; i++) {
        positions[i * 3] += velocities[i * 3] * effectiveMultiplier;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * effectiveMultiplier;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * effectiveMultiplier;

        // Bounds check
        // Bounds check - EXPANDED
        if (Math.abs(positions[i * 3]) > 7.5) velocities[i * 3] *= -1;
        if (Math.abs(positions[i * 3 + 1]) > 7.5) velocities[i * 3 + 1] *= -1;
        if (Math.abs(positions[i * 3 + 2]) > 7.5) velocities[i * 3 + 2] *= -1;

        // Find connections for lines
        for (let j = i + 1; j < particlesCount; j++) {
            const dx = positions[i * 3] - positions[j * 3];
            const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
            const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (dist < 1.5) {
                linePositions.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
                linePositions.push(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
            }
        }
    }

    particlesGeometry.attributes.position.needsUpdate = true;
    linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    particleSystem.rotation.x += (targetRotation.x - particleSystem.rotation.x) * 0.05;
    particleSystem.rotation.y += (targetRotation.y - particleSystem.rotation.y) * 0.05;
    lines.rotation.copy(particleSystem.rotation);

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cursor Glow Effect
    const cursorGlow = document.querySelector('.cursor-glow');
    document.addEventListener('mousemove', (e) => {
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    });

    // 2. Terminal Typing Animation
    const terminalBody = document.getElementById('terminal-text');
    const commands = [
        { type: 'line', prompt: 'guest@anshuman:~$', command: 'whoami' },
        { type: 'response', text: 'Anshuman Singh Sisodiya' },
        { type: 'line', prompt: 'guest@anshuman:~$', command: 'cat skills.json' },
        { type: 'response', text: '["AWS", "Kubernetes", "Docker", "Terraform", "CI/CD", "Prometheus"]' },
        { type: 'line', prompt: 'guest@anshuman:~$', command: 'deployment --status' },
        { type: 'response', text: 'Infrastructure as Code: SUCCESS' },
        { type: 'line', prompt: 'guest@anshuman:~$', command: 'tail -f logs/passion.log' },
        { type: 'response', text: '[INFO] Continually learning and automating the world...' }
    ];

    let currentStep = 0;
    
    // Clear terminal initially and start animation
    terminalBody.innerHTML = '';
    
    function typeCommand(stepIndex) {
        if (stepIndex >= commands.length) {
            enableTerminalInput();
            return;
        }

        function enableTerminalInput() {
            const inputLine = document.createElement('div');
            inputLine.className = 'line';
            inputLine.innerHTML = `<span class="prompt">guest@anshuman:~$</span> <span class="input-area" contenteditable="true" spellcheck="false"></span><span class="cursor">_</span>`;
            terminalBody.appendChild(inputLine);
            
            const inputArea = inputLine.querySelector('.input-area');
            inputArea.focus();
            
            // Keep focus on terminal click
            terminalBody.addEventListener('click', () => inputArea.focus());

            inputArea.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const command = inputArea.textContent.trim().toLowerCase();
                    inputArea.removeAttribute('contenteditable');
                    inputLine.querySelector('.cursor').remove();
                    processCommand(command);
                }
            });
        }

        function processCommand(cmd) {
            const output = document.createElement('div');
            output.className = 'response';

            switch(cmd) {
                case 'scan':
                    output.innerHTML = 'Initiating global security audit...';
                    if (window.showAuditor) window.showAuditor();
                    break;
                case 'help':
                    output.innerHTML = `Available commands:<br>- <b>ls</b>: List virtual files<br>- <b>whoami</b>: About me<br>- <b>socials</b>: Connect with me<br>- <b>status</b>: View live infra dashboard<br>- <b>resume</b>: Download my CV<br>- <b>clear</b>: Clear terminal<br>- <b>set-env [dev/prod]</b>: Switch site environment<br>- <b>sudo upgrade</b>: [HIDDEN] System enhancement<br>- <b>hack</b>: [HIDDEN] Matrix mode<br>- <b>deploy</b>: [HIDDEN] Remote pipeline sequence<br>- <b>scan</b>: [NEW] Security systems audit`;
                    break;
                case 'ls':
                    output.innerHTML = `<span style="color: #38bdf8">about.md</span> &nbsp;&nbsp; <span style="color: #38bdf8">projects.sh</span> &nbsp;&nbsp; <span style="color: #27c93f">contact.log</span>`;
                    break;
                case 'cat about.md':
                    output.textContent = 'Passionate DevOps engineer specializing in cloud automation and infrastructure as code.';
                    break;
                case './projects.sh':
                    output.textContent = 'Navigating to projects...';
                    document.querySelector('#projects').scrollIntoView({ behavior: 'smooth' });
                    break;
                case 'socials':
                    output.innerHTML = `GitHub: <a href="https://github.com/Anshuman-Sisodiya" target="_blank" style="color: #38bdf8">@Anshuman-Sisodiya</a><br>LinkedIn: <a href="https://www.linkedin.com/in/anshuman-sisodiya/" target="_blank" style="color: #38bdf8">Anshuman Sisodiya</a>`;
                    break;
                case 'status':
                    output.textContent = 'Opening Grafana Dashboard...';
                    window.open('https://anshuman-sisodiya.duckdns.org/grafana/', '_blank');
                    break;
                case 'resume':
                    output.textContent = 'Downloading resume...';
                    const link = document.createElement('a');
                    link.href = 'resume.pdf';
                    link.download = 'Anshuman_Sisodiya_Resume.pdf';
                    link.click();
                    break;
                case 'hack':
                    const hackNow = Date.now();
                    const hackCooldown = 120000; // 2 minutes
                    const hackRemaining = Math.ceil((hackCooldown - (hackNow - sysConfig.lastHackTime)) / 1000);

                    if (hackRemaining > 0) {
                        output.style.color = '#ff5f56';
                        output.textContent = `FIREWALL LOCKOUT: System cooling down. Try again in ${hackRemaining}s.`;
                    } else {
                        sysConfig.lastHackTime = hackNow;
                        sysConfig.isHacked = true;
                        
                        document.body.classList.add('attack-mode');
                        particlesMaterial.color.setHex(0xff0000);
                        linesMaterial.color.setHex(0xff0000);
                        linesMaterial.opacity = 0.6;
                        
                        output.style.color = '#ff0000';
                        output.innerHTML = 'CRITICAL BREACH...<br>BYPASSING CORE...<br>SYSTEM OVERLOAD...';

                        // Spawn XP Popups
                        for(let i=0; i<10; i++) {
                            setTimeout(() => {
                                const popup = document.createElement('div');
                                popup.className = 'xp-popup glitch-window';
                                popup.style.left = Math.random() * (window.innerWidth - 300) + 'px';
                                popup.style.top = Math.random() * (window.innerHeight - 150) + 'px';
                                popup.innerHTML = `
                                    <div class="xp-header">
                                        <span>System Error</span>
                                        <div class="xp-close">X</div>
                                    </div>
                                    <div class="xp-body">
                                        <p>FATAL ERROR: System compromised.</p>
                                        <p style="color: red; font-weight: bold;">HACKED</p>
                                    </div>
                                `;
                                document.body.appendChild(popup);
                                setTimeout(() => popup.remove(), 5000 - (i * 100));
                            }, i * 200);
                        }

                        setTimeout(() => {
                            sysConfig.isHacked = false;
                            document.body.classList.remove('attack-mode');
                            const normalColor = document.body.classList.contains('system-upgraded') ? 0x00ff9d : 0x38bdf8;
                            particlesMaterial.color.setHex(normalColor);
                            linesMaterial.color.setHex(normalColor);
                            linesMaterial.opacity = 0.15;
                        }, 5000);
                    }
                    break;
                case 'sudo upgrade':
                    const upNow = Date.now();
                    const upCooldown = 60000; // 1 minute
                    const upRemaining = Math.ceil((upCooldown - (upNow - sysConfig.lastUpgradeTime)) / 1000);

                    if (upRemaining > 0) {
                        output.style.color = '#ff5f56';
                        output.textContent = `OVERHEAT WARNING: Hardware cooling down. Try again in ${upRemaining}s.`;
                    } else {
                        sysConfig.lastUpgradeTime = upNow;
                        document.body.classList.add('system-upgraded');
                        sysConfig.speedMultiplier = 2.5;
                        sysConfig.accentColor = 0x00ff9d;
                        particlesMaterial.color.setHex(sysConfig.accentColor);
                        linesMaterial.color.setHex(sysConfig.accentColor);
                        
                        output.innerHTML = '<span style="color: #00ff9d">SYSTEM OVERCLOCKED: Overdrive mode active for 10s.</span>';

                        setTimeout(() => {
                            document.body.classList.remove('system-upgraded');
                            sysConfig.speedMultiplier = 1;
                            sysConfig.accentColor = 0x38bdf8;
                            particlesMaterial.color.setHex(sysConfig.accentColor);
                            linesMaterial.color.setHex(sysConfig.accentColor);
                            
                            const revertMsg = document.createElement('div');
                            revertMsg.className = 'response';
                            revertMsg.textContent = 'SYSTEM CONFIGURED: Overdrive completed. Reverting to safe mode.';
                            terminalBody.appendChild(revertMsg);
                        }, 10000);
                    }
                    break;
                case 'coffee':
                    output.textContent = 'Error: Coffee reservoir at 12%. Please refill to continue coding.';
                    break;
                case 'clear':
                    terminalBody.innerHTML = '';
                    enableTerminalInput();
                    return;
                case 'deploy':
                    output.innerHTML = 'Executing remote deployment sequence...';
                    if (deployBtn) deployBtn.click();
                    break;
                case 'whoami':
                    output.textContent = 'Anshuman Singh Sisodiya - DevOps Explorer.';
                    break;
                case 'set-env dev':
                    document.body.classList.remove('prod-mode');
                    document.body.classList.add('dev-mode');
                    sysConfig.accentColor = 0x38bdf8;
                    particlesMaterial.color.setHex(sysConfig.accentColor);
                    linesMaterial.color.setHex(sysConfig.accentColor);
                    output.innerHTML = '<span style="color: #38bdf8">ENVIRONMENT SET: development. Wireframe grid enabled.</span>';
                    break;
                case 'set-env prod':
                    document.body.classList.remove('dev-mode');
                    document.body.classList.add('prod-mode');
                    sysConfig.accentColor = 0xfbbf24; // Gold
                    particlesMaterial.color.setHex(sysConfig.accentColor);
                    linesMaterial.color.setHex(sysConfig.accentColor);
                    output.innerHTML = '<span style="color: #fbbf24">ENVIRONMENT SET: production. Premium high-gloss enabled.</span>';
                    break;
                case 'set-env':
                    output.textContent = 'Usage: set-env [dev/prod]';
                    break;
                case '':
                    output.textContent = '';
                    break;
                default:
                    output.textContent = `Command not found: ${cmd}. Type 'help' for options.`;
            }

            terminalBody.appendChild(output);
            enableTerminalInput();
        }

        const step = commands[stepIndex];
        
        if (step.type === 'line') {
            const line = document.createElement('div');
            line.className = 'line';
            line.innerHTML = `<span class="prompt">${step.prompt}</span> <span class="command"></span>`;
            terminalBody.appendChild(line);
            
            const commandSpan = line.querySelector('.command');
            let charIndex = 0;
            
            const interval = setInterval(() => {
                commandSpan.textContent += step.command[charIndex];
                charIndex++;
                if (charIndex === step.command.length) {
                    clearInterval(interval);
                    setTimeout(() => typeCommand(stepIndex + 1), 500);
                }
            }, 100);
        } else {
            const response = document.createElement('div');
            response.className = 'response';
            response.textContent = step.text;
            terminalBody.appendChild(response);
            setTimeout(() => typeCommand(stepIndex + 1), 300);
        }
    }

    // Start terminal animation after a short delay
    setTimeout(() => typeCommand(0), 1000);

    // 3. Scroll Reveal Animation
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
            }
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden');
        observer.observe(section);
    });

    // 4. Smooth Scrolling for Nav Links
    document.querySelectorAll('nav a').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // 5. Contact Form Submission (Mock)
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = 'Message Sent!';
            btn.style.background = '#27c93f';
            contactForm.reset();
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 3000);
        });
    }
    // 6. Three.js Skills Globe (JARVIS/ULTRON Orange Edition with GLSL Shaders)
    const globeContainer = document.getElementById('skills-globe-container');
    if (globeContainer) {
        const skills = [
            'AWS', 'Kubernetes', 'Docker', 'Terraform', 
            'Ansible', 'Jenkins', 'Python', 'Linux', 
            'Prometheus', 'Grafana', 'Git', 'Nginx',
            'MongoDB', 'PostgreSQL', 'CloudFlare', 'Redis'
        ];

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, globeContainer.offsetWidth / globeContainer.offsetHeight, 0.1, 2000);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        
        renderer.setSize(globeContainer.offsetWidth, globeContainer.offsetHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        globeContainer.appendChild(renderer.domElement);

        const group = new THREE.Group();
        scene.add(group);

        const radius = 320; // Slightly larger for better spacing
        const jarvisColor = new THREE.Color('#ff9d00');

        // --- GLSL SHADER CODE ---
        const jarvisVertexShader = `
            varying vec2 vUv;
            varying vec3 vPosition;
            void main() {
                vUv = uv;
                vPosition = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;

        const jarvisFragmentShader = `
            uniform float uTime;
            uniform vec3 uColor;
            varying vec2 vUv;
            varying vec3 vPosition;

            void main() {
                // Scanning line effect
                float scanLine = smoothstep(0.4, 0.5, sin(vPosition.y * 0.1 + uTime * 2.0));
                
                // Holographic flickering noise
                float flicker = fract(sin(uTime * 100.0) * 43758.5453);
                flicker = step(0.98, flicker) * 0.15; // Slightly subtler flicker

                // Border glow
                float dist = length(vUv - 0.5);
                float alpha = (0.15 + 0.1 * scanLine) * (1.0 - dist);
                
                vec3 finalColor = uColor + (scanLine * 0.15) + flicker;
                gl_FragColor = vec4(finalColor, alpha + flicker);
            }
        `;

        // 1. Core Neural Structure
        const neuralGroup = new THREE.Group();
        group.add(neuralGroup);

        // 2. Holographic Rings with Shaders
        const createShaderRing = (r, tiltX, tiltZ, speed) => {
            const geometry = new THREE.RingGeometry(r, r + 5, 64);
            const material = new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: 0 },
                    uColor: { value: jarvisColor }
                },
                vertexShader: jarvisVertexShader,
                fragmentShader: jarvisFragmentShader,
                transparent: true,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false // Prevent clipping text
            });
            const ring = new THREE.Mesh(geometry, material);
            ring.rotation.x = tiltX;
            ring.rotation.z = tiltZ;
            group.add(ring);
            return { mesh: ring, speed, material };
        };

        const rings = [
            createShaderRing(radius + 15, Math.PI / 2, 0, 0.01),
            createShaderRing(radius + 25, Math.PI / 4, Math.PI / 4, -0.015),
            createShaderRing(radius - 15, 0, Math.PI / 2, 0.005)
        ];

        // 3. Central Shader Core
        const coreGeom = new THREE.SphereGeometry(60, 64, 64);
        const coreShaderMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColor: { value: jarvisColor }
            },
            vertexShader: jarvisVertexShader,
            fragmentShader: `
                uniform float uTime;
                uniform vec3 uColor;
                varying vec3 vPosition;
                void main() {
                    float noise = sin(vPosition.x * 0.1 + uTime) * cos(vPosition.y * 0.1 + uTime);
                    float scan = smoothstep(0.8, 1.0, sin(vPosition.y * 0.05 + uTime * 3.0));
                    gl_FragColor = vec4(uColor, (0.2 + scan * 0.3) * (1.0 - length(vPosition)/120.0));
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const core = new THREE.Mesh(coreGeom, coreShaderMaterial);
        group.add(core);

        const nodeObjects = [];

        const createTextCanvas = (text) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 512;
            canvas.height = 128;
            
            ctx.font = 'Bold 65px JetBrains Mono';
            ctx.textAlign = 'center';
            
            // Outer Glow for text
            ctx.shadowColor = '#ff9d00';
            ctx.shadowBlur = 15;
            
            // Dark Stroke for contrast
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 12;
            ctx.strokeText(text, 256, 80);
            
            // White Fill for readability (Tony Stark style)
            ctx.fillStyle = '#ffffff';
            ctx.fillText(text, 256, 80);
            
            return canvas;
        };

        skills.forEach((skill, i) => {
            const phi = Math.acos(-1 + (2 * i) / skills.length);
            const theta = Math.sqrt(skills.length * Math.PI) * phi;
            const x = radius * Math.cos(theta) * Math.sin(phi);
            const y = radius * Math.sin(theta) * Math.sin(phi);
            const z = radius * Math.cos(phi);

            const canvas = createTextCanvas(skill);
            const texture = new THREE.CanvasTexture(canvas);
            const material = new THREE.SpriteMaterial({ 
                map: texture, 
                transparent: true, 
                opacity: 1.0, // Full opacity for text
                blending: THREE.NormalBlending // Normal blending for better readability
            });
            const sprite = new THREE.Sprite(material);
            sprite.position.set(x, y, z);
            sprite.scale.set(160, 40, 1); // Larger sprites
            sprite.userData = { skill, originalScale: {x: 160, y: 40} };
            group.add(sprite);
            nodeObjects.push(sprite);

            const lineGeom = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(x, y, z)
            ]);
            const lineMat = new THREE.LineBasicMaterial({ color: '#ff9d00', transparent: true, opacity: 0.15 });
            group.add(new THREE.Line(lineGeom, lineMat));
        });

        camera.position.z = 700;

        let targetRotationX = 0, targetRotationY = 0;
        let isDragging = false, prevX = 0, prevY = 0;

        globeContainer.addEventListener('mousedown', (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
        window.addEventListener('mouseup', () => { isDragging = false; });
        globeContainer.addEventListener('mousemove', (e) => {
            if (isDragging) {
                targetRotationY += (e.clientX - prevX) * 0.01;
                targetRotationX += (e.clientY - prevY) * 0.01;
                prevX = e.clientX; prevY = e.clientY;
            } else {
                const rect = globeContainer.getBoundingClientRect();
                const mouse = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
                const raycaster = new THREE.Raycaster();
                raycaster.setFromCamera(mouse, camera);
                const hits = raycaster.intersectObjects(nodeObjects);
                nodeObjects.forEach(n => { n.material.opacity = 0.7; n.scale.set(120, 30, 1); });
                if (hits.length > 0) { hits[0].object.material.opacity = 1.0; hits[0].object.scale.set(150, 38, 1); }
            }
        });

        const animate = () => {
            requestAnimationFrame(animate);
            const time = performance.now() * 0.001;
            
            group.rotation.y += (targetRotationY - group.rotation.y) * 0.05;
            group.rotation.x += (targetRotationX - group.rotation.x) * 0.05;
            if (!isDragging) { targetRotationY += 0.002; targetRotationX += 0.001; }

            rings.forEach(r => { 
                r.mesh.rotation.z += r.speed; 
                r.material.uniforms.uTime.value = time;
            });
            coreShaderMaterial.uniforms.uTime.value = time;

            renderer.render(scene, camera);
        };
        animate();
    }

    // 7. Infrastructure Status Pulse
    const updateStats = async () => {
        try {
            const response = await fetch('/api/system-stats');
            const data = await response.json();
            
            if (data.error) throw new Error(data.error);

            document.getElementById('cpu-load').textContent = `${data.cpu}%`;
            document.getElementById('ram-usage').textContent = `${data.ram}%`;
            
            // Format uptime
            const uptimeSeconds = data.uptime;
            const days = Math.floor(uptimeSeconds / (24 * 3600));
            const hours = Math.floor((uptimeSeconds % (24 * 3600)) / 3600);
            document.getElementById('uptime').textContent = `${days}d ${hours}h`;

            // Update status text
            const statusText = document.querySelector('.status-text');
            const pulseDot = document.querySelector('.pulse-dot');
            statusText.textContent = 'Infrastructure: Healthy';
            pulseDot.style.backgroundColor = '#27c93f';
        } catch (error) {
            console.error('Failed to fetch system stats:', error);
            document.querySelector('.status-text').textContent = 'Infrastructure: Offline';
            document.querySelector('.pulse-dot').style.backgroundColor = '#ff5f56';
        }
    };

    // Initial fetch and set interval
    updateStats();
    setInterval(updateStats, 30000); // Update every 30 seconds

    // 8. Circuit Timeline Signal Logic
    const timeline = document.querySelector('.timeline');
    const signal = document.querySelector('.timeline-signal');
    const timelineItems = document.querySelectorAll('.timeline-item');

    if (timeline && signal) {
        window.addEventListener('scroll', () => {
            const rect = timeline.getBoundingClientRect();
            const viewHeight = window.innerHeight;
            
            // Calculate how much of the timeline is on screen
            const start = rect.top - (viewHeight * 0.7);
            const timelineHeight = rect.height;
            const progress = Math.min(Math.max(-start / timelineHeight, 0), 1);
            
            // Move signal
            signal.style.transform = `translateY(${progress * timelineHeight}px)`;

            // Activate nodes as signal passes
            timelineItems.forEach((item, index) => {
                const itemRect = item.getBoundingClientRect();
                if (itemRect.top < viewHeight * 0.7) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });
        });
    }
    // 9. Architect Sandbox Logic (Mission 1)
    const logWindow = document.getElementById('instance-log-window');
    const logContent = document.getElementById('log-content');
    const logTitle = document.getElementById('log-title');
    let activeIntervals = [];

    const clearAllIntervals = () => {
        activeIntervals.forEach(clearInterval);
        activeIntervals = [];
    };

    window.showInstanceLogs = (id) => {
        clearAllIntervals();
        logWindow.classList.remove('hidden');
        logTitle.textContent = `Logs: ${id}`;
        logContent.innerHTML = '';
        
        const logs = [
            `[${new Date().toLocaleTimeString()}] Initializing connection to ${id}...`,
            `[${new Date().toLocaleTimeString()}] Health Check: PASS`,
            `[${new Date().toLocaleTimeString()}] CPU Load: ${(Math.random() * 20 + 5).toFixed(2)}%`,
            `[${new Date().toLocaleTimeString()}] Memory Usage: ${(Math.random() * 30 + 40).toFixed(2)}%`,
            `[${new Date().toLocaleTimeString()}] Listening on port 80...`,
            `[${new Date().toLocaleTimeString()}] Incoming traffic from ALB detected.`
        ];

        let i = 0;
        const interval = setInterval(() => {
            if (i < logs.length) {
                const entry = document.createElement('div');
                entry.className = `log-entry ${i === 1 ? 'success' : 'info'}`;
                entry.textContent = logs[i];
                logContent.appendChild(entry);
                logContent.scrollTop = logContent.scrollHeight;
                i++;
            } else {
                clearInterval(interval);
                const extraInterval = setInterval(() => {
                    if (logWindow.classList.contains('hidden')) {
                        clearInterval(extraInterval);
                        return;
                    }
                    const entry = document.createElement('div');
                    entry.className = 'log-entry';
                    entry.textContent = `[${new Date().toLocaleTimeString()}] Handling HTTP 200 GET /api/v1/health`;
                    logContent.appendChild(entry);
                    logContent.scrollTop = logContent.scrollHeight;
                }, 3000);
                activeIntervals.push(extraInterval);
            }
        }, 300);
        activeIntervals.push(interval);
    };

    window.hideLogs = () => {
        logWindow.classList.add('hidden');
        clearAllIntervals();
    };

    window.showGenericStats = (title, stats) => {
        clearAllIntervals();
        logWindow.classList.remove('hidden');
        logTitle.textContent = title;
        logContent.innerHTML = '';
        
        stats.forEach((stat, i) => {
            const t = setTimeout(() => {
                const entry = document.createElement('div');
                entry.className = 'log-entry success';
                entry.textContent = `[STAT] ${stat}`;
                logContent.appendChild(entry);
                logContent.scrollTop = logContent.scrollHeight;
            }, i * 200);
            activeIntervals.push(t);
        });
    };

    // 10. CI/CD Rocket Launch Logic (Mission 2)
    const deployBtn = document.getElementById('global-deploy-btn');
    const pipelineOverlay = document.getElementById('pipeline-overlay');
    const pipelineLogs = document.getElementById('pipeline-logs');
    const rocketContainer = document.getElementById('rocket-container');
    const pipelineStatus = document.querySelector('.pipeline-status');

    let pipelineInProgress = false;

    const pipelineSteps = [
        { id: 'build', name: 'Building Container', duration: 2000, log: 'Docker build -t portfolio:latest .' },
        { id: 'test', name: 'Running Unit Tests', duration: 2500, log: 'npm test -- --coverage' },
        { id: 'security', name: 'Scanning Vulnerabilities', duration: 2000, log: 'trivy image portfolio:latest' },
        { id: 'deploy', name: 'Pushing to Registry', duration: 2000, log: 'aws ecr get-login-password | docker push...' }
    ];

    const addPipelineLog = (text) => {
        const line = document.createElement('div');
        line.textContent = `> ${text}`;
        pipelineLogs.appendChild(line);
        pipelineLogs.scrollTop = pipelineLogs.scrollHeight;
    };

    const runPipelineStep = async (stepIndex) => {
        if (stepIndex >= pipelineSteps.length) {
            pipelineStatus.textContent = 'SUCCESS';
            pipelineStatus.style.borderColor = '#00ff9d';
            pipelineStatus.style.color = '#00ff9d';
            addPipelineLog('PIPELINE COMPLETE. TRIGGERING DEPLOYMENT...');
            
            setTimeout(() => {
                pipelineOverlay.classList.add('hidden');
                launchRocket();
            }, 1000);
            return;
        }

        const step = pipelineSteps[stepIndex];
        const stepEl = document.querySelector(`.p-step[data-step="${step.id}"]`);
        stepEl.classList.add('active');
        pipelineStatus.textContent = `RUNNING: ${step.id.toUpperCase()}`;
        addPipelineLog(step.log);

        const progress = stepEl.querySelector('.p-progress');
        let startTime = Date.now();
        
        const updateProgress = () => {
            let elapsed = Date.now() - startTime;
            let percent = Math.min((elapsed / step.duration) * 100, 100);
            progress.style.setProperty('--progress-width', `${percent}%`); // Using CSS variable for cleaner updates
            
            // Manual style update for broader compatibility
            const progressFill = progress.querySelector('::after') || progress; 
            // Since we can't easily target pseudo-elements in JS, we use a CSS variable in style.css or update a property.
            // I'll update the style.css to use a variable for width.
            
            if (percent < 100) {
                requestAnimationFrame(updateProgress);
            } else {
                stepEl.classList.remove('active');
                stepEl.classList.add('completed');
                setTimeout(() => runPipelineStep(stepIndex + 1), 500);
            }
        };

        // Let's refine the progress bar logic in style.css next turn if needed, 
        // but for now, I'll use a standard style update on a child element if I had one.
        // Actually, let's just use the p-progress element's width indirectly via a child added now.
        progress.innerHTML = '<div class="progress-fill"></div>';
        const fill = progress.querySelector('.progress-fill');
        fill.style.height = '100%';
        fill.style.width = '0%';
        fill.style.backgroundColor = 'var(--primary-color)';
        fill.style.transition = 'width 0.1s linear';

        const animateFill = () => {
            let elapsed = Date.now() - startTime;
            let percent = Math.min((elapsed / step.duration) * 100, 100);
            fill.style.width = `${percent}%`;
            if (percent < 100) {
                requestAnimationFrame(animateFill);
            } else {
                fill.style.backgroundColor = '#00ff9d';
                stepEl.classList.remove('active');
                stepEl.classList.add('completed');
                setTimeout(() => runPipelineStep(stepIndex+1), 500);
            }
        };
        animateFill();
    };

    const launchRocket = () => {
        rocketContainer.classList.remove('hidden');
        const flash = document.querySelector('.launch-flash');
        const versionBadge = document.querySelector('.site-version');
        
        // Phase 1: Ignition & Rumble
        document.body.classList.add('shake');
        if (flash) flash.classList.add('active');
        sysConfig.speedMultiplier = 8; // White hot speed
        
        setTimeout(() => {
            // Phase 2: Launch
            document.body.classList.remove('shake');
            if (flash) flash.classList.remove('active');
            rocketContainer.classList.add('launch');
            
            // Add a "Deployed" notification
            setTimeout(() => {
                const newVersion = `v2.4.${Math.floor(Math.random() * 100)}`;
                versionBadge.textContent = `BUILD: ${newVersion}-STABLE`;
                
                const toast = document.createElement('div');
                toast.style.position = 'fixed';
                toast.style.bottom = '30px';
                toast.style.right = '30px';
                toast.style.background = '#00ff9d';
                toast.style.color = '#0f172a';
                toast.style.padding = '15px 25px';
                toast.style.borderRadius = '10px';
                toast.style.fontWeight = '800';
                toast.style.zIndex = '10007';
                toast.innerHTML = `<i class="fas fa-check-circle"></i> Production ${newVersion} Live!`;
                document.body.appendChild(toast);
                
                // Revert background speed slowly
                const revertSpeed = setInterval(() => {
                    if (sysConfig.speedMultiplier > 1) {
                        sysConfig.speedMultiplier -= 0.5;
                    } else {
                        sysConfig.speedMultiplier = 1;
                        clearInterval(revertSpeed);
                    }
                }, 100);

                setTimeout(() => {
                    rocketContainer.classList.add('hidden');
                    rocketContainer.classList.remove('launch');
                    toast.style.opacity = '0';
                    setTimeout(() => toast.remove(), 500);
                    pipelineInProgress = false;
                }, 4000);
            }, 2000);
        }, 1000); // 1 second of rumble before launch
    };

    if (deployBtn) {
        deployBtn.addEventListener('click', () => {
            if (pipelineInProgress) return;
            pipelineInProgress = true;
            
            // Reset UI
            document.querySelectorAll('.p-step').forEach(s => {
                s.classList.remove('active', 'completed');
                const p = s.querySelector('.p-progress');
                if(p) p.innerHTML = '';
            });
            pipelineLogs.innerHTML = '> Initializing pipeline...';
            pipelineOverlay.classList.remove('hidden');
            
            setTimeout(() => runPipelineStep(0), 1000);
        });
    }

    // 11. Security Auditor Logic (Mission 3)
    const auditorOverlay = document.getElementById('auditor-overlay');
    const auditResults = document.getElementById('audit-results');
    const scoreVal = document.getElementById('score-val');
    const auditStatus = document.getElementById('audit-status');

    let auditInProgress = false;

    const auditChecks = [
        { name: 'SSL Certificate', status: 'SECURE', detail: 'DigiCert SHA2 High Assurance' },
        { name: 'Port 80 (HTTP)', status: 'REDIRECT', detail: 'Permanent 301 to HTTPS' },
        { name: 'Port 443 (HTTPS)', status: 'SECURE', detail: 'TLS v1.3 / AES-256' },
        { name: 'Nginx Version', status: 'HIDDEN', detail: 'server_tokens off;' },
        { name: 'WAF Protection', status: 'SECURE', detail: 'AWS WAF / Managed Rules' },
        { name: 'DDoS Mitigation', status: 'ACTIVE', detail: 'CloudFront Edge Shield' },
        { name: 'Security Headers', status: 'SECURE', detail: 'HSTS / CSP / X-Frame-Options' }
    ];

    window.showAuditor = () => {
        if (auditInProgress) return;
        auditorOverlay.classList.remove('hidden');
        runAudit();
    };

    window.closeAuditor = () => {
        auditorOverlay.classList.add('hidden');
    };

    const runAudit = async () => {
        auditInProgress = true;
        auditResults.innerHTML = '';
        scoreVal.textContent = '--';
        auditStatus.textContent = 'SCANNING...';
        
        for (let i = 0; i < auditChecks.length; i++) {
            await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
            const check = auditChecks[i];
            const item = document.createElement('div');
            item.className = 'audit-item';
            item.innerHTML = `
                <span>${check.name}</span>
                <span class="status ${check.status === 'SECURE' ? 'secure' : 'warn'}">${check.status}</span>
            `;
            auditResults.appendChild(item);
            auditResults.scrollTop = auditResults.scrollHeight;
        }

        setTimeout(() => {
            auditStatus.textContent = 'COMPLETED';
            scoreVal.textContent = '98/100';
            const finalLine = document.createElement('div');
            finalLine.style.marginTop = '10px';
            finalLine.style.color = '#00ff9d';
            finalLine.textContent = '> System hardened. No vulnerabilities found.';
            auditResults.appendChild(finalLine);
            auditInProgress = false;
        }, 500);
    };
});

// Add these classes to CSS via JS for reveal effect
document.head.insertAdjacentHTML('beforeend', `
<style>
    .hidden { opacity: 0; transform: translateY(30px); transition: all 0.8s ease-out; }
    .reveal { opacity: 1; transform: translateY(0); }
</style>
`);

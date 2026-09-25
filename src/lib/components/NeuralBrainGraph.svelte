<script lang="ts">
	import { onMount } from 'svelte';
	import type {
		NeuralGraphData,
		NeuralNode,
		SynapseLink,
		ActionPotential
	} from '$lib/types/github';

	interface Props {
		initialData?: NeuralGraphData | null;
		compact?: boolean;
		showTitle?: boolean;
	}

	let { initialData = null, compact = false, showTitle = true }: Props = $props();

	// State
	let containerEl = $state<HTMLDivElement | null>(null);
	let canvasWrapperEl = $state<HTMLDivElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);

	let nodes = $state<NeuralNode[]>([]);
	let links = $state<SynapseLink[]>([]);
	let stats = $state<NeuralGraphData['stats']>({
		totalNeurons: 0,
		totalSynapses: 0,
		dominantLanguage: 'TypeScript',
		lastPushedRepo: '',
		lastPushedAt: ''
	});
	let lastFetched = $state<string>('');

	// Action Potentials (Traveling electrical impulses)
	let actionPotentials: ActionPotential[] = [];

	// Interaction state
	let hoveredNode = $state<NeuralNode | null>(null);
	let selectedNode = $state<NeuralNode | null>(null);
	let tooltipPos = $state<{ x: number; y: number } | null>(null);
	let isSyncing = $state<boolean>(false);
	let filterLanguage = $state<string>('all');
	let searchQuery = $state<string>('');
	let synaptogenesisNotification = $state<string | null>(null);
	let notificationTimeout: ReturnType<typeof setTimeout> | null = null;

	// Viewport Pan & Zoom
	let panX = $state<number>(0);
	let panY = $state<number>(0);
	let zoom = $state<number>(1);
	let isPanning = false;
	let startPanMouseX = 0;
	let startPanMouseY = 0;
	let draggedNode = $state<NeuralNode | null>(null);

	// Animation frame
	let animationFrameId: number | null = null;
	let width = 900;
	let height = 600;
	let dpr = 1;

	// Initialize data
	function loadGraph(data: NeuralGraphData) {
		nodes = data.nodes.map((n) => ({ ...n }));
		links = data.links.map((l) => ({ ...l }));
		stats = { ...data.stats };
		lastFetched = data.lastFetched;

		// Seed initial action potentials
		actionPotentials = [];
		for (let i = 0; i < Math.min(16, links.length); i++) {
			const link = links[Math.floor(Math.random() * links.length)];
			if (link) {
				actionPotentials.push({
					id: `ap-${i}-${Date.now()}`,
					sourceId: link.source,
					targetId: link.target,
					progress: Math.random(),
					speed: 0.004 + Math.random() * 0.007,
					size: 2.5 + Math.random() * 1.5,
					color: '#6ee7b7'
				});
			}
		}
	}

	async function refreshFromGitHub() {
		if (isSyncing) return;
		isSyncing = true;
		try {
			const res = await fetch('/api/github/repos?refresh=true');
			if (res.ok) {
				const freshData: NeuralGraphData = await res.json();
				loadGraph(freshData);
				triggerNotification('⚡ Neural Synapses Synchronized with GitHub API.');
			}
		} catch (err) {
			console.error('Failed to sync GitHub graph:', err);
		} finally {
			isSyncing = false;
		}
	}

	// Trigger a simulated push to showcase "when pushed another it will act as another neuron in a brain"
	function simulatePush() {
		const simulatedNames = [
			'Quantum_Neural_Compiler',
			'Bio_Synapse_Engine',
			'Autonomous_Code_Architect',
			'Holographic_Spatial_UI',
			'Zero_Trust_Sentinel_Core'
		];
		const randIndex = Math.floor(Math.random() * simulatedNames.length);
		const newName = `${simulatedNames[randIndex]}_${Math.floor(Math.random() * 90 + 10)}`;
		const newLang = randIndex % 2 === 0 ? 'TypeScript' : 'Python';

		// Create a new neuron
		const angle = Math.random() * Math.PI * 2;
		const spawnDist = 180 + Math.random() * 120;
		const centerX = 450;
		const centerY = 300;
		const targetX = centerX + Math.cos(angle) * spawnDist;
		const targetY = centerY + Math.sin(angle) * (spawnDist * 0.7);

		const newNode: NeuralNode = {
			id: newName,
			name: newName,
			repo: {
				id: Date.now(),
				name: newName,
				fullName: `LayaungHtut/${newName}`,
				htmlUrl: `https://github.com/LayaungHtut/${newName}`,
				description:
					'Newly generated neural repository. Synaptogenesis triggered via GitHub push event.',
				fork: false,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				pushedAt: new Date().toISOString(),
				language: newLang,
				stars: 1,
				forks: 0,
				openIssues: 0,
				topics: ['neural', 'autonomous', 'synapse'],
				size: 180
			},
			x: targetX + (Math.random() - 0.5) * 40,
			y: targetY + (Math.random() - 0.5) * 40,
			vx: (Math.random() - 0.5) * 6,
			vy: (Math.random() - 0.5) * 6,
			radius: 18,
			color: newLang === 'TypeScript' ? '#6ee7b7' : '#818cf8',
			pulsePhase: 0,
			activityLevel: 1.0,
			lobe: newLang === 'TypeScript' ? 'frontal' : 'left-hemisphere',
			targetX,
			targetY,
			isRecentPush: true
		};

		nodes.push(newNode);

		// Form synaptic connections with 3 closest existing nodes
		const closest = [...nodes]
			.filter((n) => n.id !== newNode.id)
			.sort((a, b) => {
				const da = Math.hypot(a.x - newNode.x, a.y - newNode.y);
				const db = Math.hypot(b.x - newNode.x, b.y - newNode.y);
				return da - db;
			})
			.slice(0, 3);

		for (const target of closest) {
			const linkId = `${newNode.id}--${target.id}`;
			links.push({
				id: linkId,
				source: newNode.id,
				target: target.id,
				strength: 1.2,
				reason: 'cluster',
				curvature: (Math.random() - 0.5) * 0.4
			});

			// Fire action potentials immediately from the new neuron!
			for (let p = 0; p < 2; p++) {
				actionPotentials.push({
					id: `sim-ap-${Date.now()}-${p}`,
					sourceId: newNode.id,
					targetId: target.id,
					progress: 0,
					speed: 0.008 + Math.random() * 0.006,
					size: 4,
					color: '#6ee7b7'
				});
			}
		}

		stats.totalNeurons = nodes.length;
		stats.totalSynapses = links.length;
		stats.lastPushedRepo = newName;
		stats.lastPushedAt = new Date().toISOString();

		selectedNode = newNode;

		triggerNotification(
			`⚡ Synaptogenesis Alert: Repository "${newName}" pushed! New neuron synthesized into the cortex.`
		);
	}

	function triggerNotification(msg: string) {
		synaptogenesisNotification = msg;
		if (notificationTimeout) clearTimeout(notificationTimeout);
		notificationTimeout = setTimeout(() => {
			synaptogenesisNotification = null;
		}, 6000);
	}

	function fireManualPulse(sourceNode: NeuralNode) {
		const connectedLinks = links.filter(
			(l) => l.source === sourceNode.id || l.target === sourceNode.id
		);
		for (const link of connectedLinks) {
			const targetId = link.source === sourceNode.id ? link.target : link.source;
			actionPotentials.push({
				id: `pulse-${Date.now()}-${Math.random()}`,
				sourceId: sourceNode.id,
				targetId,
				progress: 0,
				speed: 0.012,
				size: 4.5,
				color: sourceNode.color
			});
		}
	}

	function resetView() {
		if (!canvasEl) return;
		const rect = canvasEl.getBoundingClientRect();
		width = rect.width;
		height = rect.height;
		zoom = Math.min(width / 950, height / 640, 1.15);
		panX = (width - 900 * zoom) / 2;
		panY = (height - 600 * zoom) / 2;
	}

	// Physics and rendering loop
	function updatePhysics() {
		const nodeMap: Record<string, NeuralNode> = {};
		for (const node of nodes) {
			nodeMap[node.id] = node;
		}

		const springConstant = 0.0018;
		const repulsionConstant = 750;
		const damping = 0.88;
		const centerGravity = 0.018;

		// 1. Attractor towards anatomical lobe target
		for (const node of nodes) {
			if (node === draggedNode) continue;
			const dx = node.targetX - node.x;
			const dy = node.targetY - node.y;
			node.vx += dx * centerGravity;
			node.vy += dy * centerGravity;

			// Idle brownian drift
			node.pulsePhase += 0.025;
			node.vx += Math.sin(node.pulsePhase) * 0.08;
			node.vy += Math.cos(node.pulsePhase * 0.8) * 0.08;
		}

		// 2. Node-node repulsion (Coulomb)
		for (let i = 0; i < nodes.length; i++) {
			for (let j = i + 1; j < nodes.length; j++) {
				const n1 = nodes[i];
				const n2 = nodes[j];
				const dx = n2.x - n1.x;
				const dy = n2.y - n1.y;
				const distSq = dx * dx + dy * dy;
				const minDist = n1.radius + n2.radius + 15;

				if (distSq < minDist * minDist || distSq < 15000) {
					const dist = Math.max(Math.sqrt(distSq), 1);
					const force = (repulsionConstant / (distSq + 200)) * (n1.lobe === n2.lobe ? 0.8 : 1.2);
					const fx = (dx / dist) * force;
					const fy = (dy / dist) * force;

					if (n1 !== draggedNode) {
						n1.vx -= fx;
						n1.vy -= fy;
					}
					if (n2 !== draggedNode) {
						n2.vx += fx;
						n2.vy += fy;
					}
				}
			}
		}

		// 3. Synapse spring tension (Hooke)
		for (const link of links) {
			const s = nodeMap[link.source];
			const t = nodeMap[link.target];
			if (!s || !t) continue;

			const dx = t.x - s.x;
			const dy = t.y - s.y;
			const dist = Math.sqrt(dx * dx + dy * dy) || 1;
			const restLength = link.reason === 'inter-hemisphere' ? 140 : 85;
			const force = (dist - restLength) * springConstant * link.strength;

			const fx = (dx / dist) * force;
			const fy = (dy / dist) * force;

			if (s !== draggedNode) {
				s.vx += fx;
				s.vy += fy;
			}
			if (t !== draggedNode) {
				t.vx -= fx;
				t.vy -= fy;
			}
		}

		// 4. Integrate velocities
		for (const node of nodes) {
			if (node === draggedNode) continue;
			node.vx *= damping;
			node.vy *= damping;
			node.x += node.vx;
			node.y += node.vy;
		}

		// 5. Update Action Potentials
		for (let i = actionPotentials.length - 1; i >= 0; i--) {
			const ap = actionPotentials[i];
			ap.progress += ap.speed;
			if (ap.progress >= 1) {
				// Re-loop with a random link or remove
				if (Math.random() < 0.8 && links.length > 0) {
					const nextLink = links[Math.floor(Math.random() * links.length)];
					ap.sourceId = nextLink.source;
					ap.targetId = nextLink.target;
					ap.progress = 0;
					ap.speed = 0.005 + Math.random() * 0.008;
				} else {
					actionPotentials.splice(i, 1);
				}
			}
		}

		// Ensure constant ambient action potentials
		while (actionPotentials.length < Math.min(20, links.length)) {
			const randLink = links[Math.floor(Math.random() * links.length)];
			if (!randLink) break;
			actionPotentials.push({
				id: `ambient-${Math.random()}`,
				sourceId: randLink.source,
				targetId: randLink.target,
				progress: 0,
				speed: 0.004 + Math.random() * 0.007,
				size: 2.2 + Math.random() * 1.5,
				color: '#6ee7b7'
			});
		}
	}

	function renderCanvas() {
		if (!canvasEl) return;
		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;

		ctx.save();
		ctx.clearRect(0, 0, width, height);

		// Apply pan and zoom
		ctx.translate(panX, panY);
		ctx.scale(zoom, zoom);

		// 1. Draw subtle anatomical Brain Lobe Aura (Cortical Contour)
		drawBrainSilhouette(ctx);

		const nodeMap: Record<string, NeuralNode> = {};
		for (const node of nodes) {
			nodeMap[node.id] = node;
		}

		const isFilterActive = filterLanguage !== 'all' || searchQuery.trim().length > 0;

		function isNodeHighlighted(node: NeuralNode) {
			if (hoveredNode) {
				if (node.id === hoveredNode.id) return true;
				const isConnected = links.some(
					(l) =>
						(l.source === hoveredNode?.id && l.target === node.id) ||
						(l.target === hoveredNode?.id && l.source === node.id)
				);
				return isConnected;
			}
			if (selectedNode) {
				if (node.id === selectedNode.id) return true;
				const isConnected = links.some(
					(l) =>
						(l.source === selectedNode?.id && l.target === node.id) ||
						(l.target === selectedNode?.id && l.source === node.id)
				);
				return isConnected;
			}
			if (filterLanguage !== 'all') {
				const lang = node.repo.language?.toLowerCase() ?? '';
				if (filterLanguage === 'python' && lang === 'python') return true;
				if (filterLanguage === 'svelte' && lang === 'svelte') return true;
				if (filterLanguage === 'typescript' && lang === 'typescript') return true;
				if (filterLanguage === 'frontend' && (lang === 'html' || lang === 'css')) return true;
				return false;
			}
			if (searchQuery.trim().length > 0) {
				const q = searchQuery.toLowerCase();
				return (
					node.name.toLowerCase().includes(q) ||
					(node.repo.description ?? '').toLowerCase().includes(q)
				);
			}
			return true;
		}

		// 2. Draw Synapse Links (Axon Fibers)
		for (const link of links) {
			const s = nodeMap[link.source];
			const t = nodeMap[link.target];
			if (!s || !t) continue;

			const sHighlighted = isNodeHighlighted(s);
			const tHighlighted = isNodeHighlighted(t);
			const isLinkActive = sHighlighted && tHighlighted;

			const opacity =
				isFilterActive || hoveredNode || selectedNode ? (isLinkActive ? 0.75 : 0.06) : 0.22;

			ctx.beginPath();
			ctx.moveTo(s.x, s.y);

			// Curved axon dendrite
			const midX = (s.x + t.x) / 2 + (s.y - t.y) * link.curvature * 0.4;
			const midY = (s.y + t.y) / 2 + (t.x - s.x) * link.curvature * 0.4;
			ctx.quadraticCurveTo(midX, midY, t.x, t.y);

			const strokeColor = link.reason === 'inter-hemisphere' ? '#a78bfa' : s.color;
			ctx.strokeStyle = strokeColor;
			ctx.globalAlpha = opacity;
			ctx.lineWidth = isLinkActive ? 1.8 : 1.0;
			ctx.stroke();
			ctx.globalAlpha = 1.0;
		}

		// 3. Draw Action Potentials (Traveling Electrical Sparks)
		for (const ap of actionPotentials) {
			const s = nodeMap[ap.sourceId];
			const t = nodeMap[ap.targetId];
			if (!s || !t) continue;

			const link = links.find(
				(l) => (l.source === s.id && l.target === t.id) || (l.source === t.id && l.target === s.id)
			);
			const curvature = link ? link.curvature : 0;
			const midX = (s.x + t.x) / 2 + (s.y - t.y) * curvature * 0.4;
			const midY = (s.y + t.y) / 2 + (t.x - s.x) * curvature * 0.4;

			// Quadratic Bezier interpolation
			const tProgress = ap.progress;
			const u = 1 - tProgress;
			const px = u * u * s.x + 2 * u * tProgress * midX + tProgress * tProgress * t.x;
			const py = u * u * s.y + 2 * u * tProgress * midY + tProgress * tProgress * t.y;

			// Draw glowing electric spark
			ctx.save();
			ctx.beginPath();
			ctx.arc(px, py, ap.size, 0, Math.PI * 2);
			ctx.fillStyle = '#ffffff';
			ctx.shadowColor = ap.color;
			ctx.shadowBlur = 10;
			ctx.fill();
			ctx.restore();
		}

		// 4. Draw Neurons (Soma bodies)
		for (const node of nodes) {
			const highlighted = isNodeHighlighted(node);
			const isHovered = hoveredNode?.id === node.id;
			const isSelected = selectedNode?.id === node.id;

			const alpha =
				isFilterActive || hoveredNode || selectedNode ? (highlighted ? 1.0 : 0.18) : 1.0;

			ctx.save();
			ctx.globalAlpha = alpha;

			// Outer Synaptic Glow Aura
			const glowRadius =
				node.radius * (isHovered || isSelected ? 2.4 : 1.6) + Math.sin(node.pulsePhase) * 2;
			const gradient = ctx.createRadialGradient(
				node.x,
				node.y,
				node.radius * 0.3,
				node.x,
				node.y,
				glowRadius
			);
			gradient.addColorStop(0, node.color);
			gradient.addColorStop(1, 'transparent');

			ctx.beginPath();
			ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
			ctx.fillStyle = gradient;
			ctx.globalAlpha = alpha * (isHovered || isSelected ? 0.65 : 0.25);
			ctx.fill();
			ctx.globalAlpha = alpha;

			// Neuron Ring / Active Membrane
			ctx.beginPath();
			ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
			ctx.fillStyle = '#0f172a';
			ctx.strokeStyle = isHovered || isSelected ? '#ffffff' : node.color;
			ctx.lineWidth = isHovered || isSelected ? 2.5 : 1.5;
			ctx.fill();
			ctx.stroke();

			// Core Nucleus dot
			ctx.beginPath();
			ctx.arc(node.x, node.y, node.radius * 0.45, 0, Math.PI * 2);
			ctx.fillStyle = node.color;
			ctx.shadowColor = node.color;
			ctx.shadowBlur = 8;
			ctx.fill();
			ctx.restore();

			// Micro-labels for neurons
			if (zoom > 0.65 || isHovered || isSelected || node.lobe === 'nucleus') {
				ctx.save();
				ctx.globalAlpha = alpha * (isHovered || isSelected ? 1.0 : 0.85);
				ctx.font =
					isHovered || isSelected
						? '600 12px "JetBrains Mono", monospace'
						: '400 10px "JetBrains Mono", monospace';
				ctx.fillStyle = isHovered || isSelected ? '#ffffff' : '#e2e8f0';
				ctx.textAlign = 'center';
				ctx.shadowColor = '#000000';
				ctx.shadowBlur = 4;

				const label =
					node.name.length > 18 && !isHovered && !isSelected
						? `${node.name.slice(0, 16)}…`
						: node.name;
				ctx.fillText(label, node.x, node.y + node.radius + 14);
				ctx.restore();
			}
		}

		ctx.restore();
	}

	function drawBrainSilhouette(ctx: CanvasRenderingContext2D) {
		ctx.save();
		ctx.strokeStyle = 'rgba(110, 231, 183, 0.05)';
		ctx.fillStyle = 'rgba(110, 231, 183, 0.015)';
		ctx.lineWidth = 1;
		ctx.setLineDash([4, 6]);

		// Left cerebral hemisphere outline
		ctx.beginPath();
		ctx.ellipse(280, 290, 160, 170, -0.15, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();

		// Right cerebral hemisphere outline
		ctx.beginPath();
		ctx.ellipse(620, 290, 160, 170, 0.15, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();

		// Central Corpus Callosum & Brainstem bridge
		ctx.beginPath();
		ctx.ellipse(450, 310, 90, 60, 0, 0, Math.PI * 2);
		ctx.fillStyle = 'rgba(129, 140, 248, 0.02)';
		ctx.fill();
		ctx.stroke();

		// Subtle hemisphere labels
		ctx.setLineDash([]);
		ctx.font = '500 10px "JetBrains Mono", monospace';
		ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
		ctx.textAlign = 'center';
		ctx.fillText('LEFT CORTEX // LOGIC & AGENTS', 280, 105);
		ctx.fillText('RIGHT CORTEX // VFX & INTERFACE', 620, 105);
		ctx.fillText('CORPUS CALLOSUM // SYNAPSE CORE', 450, 400);

		ctx.restore();
	}

	// Mouse / Touch Event Handlers
	function getCanvasCoords(e: MouseEvent): { x: number; y: number } {
		if (!canvasEl) return { x: 0, y: 0 };
		const rect = canvasEl.getBoundingClientRect();
		return {
			x: (e.clientX - rect.left - panX) / zoom,
			y: (e.clientY - rect.top - panY) / zoom
		};
	}

	function handleMouseDown(e: MouseEvent) {
		const coords = getCanvasCoords(e);
		const clickedNode = findNodeAt(coords.x, coords.y);

		if (clickedNode) {
			draggedNode = clickedNode;
		} else {
			isPanning = true;
			startPanMouseX = e.clientX - panX;
			startPanMouseY = e.clientY - panY;
		}
	}

	function handleMouseMove(e: MouseEvent) {
		if (draggedNode) {
			const coords = getCanvasCoords(e);
			draggedNode.x = coords.x;
			draggedNode.y = coords.y;
			draggedNode.vx = 0;
			draggedNode.vy = 0;
			return;
		}

		if (isPanning) {
			panX = e.clientX - startPanMouseX;
			panY = e.clientY - startPanMouseY;
			return;
		}

		// Hover detection
		const coords = getCanvasCoords(e);
		const found = findNodeAt(coords.x, coords.y);
		hoveredNode = found;

		if (found && containerEl) {
			const rect = containerEl.getBoundingClientRect();
			tooltipPos = {
				x: e.clientX - rect.left + 16,
				y: e.clientY - rect.top + 16
			};
		} else {
			tooltipPos = null;
		}
	}

	function handleMouseUp(_e: MouseEvent) {
		if (draggedNode) {
			draggedNode = null;
			return;
		}
		if (isPanning) {
			isPanning = false;
			return;
		}
	}

	function handleClick(e: MouseEvent) {
		const coords = getCanvasCoords(e);
		const clickedNode = findNodeAt(coords.x, coords.y);
		selectedNode = clickedNode;
		if (clickedNode) {
			fireManualPulse(clickedNode);
		}
	}

	function handleWheel(e: WheelEvent) {
		e.preventDefault();
		if (!canvasEl) return;
		const rect = canvasEl.getBoundingClientRect();
		const mouseCanvasX = e.clientX - rect.left;
		const mouseCanvasY = e.clientY - rect.top;

		const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
		const newZoom = Math.max(0.45, Math.min(2.5, zoom * zoomFactor));

		// Zoom centered at mouse position
		panX = mouseCanvasX - (mouseCanvasX - panX) * (newZoom / zoom);
		panY = mouseCanvasY - (mouseCanvasY - panY) * (newZoom / zoom);
		zoom = newZoom;
	}

	function findNodeAt(x: number, y: number): NeuralNode | null {
		// Test from top to bottom
		for (let i = nodes.length - 1; i >= 0; i--) {
			const node = nodes[i];
			const dist = Math.hypot(node.x - x, node.y - y);
			if (dist <= node.radius + 6) {
				return node;
			}
		}
		return null;
	}

	// Svelte lifecycle
	onMount(() => {
		if (initialData) {
			loadGraph(initialData);
		} else {
			refreshFromGitHub();
		}

		function updateDimensions() {
			const target = canvasWrapperEl ?? containerEl;
			if (!target || !canvasEl) return;
			const rect = target.getBoundingClientRect();
			width = Math.max(rect.width, 320);
			height = Math.max(rect.height, compact ? 420 : 540);
			dpr = window.devicePixelRatio || 1;

			canvasEl.width = width * dpr;
			canvasEl.height = height * dpr;
			const ctx = canvasEl.getContext('2d');
			if (ctx) ctx.scale(dpr, dpr);

			resetView();
		}

		updateDimensions();

		const resizeObserver = new ResizeObserver(() => {
			updateDimensions();
		});

		if (canvasWrapperEl) {
			resizeObserver.observe(canvasWrapperEl);
		} else if (containerEl) {
			resizeObserver.observe(containerEl);
		}

		// Animation loop
		function loop() {
			updatePhysics();
			renderCanvas();
			animationFrameId = requestAnimationFrame(loop);
		}
		loop();

		return () => {
			if (animationFrameId) cancelAnimationFrame(animationFrameId);
			if (notificationTimeout) clearTimeout(notificationTimeout);
			resizeObserver.disconnect();
		};
	});

	function formatTimeAgo(isoString: string): string {
		try {
			const diffMs = Date.now() - new Date(isoString).getTime();
			const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
			if (diffHours < 24) return `${diffHours}h ago`;
			const diffDays = Math.floor(diffHours / 24);
			if (diffDays === 1) return 'yesterday';
			if (diffDays < 30) return `${diffDays} days ago`;
			const diffMonths = Math.floor(diffDays / 30);
			return `${diffMonths} mo ago`;
		} catch {
			return 'recently';
		}
	}
</script>

<div
	bind:this={containerEl}
	class="relative flex w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-soft/80 shadow-2xl backdrop-blur-xl"
	style={`height: ${compact ? '520px' : '680px'}; min-height: 480px;`}
>
	<!-- Top Bar Controls -->
	<div
		class="z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-ink/70 px-5 py-3.5 backdrop-blur-md"
	>
		<!-- Left: Heading & Status -->
		<div class="flex items-center gap-3">
			<div class="relative flex h-3 w-3">
				<span
					class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"
				></span>
				<span class="relative inline-flex h-3 w-3 rounded-full bg-accent"></span>
			</div>
			<div>
				{#if showTitle}
					<h3 class="font-display text-sm font-semibold tracking-wide text-paper">
						NEURAL REPOSITORY CORTEX
					</h3>
				{/if}
				<p class="font-mono text-[11px] text-paper/50">
					{stats.totalNeurons} NEURONS ACTIVE • {stats.totalSynapses} SYNAPTIC PATHWAYS • GITHUB LIVE
					{#if lastFetched}
						• SYNCED {formatTimeAgo(lastFetched)}
					{/if}
				</p>
			</div>
		</div>

		<!-- Center: Language Filter Pills -->
		<div class="flex items-center gap-1.5 overflow-x-auto rounded-full bg-white/5 p-1 text-xs">
			<button
				type="button"
				class={`rounded-full px-3 py-1 font-mono transition ${filterLanguage === 'all' ? 'bg-accent font-semibold text-ink' : 'text-paper/70 hover:text-paper'}`}
				onclick={() => (filterLanguage = 'all')}
			>
				All
			</button>
			<button
				type="button"
				class={`rounded-full px-3 py-1 font-mono transition ${filterLanguage === 'typescript' ? 'bg-accent font-semibold text-ink' : 'text-paper/70 hover:text-paper'}`}
				onclick={() => (filterLanguage = 'typescript')}
			>
				TypeScript
			</button>
			<button
				type="button"
				class={`rounded-full px-3 py-1 font-mono transition ${filterLanguage === 'python' ? 'bg-[#818cf8] font-semibold text-ink' : 'text-paper/70 hover:text-paper'}`}
				onclick={() => (filterLanguage = 'python')}
			>
				Python &amp; AI
			</button>
			<button
				type="button"
				class={`rounded-full px-3 py-1 font-mono transition ${filterLanguage === 'svelte' ? 'bg-[#fb923c] font-semibold text-ink' : 'text-paper/70 hover:text-paper'}`}
				onclick={() => (filterLanguage = 'svelte')}
			>
				Svelte
			</button>
			<button
				type="button"
				class={`rounded-full px-3 py-1 font-mono transition ${filterLanguage === 'frontend' ? 'bg-[#2dd4bf] font-semibold text-ink' : 'text-paper/70 hover:text-paper'}`}
				onclick={() => (filterLanguage = 'frontend')}
			>
				Web &amp; UI
			</button>
		</div>

		<!-- Right Action Buttons -->
		<div class="flex items-center gap-2">
			<!-- Search input -->
			<div class="relative hidden sm:block">
				<input
					type="text"
					bind:value={searchQuery}
					placeholder="Search neurons..."
					class="w-36 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-paper placeholder-paper/40 transition focus:w-48 focus:border-accent focus:outline-none"
				/>
				{#if searchQuery}
					<button
						type="button"
						class="absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-paper/40 hover:text-paper"
						onclick={() => (searchQuery = '')}
					>
						✕
					</button>
				{/if}
			</div>

			<!-- Simulate Push Button -->
			<button
				type="button"
				title="Simulate a new commit or repository push to observe real-time synaptogenesis"
				class="flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-xs font-medium text-accent transition hover:bg-accent hover:text-ink"
				onclick={simulatePush}
			>
				<span class="text-sm leading-none">⚡</span>
				<span>Simulate Push</span>
			</button>

			<!-- GitHub Live Sync -->
			<button
				type="button"
				title="Synchronize live repositories from GitHub profile"
				class="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-paper/70 transition hover:border-white/30 hover:text-paper"
				onclick={refreshFromGitHub}
				disabled={isSyncing}
			>
				<span class:animate-spin={isSyncing}>↻</span>
				<span class="hidden md:inline">Sync</span>
			</button>

			<!-- Reset Zoom/View -->
			<button
				type="button"
				title="Reset camera center and zoom"
				class="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-paper/70 transition hover:border-white/30 hover:text-paper"
				onclick={resetView}
			>
				⊙
			</button>
		</div>
	</div>

	<!-- Interactive Canvas Surface -->
	<div
		bind:this={canvasWrapperEl}
		class="relative flex-1 cursor-grab overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-accent active:cursor-grabbing"
		tabindex="0"
		role="application"
		aria-label="Interactive Neural Brain Graph canvas. Use mouse drag to pan, wheel to zoom, click to inspect neurons."
		onmousedown={handleMouseDown}
		onmousemove={handleMouseMove}
		onmouseup={handleMouseUp}
		onclick={handleClick}
		onwheel={handleWheel}
		onkeydown={(e) => {
			if (e.key === '+' || e.key === '=') {
				zoom = Math.min(2.5, zoom * 1.15);
			} else if (e.key === '-' || e.key === '_') {
				zoom = Math.max(0.45, zoom * 0.85);
			} else if (e.key === '0') {
				resetView();
			} else if (e.key === 'Escape') {
				selectedNode = null;
			}
		}}
	>
		<canvas bind:this={canvasEl} class="block h-full w-full"></canvas>

		<!-- Synaptogenesis Real-Time Toast Notification -->
		{#if synaptogenesisNotification}
			<div
				class="pointer-events-none absolute top-4 left-1/2 z-30 -translate-x-1/2 rounded-full border border-accent/60 bg-ink/90 px-5 py-2 font-mono text-xs text-accent shadow-2xl backdrop-blur-md transition-all duration-300"
			>
				{synaptogenesisNotification}
			</div>
		{/if}

		<!-- Floating Hover Tooltip -->
		{#if hoveredNode && tooltipPos && !draggedNode}
			<div
				class="pointer-events-none absolute z-20 w-64 -translate-y-1/2 rounded-xl border border-white/15 bg-ink/95 p-3.5 shadow-2xl backdrop-blur-md"
				style={`left: ${tooltipPos.x}px; top: ${tooltipPos.y}px;`}
			>
				<div class="flex items-center justify-between gap-2">
					<h4 class="truncate font-mono text-xs font-semibold text-paper">
						{hoveredNode.name}
					</h4>
					{#if hoveredNode.repo.language}
						<span
							class="rounded-full px-2 py-0.5 font-mono text-[10px]"
							style={`background-color: ${hoveredNode.color}25; color: ${hoveredNode.color};`}
						>
							{hoveredNode.repo.language}
						</span>
					{/if}
				</div>

				{#if hoveredNode.repo.description}
					<p class="mt-2 line-clamp-2 text-[11px] leading-relaxed text-paper/70">
						{hoveredNode.repo.description}
					</p>
				{/if}

				<div class="mt-3 flex items-center justify-between font-mono text-[10px] text-paper/50">
					<span>★ {hoveredNode.repo.stars} stars</span>
					<span>Pushed {formatTimeAgo(hoveredNode.repo.pushedAt)}</span>
				</div>
			</div>
		{/if}

		<!-- Selected Node HUD (Slide-over Inspector Card) -->
		{#if selectedNode}
			<aside
				class="absolute top-4 right-4 z-20 w-80 max-w-[calc(100%-2rem)] rounded-2xl border border-white/20 bg-ink/95 p-5 shadow-2xl backdrop-blur-xl transition-all"
				aria-label="Selected repository neuron details"
			>
				<div class="flex items-start justify-between gap-3">
					<div>
						<span class="font-mono text-[10px] tracking-wider text-accent uppercase">
							// NEURON INSPECTOR
						</span>
						<h3 class="mt-0.5 font-display text-lg font-semibold break-all text-paper">
							{selectedNode.name}
						</h3>
					</div>
					<button
						type="button"
						class="rounded-full p-1 text-paper/50 transition hover:bg-white/10 hover:text-paper"
						onclick={() => (selectedNode = null)}
					>
						✕
					</button>
				</div>

				{#if selectedNode.repo.description}
					<p class="mt-3 text-xs leading-relaxed text-paper/75">
						{selectedNode.repo.description}
					</p>
				{/if}

				<!-- Specs Grid -->
				<div class="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px]">
					<div class="rounded-lg border border-white/10 bg-white/5 p-2">
						<span class="text-paper/40">LANGUAGE</span>
						<p class="font-semibold text-paper">{selectedNode.repo.language ?? 'Other'}</p>
					</div>
					<div class="rounded-lg border border-white/10 bg-white/5 p-2">
						<span class="text-paper/40">LAST PUSH</span>
						<p class="font-semibold text-paper">{formatTimeAgo(selectedNode.repo.pushedAt)}</p>
					</div>
					<div class="rounded-lg border border-white/10 bg-white/5 p-2">
						<span class="text-paper/40">STARS / FORKS</span>
						<p class="font-semibold text-paper">
							★ {selectedNode.repo.stars} / ⑂ {selectedNode.repo.forks}
						</p>
					</div>
					<div class="rounded-lg border border-white/10 bg-white/5 p-2">
						<span class="text-paper/40">CORTEX LOBE</span>
						<p class="font-semibold text-accent capitalize">
							{selectedNode.lobe.replace('-', ' ')}
						</p>
					</div>
				</div>

				<!-- Action Buttons -->
				<div class="mt-5 flex flex-col gap-2">
					<!-- Manually fire action potential -->
					<button
						type="button"
						class="flex w-full items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/15 px-3 py-2 text-xs font-semibold text-accent transition hover:bg-accent hover:text-ink"
						onclick={() => selectedNode && fireManualPulse(selectedNode)}
					>
						<span>⚡</span>
						<span>Fire Action Potential</span>
					</button>

					<!-- Link to internal case study if matched -->
					{#if selectedNode.caseStudySlug}
						<a
							href={`/work/${selectedNode.caseStudySlug}`}
							class="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-paper transition hover:border-accent hover:text-accent"
						>
							<span>Read Detailed Case Study →</span>
						</a>
					{/if}

					<!-- Link to GitHub Repo -->
					<a
						href={selectedNode.repo.htmlUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-paper/70 transition hover:bg-white/5 hover:text-paper"
					>
						<svg class="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
							<path
								d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
							/>
						</svg>
						<span>Open on GitHub ↗</span>
					</a>
				</div>
			</aside>
		{/if}

		<!-- Bottom Floating Hint -->
		<div
			class="pointer-events-none absolute bottom-3 left-4 z-10 hidden font-mono text-[11px] text-paper/40 sm:block"
		>
			<span>Scroll to Zoom • Drag to Pan / Move Neurons • Click to Inspect</span>
		</div>
	</div>

	<!-- Accessible Fallback View for Screen Readers -->
	<div class="sr-only">
		<h4>All GitHub Repositories as Neural Graph</h4>
		<ul>
			{#each nodes as node (node.id)}
				<li>
					<a href={node.repo.htmlUrl}>
						{node.name} — {node.repo.description ?? 'No description'} ({node.repo.language ??
							'Other'}, {node.repo.stars} stars)
					</a>
				</li>
			{/each}
		</ul>
	</div>
</div>

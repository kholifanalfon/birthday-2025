// --- WINDOW LOAD: SIMULATE LOADING ---
window.addEventListener("load", () => {
	setTimeout(() => {
		const loader = document.getElementById("loading-screen");
		if (loader) {
			loader.style.opacity = "0";
			setTimeout(() => {
				loader.style.display = "none";
				const power = document.getElementById("power-button-container");
				if (power) {
					power.style.display = "flex";
					// Small fade in for power
					setTimeout(() => (power.style.opacity = "1"), 50);
				}
			}, 500);
		}
	}, 3000); // Loading 3 detik
});

// --- CONFIG APP DATA ---
const appConfig = {
	"win-music": { title: "Pink-Amp", icon: "fas fa-music text-pink-600" },
	"win-notepad": {
		title: "ReadMe.txt",
		icon: "fas fa-file-alt text-blue-600",
	},
	"win-gallery": {
		title: "Memories",
		icon: "fas fa-images text-yellow-600",
	},
	"win-gift": { title: "Gift.exe", icon: "fas fa-gift text-red-600" },
};

// --- PLAYLIST DATA ---
const playlist = [
	{
		title: "Kita usahakan rumah itu - Sal Priadi",
		url: "./audio/birthday.mp3",
	},
];
let currentTrackIndex = 0;

// --- BOOT SEQUENCE DATA ---
const bootLines = [
	"PINK OS BIOS v2.0",
	"Copyright (C) 2024 Love Systems Inc.",
	"----------------------------------------",
	"CPU: Heartbeat 120bpm... OK",
	"RAM: Full of Memories... OK",
	"Checking Relationship Status... COMMITTED",
	"",
	"Loading Modules:",
	"> Initializing First Meeting... DONE",
	"> Optimizing Cuteness Drivers... DONE",
	"> Removing 'Ngambek' Bugs... FAILED (Retrying... Skipped)",
	"",
	"System Ready.",
	"",
	"Booting into PINK OS...",
];

// --- 1. SYSTEM START LOGIC ---
const audio = document.getElementById("bg-audio");

function startSystem() {
	document.getElementById("power-button-container").style.display = "none";
	document.getElementById("boot-screen").style.display = "flex";

	// 1. Load lagu pertama
	loadTrack(0);

	// 2. HACK: Play lalu Pause segera untuk memancing izin audio di Mobile
	// Kita set volume 0 untuk desktop, tapi di mobile ini mungkin diabaikan,
	// jadi kita andalkan .then() untuk langsung pause.
	audio.volume = 0;

	const playPromise = audio.play();
	if (playPromise !== undefined) {
		playPromise
			.then((_) => {
				// Audio berhasil jalan, langsung pause agar tidak bocor saat booting
				audio.pause();
				audio.currentTime = 0;
			})
			.catch((error) => {
				console.log(
					"Audio warmup failed (user interaction needed later)",
					error
				);
			});
	}

	runBootSequence();
}

async function runBootSequence() {
	const container = document.getElementById("boot-text-container");

	for (let i = 0; i < bootLines.length; i++) {
		const line = document.createElement("div");
		line.className = "boot-line pixel-font";
		line.innerText = bootLines[i];
		container.appendChild(line);

		const delay = Math.random() * 400 + 100;
		await new Promise((r) => setTimeout(r, delay));

		line.style.opacity = 1;

		window.scrollTo(0, document.body.scrollHeight);
	}

	setTimeout(() => {
		enterDesktop();
	}, 1500);
}

function enterDesktop() {
	document.getElementById("boot-screen").style.display = "none";
	document.getElementById("desktop").style.display = "block";

	// Open windows automatically
	// 1. Music Player (Paling Bawah)
	openWindow("win-music", 50, 350);

	// 2. Gallery (Tengah) - Muncul setelah 400ms
	setTimeout(() => openWindow("win-gallery", 400, 50), 400);

	// 3. ReadMe / Notepad (Paling Atas) - Muncul terakhir setelah 800ms
	setTimeout(() => openWindow("win-notepad", 50, 50), 800);

	// 3. RESTORE VOLUME & START PLAYING FOR REAL
	audio.volume = 1;
	audio.currentTime = 0;
	const playPromise = audio.play();

	if (playPromise !== undefined) {
		playPromise
			.then((_) => {
				// Playback started successfully
				isPlaying = true;
				document.getElementById("play-icon").className = "fas fa-pause";
				document.getElementById("music-viz").classList.add("playing");
				startProgress();
			})
			.catch((e) => {
				console.log("Autoplay blocked by browser policy", e);
				// Fallback UI jika autoplay gagal total (jarang terjadi jika sudah di-warmup)
			});
	}
	// Gift Hint
	setTimeout(() => {
		document.getElementById("gift-hint").style.display = "block";
	}, 2000);
}

// --- 2. GIFT CLAIM ACTION ---
function claimGiftAction(btn) {
	const sfx = document.getElementById("sfx-success");
	sfx.volume = 0.5;
	sfx.play();

	const icon = document.getElementById("gift-icon");
	icon.classList.add("shake-anim");

	btn.innerHTML = "<i class='fas fa-spinner fa-spin'></i> Processing...";

	setTimeout(() => {
		startConfetti();
		document.getElementById("gift-closed").classList.add("hidden");
		document.getElementById("gift-opened").classList.remove("hidden");
		showNotification("Voucher berhasil disimpan ke hati! ❤️");
	}, 1000);
}

function showNotification(msg) {
	const container = document.getElementById("notification-container");
	const toast = document.createElement("div");
	toast.className = "toast";
	toast.innerHTML = `<i class="fas fa-check-circle text-green-500 text-xl"></i> <div><strong>Success</strong><br>${msg}</div>`;
	container.appendChild(toast);
	setTimeout(() => toast.classList.add("show"), 10);
	setTimeout(() => {
		toast.classList.remove("show");
		setTimeout(() => toast.remove(), 500);
	}, 4000);
}

// --- 3. AUDIO PLAYER LOGIC ---
let isPlaying = false; // Default false sampai enterDesktop
let progressInterval;

function loadTrack(index) {
	if (index < 0) {
		index = playlist.length - 1;
	}
	if (index >= playlist.length) {
		index = 0;
	}

	currentTrackIndex = index;
	const track = playlist[currentTrackIndex];

	audio.src = track.url;
	// audio.load() tidak perlu dipanggil manual jika src berubah, browser akan menanganinya secara otomatis.

	// Update Marquee Text
	document.querySelector(
		".marquee-text"
	).innerText = `NOW PLAYING: ${track.title}`;
}

function togglePlay() {
	const musicViz = document.getElementById("music-viz");
	if (isPlaying) {
		audio.pause();
		document.getElementById("play-icon").className = "fas fa-play";
		isPlaying = false;
		clearInterval(progressInterval);
		musicViz.classList.remove("playing"); // Hentikan animasi visualizer
	} else {
		audio.play();
		document.getElementById("play-icon").className = "fas fa-pause";
		isPlaying = true;
		startProgress();
		musicViz.classList.add("playing"); // Mulai animasi visualizer
	}
}

function nextTrack() {
	loadTrack(currentTrackIndex + 1);
	audio.play();
	isPlaying = true;
	document.getElementById("play-icon").className = "fas fa-pause";
	document.getElementById("music-viz").classList.add("playing");
}

function prevTrack() {
	loadTrack(currentTrackIndex - 1);
	audio.play();
	isPlaying = true;
	document.getElementById("play-icon").className = "fas fa-pause";
	document.getElementById("music-viz").classList.add("playing");
}

function startProgress() {
	clearInterval(progressInterval);
	progressInterval = setInterval(() => {
		const pct = (audio.currentTime / audio.duration) * 100;
		document.getElementById("music-progress").style.width = pct + "%";
		let mins = Math.floor(audio.currentTime / 60);
		let secs = Math.floor(audio.currentTime % 60);
		if (secs < 10) secs = "0" + secs;
		document.getElementById("music-timer").innerText = `0${mins}:${secs}`;
	}, 1000);
}

// Auto play next track
audio.onended = function () {
	nextTrack();
};

// --- 4. WINDOW MANAGEMENT & TASKBAR ---
let zIndex = 20;
let previousStates = {};

function updateTaskbar() {
	const container = document.getElementById("taskbar-items");
	container.innerHTML = ""; // Reset

	Object.keys(appConfig).forEach((id) => {
		const win = document.getElementById(id);
		// Hanya tampilkan jika window memiliki class 'app-open' (artinya sedang berjalan)
		if (win.classList.contains("app-open")) {
			const config = appConfig[id];
			// Cek apakah window terlihat DAN berada di paling depan
			const isVisible = win.style.display !== "none";
			const isActive = win.style.zIndex == zIndex;

			const btn = document.createElement("div");
			// Jika aktif: warna lebih gelap. Jika minimize/belakang: warna terang.
			btn.className = `taskbar-item ${isVisible && isActive ? "active" : ""}`;
			btn.onclick = () => toggleWindowFromTaskbar(id);
			btn.innerHTML = `<i class="${config.icon}"></i> <span>${config.title}</span>`;

			container.appendChild(btn);
		}
	});
}

function openWindow(id, initialX, initialY) {
	const win = document.getElementById(id);

	if (!win.classList.contains("app-open")) {
		win.classList.add("app-open");
	}

	if (win.style.display === "none" || win.style.display === "") {
		win.style.display = "flex";

		// Dapatkan dimensi window (atau estimasi jika belum render)
		const winW = win.offsetWidth || 350;
		const winH = win.offsetHeight || 300;
		const screenW = window.innerWidth;
		const screenH = window.innerHeight;

		let left, top;

		// Logic Positioning
		if (screenW < 600) {
			// --- MOBILE: FORCE CENTER ---
			left = (screenW - winW) / 2;
			top = (screenH - winH) / 2;

			// Sedikit variasi random agar tidak 100% menumpuk mati
			left += Math.random() * 20 - 10;
			top += Math.random() * 20 - 10;
		} else if (initialX !== undefined && initialY !== undefined) {
			// --- DESKTOP: MANUAL COORDS (saat booting) ---
			left = initialX;
			top = initialY;
		} else {
			// --- DESKTOP: AUTO CENTER (saat klik icon) ---
			left = (screenW - winW) / 2;
			top = (screenH - winH) / 2;
			left += (Math.random() - 0.5) * 40;
			top += (Math.random() - 0.5) * 40;
		}

		// Safety boundaries
		if (top < 40) top = 40; // Jangan ketutup header/top
		if (left < 0) left = 0;
		// Ensure it doesn't go off right/bottom edge too much
		if (left + 100 > window.innerWidth) left = window.innerWidth - 200;

		win.style.left = left + "px";
		win.style.top = top + "px";
	}

	bringToFront(win);

	if (id === "win-gift") {
		document.getElementById("gift-hint").style.display = "none";
	}

	updateTaskbar();
}

function bringToFront(win) {
	zIndex++;
	win.style.zIndex = zIndex;
	updateTaskbar();
}

function closeWindow(id, e) {
	if (e) e.stopPropagation();
	const win = document.getElementById(id);
	win.style.display = "none";
	win.classList.remove("app-open");

	if (id === "win-gift") stopConfetti();

	updateTaskbar();
}

function minimizeWindow(id, e) {
	if (e) e.stopPropagation();
	const win = document.getElementById(id);
	win.style.display = "none";

	if (id === "win-gift") stopConfetti();

	updateTaskbar();
}

function toggleWindowFromTaskbar(id) {
	const win = document.getElementById(id);

	if (win.style.display === "none") {
		win.style.display = "flex";
		bringToFront(win);
	} else {
		if (win.style.zIndex == zIndex) {
			minimizeWindow(id);
		} else {
			bringToFront(win);
		}
	}
}

function toggleMaximize(id, e) {
	if (e) e.stopPropagation();
	const win = document.getElementById(id);
	const isMaximized = win.getAttribute("data-maximized") === "true";

	if (isMaximized) {
		const state = previousStates[id];
		if (state) {
			win.style.top = state.top;
			win.style.left = state.left;
			win.style.width = state.width;
			win.style.height = state.height;
			win.style.maxWidth = "";
		}
		win.setAttribute("data-maximized", "false");
	} else {
		previousStates[id] = {
			top: win.style.top,
			left: win.style.left,
			width: win.style.width,
			height: win.style.height,
		};
		win.style.top = "0";
		win.style.left = "0";
		win.style.width = "100%";
		win.style.maxWidth = "100%";
		win.style.height = "calc(100vh - 40px)";
		win.setAttribute("data-maximized", "true");
	}

	bringToFront(win);
}

document.querySelectorAll(".window").forEach((win) => {
	makeDraggable(win);
	makeResizable(win);

	const handleFocus = () => bringToFront(win);
	win.addEventListener("mousedown", handleFocus);
	win.addEventListener("touchstart", handleFocus, { passive: true });
});

function makeDraggable(el) {
	const header = el.querySelector(".title-bar");
	let pos1 = 0,
		pos2 = 0,
		pos3 = 0,
		pos4 = 0;

	header.onmousedown = dragMouseDown;
	header.ontouchstart = dragMouseDown;

	function dragMouseDown(e) {
		if (el.getAttribute("data-maximized") === "true") return;
		e = e || window.event;
		if (e.target.closest("button")) return;

		const clientX = e.touches ? e.touches[0].clientX : e.clientX;
		const clientY = e.touches ? e.touches[0].clientY : e.clientY;

		pos3 = clientX;
		pos4 = clientY;

		bringToFront(el);

		document.onmouseup = closeDragElement;
		document.onmousemove = elementDrag;

		document.ontouchend = closeDragElement;
		document.ontouchmove = elementDrag;
	}

	function elementDrag(e) {
		e = e || window.event;
		const clientX = e.touches ? e.touches[0].clientX : e.clientX;
		const clientY = e.touches ? e.touches[0].clientY : e.clientY;

		pos1 = pos3 - clientX;
		pos2 = pos4 - clientY;
		pos3 = clientX;
		pos4 = clientY;

		el.style.top = el.offsetTop - pos2 + "px";
		el.style.left = el.offsetLeft - pos1 + "px";
	}

	function closeDragElement() {
		document.onmouseup = null;
		document.onmousemove = null;
		document.ontouchend = null;
		document.ontouchmove = null;
	}
}

function makeResizable(el) {
	const resizer = el.querySelector(".resize-handle");
	if (!resizer) return;

	resizer.addEventListener("mousedown", initResize, false);
	resizer.addEventListener("touchstart", initResize, false);

	function initResize(e) {
		if (el.getAttribute("data-maximized") === "true") return;
		e.stopPropagation();
		e.preventDefault();

		window.addEventListener("mousemove", resize, false);
		window.addEventListener("mouseup", stopResize, false);
		window.addEventListener("touchmove", resize, false);
		window.addEventListener("touchend", stopResize, false);

		bringToFront(el);
		updateTaskbar();
	}

	function resize(e) {
		const clientX = e.touches ? e.touches[0].clientX : e.clientX;
		const clientY = e.touches ? e.touches[0].clientY : e.clientY;

		const width = clientX - el.getBoundingClientRect().left;
		const height = clientY - el.getBoundingClientRect().top;

		el.style.width = width + "px";
		el.style.height = height + "px";
	}

	function stopResize(e) {
		window.removeEventListener("mousemove", resize, false);
		window.removeEventListener("mouseup", stopResize, false);
		window.removeEventListener("touchmove", resize, false);
		window.removeEventListener("touchend", stopResize, false);
	}
}

// --- START MENU LOGIC ---
function toggleStartMenu() {
	const menu = document.getElementById("start-menu");
	const btn = document.getElementById("start-btn");

	if (menu.style.display === "flex") {
		menu.style.display = "none";
		btn.classList.remove("active");
	} else {
		menu.style.display = "flex";
		btn.classList.add("active");
		zIndex++;
		menu.style.zIndex = zIndex + 100;
	}
}

document.addEventListener("click", (e) => {
	const menu = document.getElementById("start-menu");
	const btn = document.getElementById("start-btn");
	if (
		menu &&
		btn &&
		!menu.contains(e.target) &&
		!btn.contains(e.target) &&
		menu.style.display === "flex"
	) {
		menu.style.display = "none";
		btn.classList.remove("active");
	}
});

// --- SHUTDOWN LOGIC ---
function triggerShutdown() {
	document.getElementById("shutdown-modal").style.display = "flex";
}

// --- CONFETTI LOGIC ---
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
let particles = [];
let animationId;

function resizeCanvas() {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createParticle() {
	return {
		x: Math.random() * canvas.width,
		y: -10,
		size: Math.random() * 8 + 2,
		speedY: Math.random() * 3 + 2,
		speedX: Math.random() * 4 - 2,
		color: `hsl(${Math.random() * 360}, 100%, 70%)`,
	};
}

function updateParticles() {
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	if (particles.length < 200) particles.push(createParticle());
	for (let i = 0; i < particles.length; i++) {
		const p = particles[i];
		p.y += p.speedY;
		p.x += p.speedX;
		ctx.fillStyle = p.color;
		ctx.beginPath();
		ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
		ctx.fill();
		if (p.y > canvas.height) particles[i] = createParticle();
	}
	animationId = requestAnimationFrame(updateParticles);
}

function startConfetti() {
	canvas.style.display = "block";
	updateParticles();
}

function stopConfetti() {
	canvas.style.display = "none";
	cancelAnimationFrame(animationId);
	particles = [];
}

// --- FULLSCREEN PHOTO LOGIC ---
function openPhoto(src, caption) {
	const modal = document.getElementById("photo-modal");
	const img = document.getElementById("fullscreen-img");
	const cap = document.getElementById("photo-caption");

	img.src = src;
	cap.innerText = caption || "Sweet Memory 💖";
	modal.style.display = "flex";

	// Animation
	const frame = modal.querySelector(".photo-frame");
	frame.style.transform = "scale(0.8) rotate(-5deg)";
	setTimeout(() => {
		frame.style.transform = "scale(1) rotate(-2deg)";
	}, 10);
}

function closePhoto() {
	document.getElementById("photo-modal").style.display = "none";
}

// --- CLOCK & DATE ---
function updateClock() {
	const now = new Date();
	let hours = now.getHours();
	const ampm = hours >= 12 ? "PM" : "AM";
	hours = hours % 12;
	hours = hours ? hours : 12;
	const minutes = String(now.getMinutes()).padStart(2, "0");

	// Format Date (e.g., 24 Oct 2024)
	const dateStr = now.toLocaleDateString("id-ID", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});

	document.getElementById(
		"clock"
	).innerHTML = `${hours}:${minutes} ${ampm} <span class="mx-1 opacity-50">|</span> ${dateStr}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- 5. GALLERY TAP vs SCROLL LOGIC ---
document.addEventListener("DOMContentLoaded", () => {
	const galleryItems = document.querySelectorAll(".gallery-item");
	let touchstartX = 0;
	let touchstartY = 0;
	let touchendX = 0;
	let touchendY = 0;
	const threshold = 15; // Jarak minimum (pixel) untuk dianggap sebagai scroll

	galleryItems.forEach((item) => {
		// Event untuk desktop (mouse click)
		item.addEventListener("click", (e) => {
			e.stopPropagation();
			const src = item.dataset.src;
			const caption = item.dataset.caption;
			if (src) {
				openPhoto(src, caption);
			}
		});

		// Events untuk mobile (touch)
		item.addEventListener("touchstart", (e) => {
			e.stopPropagation();
			touchstartX = e.changedTouches[0].screenX;
			touchstartY = e.changedTouches[0].screenY;
		});

		item.addEventListener("touchend", (e) => {
			e.stopPropagation();
			touchendX = e.changedTouches[0].screenX;
			touchendY = e.changedTouches[0].screenY;

			// Cek apakah pergerakan jari melebihi ambang batas
			if (
				Math.abs(touchendX - touchstartX) < threshold &&
				Math.abs(touchendY - touchstartY) < threshold
			) {
				// Jika tidak, ini adalah 'tap', buka foto
				item.click(); // Memicu event click yang sudah kita buat
			}
		});
	});
});

const promptInput = document.querySelector("#prompt");
const charCount = document.querySelector("#char-count");
const exportButton = document.querySelector("#generate");
const projectsGrid = document.querySelector("#projects-grid");
const toast = document.querySelector("#toast");
const canvas = document.querySelector("#video-canvas");
const context = canvas.getContext("2d");
const audioPreview = document.querySelector("#audio-preview");
const themeSelect = document.querySelector("#theme");
let mode = "video";
let toastTimer;
let microphoneRecorder;
let microphoneStream;
let audioObjectUrl;
let exportInProgress = false;
let backgroundImage;
let backgroundObjectUrl;

const palettes = {
  sunset: ["#332c50", "#a95d76", "#f5b87e"],
  ocean: ["#111f40", "#286e89", "#8ad2cf"],
  forest: ["#142e32", "#397060", "#c1c782"],
  night: ["#161735", "#652c79", "#ed75a1"],
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3800);
}

function getCaptions() {
  return promptInput.value
    .split(/\n+|(?<=[.!?۔])\s+/u)
    .map((caption) => caption.trim())
    .filter(Boolean);
}

function wrapText(text, maxWidth, font) {
  context.font = font;
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/u)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawFrame(time = 0, progress = 0) {
  const width = canvas.width;
  const height = canvas.height;
  const colors = palettes[themeSelect.value] || palettes.sunset;
  if (backgroundImage) {
    const scale = Math.max(width / backgroundImage.naturalWidth, height / backgroundImage.naturalHeight);
    const imageWidth = backgroundImage.naturalWidth * scale;
    const imageHeight = backgroundImage.naturalHeight * scale;
    const pan = Math.sin(time / 4000) * width * 0.015;
    context.drawImage(backgroundImage, (width - imageWidth) / 2 + pan, (height - imageHeight) / 2, imageWidth, imageHeight);
    const tint = context.createLinearGradient(0, 0, width * 0.7, height);
    tint.addColorStop(0, `${colors[0]}88`);
    tint.addColorStop(1, "#10111c52");
    context.fillStyle = tint;
    context.fillRect(0, 0, width, height);
  } else {
    const gradient = context.createLinearGradient(0, 0, width * (0.8 + Math.sin(time / 5000) * 0.2), height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.55, colors[1]);
    gradient.addColorStop(1, colors[2]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }

  const drift = Math.sin(time / 1700) * width * 0.035;
  const glow = context.createRadialGradient(width * 0.73 + drift, height * 0.3, 0, width * 0.73 + drift, height * 0.3, width * 0.65);
  glow.addColorStop(0, "#ffe0b455");
  glow.addColorStop(1, "#ffe0b400");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#1413284d";
  context.beginPath();
  context.ellipse(width * 0.47 - drift, height * 0.86, width * 0.82, height * 0.17, -0.07, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#10111c77";
  context.beginPath();
  context.ellipse(width * 0.84 + drift, height * 0.94, width * 0.8, height * 0.18, 0.06, 0, Math.PI * 2);
  context.fill();

  const captions = getCaptions();
  const captionIndex = Math.min(captions.length - 1, Math.floor(progress * captions.length));
  const currentCaption = captions[captionIndex] || captions[0] || "Your story starts here.";
  const fontSize = Math.round(width * 0.058);
  const lines = wrapText(currentCaption, width * 0.82, `600 ${fontSize}px sans-serif`).slice(0, 5);
  const lineHeight = fontSize * 1.35;
  const boxHeight = lines.length * lineHeight + fontSize * 1.5;
  const boxY = height * 0.72 - boxHeight / 2;
  context.fillStyle = "#090b16a8";
  context.beginPath();
  context.roundRect(width * 0.07, boxY, width * 0.86, boxHeight, width * 0.025);
  context.fill();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#fff";
  context.font = `600 ${fontSize}px sans-serif`;
  lines.forEach((line, index) => {
    context.fillText(line, width / 2, boxY + boxHeight / 2 + (index - (lines.length - 1) / 2) * lineHeight, width * 0.78);
  });

  context.textAlign = "left";
  context.textBaseline = "top";
  context.fillStyle = "#ffffffd9";
  context.font = `700 ${Math.round(width * 0.045)}px sans-serif`;
  context.fillText("FRAMEFLOW STUDIO", width * 0.07, height * 0.055);
  context.fillStyle = "#ffffffa8";
  context.font = `500 ${Math.round(width * 0.029)}px sans-serif`;
  context.fillText(exportInProgress ? `EXPORTING · ${Math.round(progress * 100)}%` : `${document.querySelector("#aspect").value} · SOCIAL VIDEO PREVIEW`, width * 0.07, height * 0.105);
}

function updateCanvasSize() {
  const ratio = document.querySelector("#aspect").value;
  const dimensions = ratio === "16:9" ? [1280, 720] : ratio === "1:1" ? [960, 960] : [720, 1280];
  if (canvas.width !== dimensions[0] || canvas.height !== dimensions[1]) {
    canvas.width = dimensions[0];
    canvas.height = dimensions[1];
  }
  canvas.setAttribute("aria-label", `${ratio} video preview`);
}

function animationFrame(time) {
  drawFrame(time);
  requestAnimationFrame(animationFrame);
}

function saveProject(blob, filename, projectType) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  const project = document.createElement("article");
  project.className = "project-card";
  const artwork = document.createElement("div");
  artwork.className = `project-art${projectType === "Audio" ? " audio-art" : ""}`;
  artwork.innerHTML = `<span class="wave">${projectType === "Audio" ? "♫ )))" : "▶"}</span>`;
  const details = document.createElement("div");
  details.className = "project-details";
  const title = document.createElement("strong");
  title.textContent = `${projectType} export`;
  const download = document.createElement("a");
  download.className = "project-download";
  download.href = url;
  download.download = filename;
  download.textContent = "Download again";
  title.append(" ", download);
  const metadata = document.createElement("small");
  metadata.textContent = "WebM · Saved on this device";
  details.append(title, metadata);
  project.append(artwork, details);
  projectsGrid.querySelector(".empty-project")?.remove();
  projectsGrid.prepend(project);
  setTimeout(() => URL.revokeObjectURL(url), 10 * 60 * 1000);
}

function getRecorderOptions(audioOnly = false) {
  const mimeTypes = audioOnly
    ? ["audio/webm;codecs=opus", "audio/webm"]
    : ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type));
  return mimeType ? { mimeType } : {};
}

async function exportMedia() {
  if (exportInProgress) return;
  if (mode === "audio" && !audioPreview.src) {
    showToast("Pehle apni voice record karein ya audio file choose karein.");
    return;
  }
  if (mode === "video" && !getCaptions().length) {
    promptInput.focus();
    showToast("Video par dikhane ke liye pehle captions likhein.");
    return;
  }
  if (typeof MediaRecorder === "undefined") {
    showToast("Is browser mein WebM export support nahi hai. Chrome ya Edge try karein.");
    return;
  }
  if (mode === "audio" && !MediaRecorder.isTypeSupported("audio/webm")) {
    showToast("Is browser mein audio export support nahi hai. Chrome ya Edge try karein.");
    return;
  }

  exportInProgress = true;
  exportButton.disabled = true;
  exportButton.textContent = "Preparing export...";
  document.querySelectorAll(".mode-tab").forEach((tab) => { tab.disabled = true; });
  let stream;
  try {
    const tracks = [];
    if (mode === "video") {
      updateCanvasSize();
      const videoStream = canvas.captureStream(30);
      tracks.push(...videoStream.getVideoTracks());
    }

    let audioElementStream;
    if (audioPreview.src) {
      const captureAudio = audioPreview.captureStream || audioPreview.mozCaptureStream;
      if (typeof captureAudio !== "function") {
        throw new Error("Audio export capture is unavailable in this browser. Try Chrome or Edge.");
      }
      audioElementStream = captureAudio.call(audioPreview);
      tracks.push(...audioElementStream.getAudioTracks());
    } else if (mode === "audio") {
      throw new Error("Record a voiceover or choose an audio file first.");
    }

    stream = new MediaStream(tracks);
    const recorder = new MediaRecorder(stream, getRecorderOptions(mode === "audio"));
    const chunks = [];
    const exportMode = mode;
    const requestedDuration = Number(document.querySelector("#duration").value);
    const duration = exportMode === "video"
      ? requestedDuration
      : Number.isFinite(audioPreview.duration) ? audioPreview.duration : 60;
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size) chunks.push(event.data);
    });
    const stopped = new Promise((resolve, reject) => {
      recorder.addEventListener("stop", resolve, { once: true });
      recorder.addEventListener("error", () => reject(new Error("Recording failed. Try a shorter export.")), { once: true });
    });
    recorder.start(250);

    if (audioPreview.src) {
      audioPreview.currentTime = 0;
      await audioPreview.play();
    }
    exportButton.textContent = "Exporting...";
    const startedAt = performance.now();
    await new Promise((resolve, reject) => {
      const tick = (now) => {
        try {
          const progress = Math.min((now - startedAt) / (duration * 1000), 1);
          drawFrame(now, progress);
          if (progress >= 1) resolve();
          else requestAnimationFrame(tick);
        } catch (error) {
          reject(error);
        }
      };
      requestAnimationFrame(tick);
    });
    recorder.stop();
    await stopped;
    audioPreview.pause();
    const mimeType = recorder.mimeType || (exportMode === "audio" ? "audio/webm" : "video/webm");
    const blob = new Blob(chunks, { type: mimeType });
    if (!blob.size) throw new Error("The browser produced an empty file. Try exporting again.");
    saveProject(blob, `frameflow-${exportMode}-${Date.now()}.webm`, exportMode === "audio" ? "Audio" : "Video");
    document.querySelector("#preview-subtitle").textContent = "Export complete · downloaded to your device";
    showToast(`${exportMode === "audio" ? "Audio" : "Video"} export downloaded to this device.`);
  } catch (error) {
    showToast(error instanceof Error ? error.message : "Export failed. Try Chrome or Edge.");
  } finally {
    audioPreview.pause();
    stream?.getTracks().forEach((track) => track.stop());
    exportInProgress = false;
    document.querySelectorAll(".mode-tab").forEach((tab) => { tab.disabled = false; });
    exportButton.disabled = false;
    updateExportButton();
  }
}

function updateExportButton() {
  exportButton.innerHTML = mode === "video"
    ? '<span>↓</span> Export video <span class="button-arrow">→</span>'
    : '<span>↓</span> Export audio <span class="button-arrow">→</span>';
}

function setAudioSource(blob, filename) {
  if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
  audioObjectUrl = URL.createObjectURL(blob);
  audioPreview.src = audioObjectUrl;
  audioPreview.classList.remove("hidden");
  document.querySelector("#recording-status").textContent = filename;
}

promptInput.addEventListener("input", () => {
  charCount.textContent = `${promptInput.value.length} / 1200`;
  document.querySelector("#preview-title").textContent = getCaptions().length
    ? "Caption preview"
    : "Your video preview";
  document.querySelector("#preview-subtitle").textContent = getCaptions().length
    ? `${getCaptions().length} caption${getCaptions().length === 1 ? "" : "s"} · ${document.querySelector("#aspect").value}`
    : "Write captions to preview your video";
});

document.querySelectorAll(".mode-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    mode = tab.dataset.mode;
    document.querySelectorAll(".mode-tab").forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    document.querySelectorAll(".video-options").forEach((option) => option.classList.toggle("hidden", mode !== "video"));
    document.querySelector("#preview-subtitle").textContent = mode === "video"
      ? "Captions and background preview"
      : audioPreview.src ? "Audio ready to export" : "Record or choose audio to export";
    updateExportButton();
  });
});

document.querySelector("#aspect").addEventListener("change", () => {
  updateCanvasSize();
  promptInput.dispatchEvent(new Event("input"));
});
themeSelect.addEventListener("change", () => drawFrame());
document.querySelector("#duration").addEventListener("change", (event) => {
  document.querySelector(".duration-hint").textContent = `Captions are timed across ${event.target.value} seconds.`;
});

document.querySelector("#sample-script").addEventListener("click", () => {
  promptInput.value = "Your next big idea starts small.\nShare something useful today.\nKeep creating. Your people are listening.";
  promptInput.dispatchEvent(new Event("input"));
});

document.querySelector("#audio-file").addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) setAudioSource(file, `Selected: ${file.name}`);
});

document.querySelector("#background-file").addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (!file) return;
  if (backgroundObjectUrl) URL.revokeObjectURL(backgroundObjectUrl);
  backgroundObjectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.addEventListener("load", () => {
    backgroundImage = image;
    document.querySelector("#background-name").textContent = file.name;
    drawFrame();
  }, { once: true });
  image.addEventListener("error", () => showToast("Could not open that image. Try a JPG, PNG, or WebP file."), { once: true });
  image.src = backgroundObjectUrl;
});

document.querySelector("#record-voice").addEventListener("click", async () => {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    showToast("Mic recording needs a secure connection (localhost or HTTPS) and a recent browser.");
    return;
  }
  try {
    microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    microphoneRecorder = new MediaRecorder(microphoneStream, getRecorderOptions(true));
    const chunks = [];
    microphoneRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size) chunks.push(event.data);
    });
    microphoneRecorder.addEventListener("stop", () => {
      const blob = new Blob(chunks, { type: microphoneRecorder.mimeType || "audio/webm" });
      setAudioSource(blob, "Voice recording ready");
      microphoneStream?.getTracks().forEach((track) => track.stop());
      microphoneStream = undefined;
      document.querySelector("#record-voice").classList.remove("hidden");
      document.querySelector("#stop-voice").classList.add("hidden");
    }, { once: true });
    microphoneRecorder.start();
    document.querySelector("#record-voice").classList.add("hidden");
    document.querySelector("#stop-voice").classList.remove("hidden");
    document.querySelector("#recording-status").textContent = "Recording… select Stop recording when finished.";
  } catch (error) {
    showToast(error instanceof Error ? `Microphone unavailable: ${error.message}` : "Could not access the microphone.");
  }
});

document.querySelector("#stop-voice").addEventListener("click", () => {
  if (microphoneRecorder?.state === "recording") microphoneRecorder.stop();
});
exportButton.addEventListener("click", exportMedia);
document.querySelector("#view-all").addEventListener("click", () => {
  showToast(projectsGrid.querySelector(".project-card")
    ? "Your local exports are listed here. Use Download again before closing the page."
    : "Export a video or audio file to see it listed here.");
});

updateCanvasSize();
requestAnimationFrame(animationFrame);

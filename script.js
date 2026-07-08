(() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.7;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  masterGain.connect(analyser).connect(ctx.destination);

  // Reusable white-noise buffer for percussive sounds
  const noiseBuffer = (() => {
    const duration = 1;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  })();

  // ---------- Track active nodes so "Stop All" can actually stop them ----------
  const activeNodes = new Set();
  function track(node) {
    activeNodes.add(node);
    node.onended = () => activeNodes.delete(node);
  }
  function stopAll() {
    activeNodes.forEach(node => { try { node.stop(); } catch {} });
    activeNodes.clear();
  }

  // ---------- Sound synthesis ----------
  const sounds = {
    kick(t) {
      const osc = ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.35);
      const env = ctx.createGain();
      env.gain.setValueAtTime(1, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.4); track(osc);
    },
    snare(t) {
      const noise = ctx.createBufferSource(); noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 1000;
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(1, t);
      nEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      noise.connect(filter).connect(nEnv).connect(masterGain);
      noise.start(t); noise.stop(t + 0.2); track(noise);

      const osc = ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.value = 180;
      const oEnv = ctx.createGain();
      oEnv.gain.setValueAtTime(0.7, t);
      oEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(oEnv).connect(masterGain);
      osc.start(t); osc.stop(t + 0.12); track(osc);
    },
    hihat(t) {
      const noise = ctx.createBufferSource(); noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 7000;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.5, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      noise.connect(filter).connect(env).connect(masterGain);
      noise.start(t); noise.stop(t + 0.06); track(noise);
    },
    clap(t) {
      for (let i = 0; i < 3; i++) {
        const start = t + i * 0.02;
        const noise = ctx.createBufferSource(); noise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1500;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.6, start);
        env.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
        noise.connect(filter).connect(env).connect(masterGain);
        noise.start(start); noise.stop(start + 0.15); track(noise);
      }
    },
    tom(t) {
      const osc = ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(90, t + 0.3);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.9, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.35); track(osc);
    },
    cowbell(t) {
      [540, 800].forEach(f => {
        const osc = ctx.createOscillator(); osc.type = 'square'; osc.frequency.value = f;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.3, t);
        env.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc.connect(env).connect(masterGain);
        osc.start(t); osc.stop(t + 0.3); track(osc);
      });
    },
    rim(t) {
      const osc = ctx.createOscillator(); osc.type = 'square'; osc.frequency.value = 1800;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.5, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.05); track(osc);
    },
    shaker(t) {
      const noise = ctx.createBufferSource(); noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 6000; filter.Q.value = 0.7;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.4, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      noise.connect(filter).connect(env).connect(masterGain);
      noise.start(t); noise.stop(t + 0.12); track(noise);
    },
    blip(t) {
      const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = 880;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.5, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.15); track(osc);
    },
    zap(t) {
      const osc = ctx.createOscillator(); osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.25);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.4, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.25); track(osc);
    },
    chime(t) {
      [660, 990, 1320].forEach((f, i) => {
        const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.25 / (i + 1), t);
        env.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
        osc.connect(env).connect(masterGain);
        osc.start(t); osc.stop(t + 1.2); track(osc);
      });
    },
    coin(t) {
      const osc1 = ctx.createOscillator(); osc1.type = 'square'; osc1.frequency.value = 988;
      const env1 = ctx.createGain();
      env1.gain.setValueAtTime(0.3, t);
      env1.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc1.connect(env1).connect(masterGain);
      osc1.start(t); osc1.stop(t + 0.08); track(osc1);

      const osc2 = ctx.createOscillator(); osc2.type = 'square'; osc2.frequency.value = 1318;
      const env2 = ctx.createGain();
      env2.gain.setValueAtTime(0.3, t + 0.08);
      env2.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc2.connect(env2).connect(masterGain);
      osc2.start(t + 0.08); osc2.stop(t + 0.35); track(osc2);
    },
    powerup(t) {
      const osc = ctx.createOscillator(); osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(1000, t + 0.4);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.3, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.45); track(osc);
    },
    laser(t) {
      const osc = ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(2000, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.2);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.35, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.2); track(osc);
    },
    blop(t) {
      const osc = ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(400, t);
      osc.frequency.exponentialRampToValueAtTime(150, t + 0.15);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.4, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(env).connect(masterGain);
      osc.start(t); osc.stop(t + 0.18); track(osc);
    },
    alarm(t) {
      [0, 0.15].forEach(offset => {
        const osc = ctx.createOscillator(); osc.type = 'square';
        osc.frequency.setValueAtTime(offset === 0 ? 880 : 660, t + offset);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.3, t + offset);
        env.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.14);
        osc.connect(env).connect(masterGain);
        osc.start(t + offset); osc.stop(t + offset + 0.14); track(osc);
      });
    },
  };

  // ---------- Pad definitions ----------
  const PADS = [
    { id: 'kick',    name: 'Kick',     icon: '🥁', key: '1', color: '#FF3D9A' },
    { id: 'snare',   name: 'Snare',    icon: '🎯', key: '2', color: '#FF6B4A' },
    { id: 'hihat',   name: 'Hi-Hat',   icon: '✨', key: '3', color: '#F4B740' },
    { id: 'clap',    name: 'Clap',     icon: '👏', key: '4', color: '#4CE0FF' },
    { id: 'tom',     name: 'Tom',      icon: '🔔', key: 'Q', color: '#43AA8B' },
    { id: 'cowbell', name: 'Cowbell',  icon: '🐄', key: 'W', color: '#B24BFF' },
    { id: 'rim',     name: 'Rimshot',  icon: '📌', key: 'E', color: '#FF3D9A' },
    { id: 'shaker',  name: 'Shaker',   icon: '🌾', key: 'R', color: '#4CE0FF' },
    { id: 'blip',    name: 'Blip',     icon: '🔵', key: 'A', color: '#F4B740' },
    { id: 'zap',     name: 'Zap',      icon: '⚡', key: 'S', color: '#FF6B4A' },
    { id: 'chime',   name: 'Chime',    icon: '🎐', key: 'D', color: '#43AA8B' },
    { id: 'coin',    name: 'Coin',     icon: '🪙', key: 'F', color: '#F4B740' },
    { id: 'powerup', name: 'Power Up', icon: '🚀', key: 'Z', color: '#B24BFF' },
    { id: 'laser',   name: 'Laser',    icon: '🔫', key: 'X', color: '#4CE0FF' },
    { id: 'blop',    name: 'Blop',     icon: '💧', key: 'C', color: '#FF3D9A' },
    { id: 'alarm',   name: 'Alarm',    icon: '🚨', key: 'V', color: '#FF6B4A' },
  ];

  const grid = document.getElementById('padGrid');
  const padByKey = new Map();

  PADS.forEach(pad => {
    const btn = document.createElement('button');
    btn.className = 'pad';
    btn.style.setProperty('--pad-color', pad.color);
    btn.dataset.id = pad.id;
    btn.innerHTML = `
      <span class="pad-key">${pad.key}</span>
      <span class="pad-icon">${pad.icon}</span>
      <span class="pad-name">${pad.name}</span>
      <span class="pad-status"></span>
    `;
    btn.addEventListener('pointerdown', (e) => togglePad(pad, btn, e));
    grid.appendChild(btn);
    padByKey.set(pad.key.toLowerCase(), { pad, btn });
  });

  // How often each sound re-triggers while its pad is "on" (ms).
  // Roughly matched to each sound's own length so hits don't overlap oddly.
  const LOOP_INTERVAL = {
    kick: 380, snare: 380, hihat: 180, clap: 420, tom: 400, cowbell: 340,
    rim: 220, shaker: 200, blip: 260, zap: 320, chime: 1400, coin: 420,
    powerup: 500, laser: 260, blop: 240, alarm: 320,
  };

  const activeLoops = new Map(); // padId -> { intervalId, btn }

  function ripple(btn, evt) {
    const rect = btn.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'pad-ripple';
    const size = Math.max(rect.width, rect.height);
    dot.style.width = dot.style.height = size + 'px';
    const x = evt && evt.clientX ? evt.clientX - rect.left - size / 2 : rect.width / 2 - size / 2;
    const y = evt && evt.clientY ? evt.clientY - rect.top - size / 2 : rect.height / 2 - size / 2;
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    btn.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove());
  }

  function togglePad(pad, btn, evt) {
    if (ctx.state === 'suspended') ctx.resume();
    if (activeLoops.has(pad.id)) {
      stopPad(pad.id);
    } else {
      startPad(pad, btn, evt);
    }
  }

  function startPad(pad, btn, evt) {
    sounds[pad.id](ctx.currentTime);
    ripple(btn, evt);
    const intervalId = setInterval(() => {
      sounds[pad.id](ctx.currentTime);
      ripple(btn);
    }, LOOP_INTERVAL[pad.id] || 350);

    activeLoops.set(pad.id, { intervalId, btn });
    btn.classList.add('active', 'looping');
  }

  function stopPad(padId) {
    const entry = activeLoops.get(padId);
    if (!entry) return;
    clearInterval(entry.intervalId);
    entry.btn.classList.remove('active', 'looping');
    activeLoops.delete(padId);
  }

  function stopAllLoops() {
    activeLoops.forEach((entry, padId) => stopPad(padId));
  }

  // ---------- Keyboard shortcuts ----------
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const entry = padByKey.get(e.key.toLowerCase());
    if (!entry) return;
    togglePad(entry.pad, entry.btn);
  });

  // ---------- Volume ----------
  const volumeSlider = document.getElementById('volumeSlider');
  const volValue = document.getElementById('volValue');
  volumeSlider.addEventListener('input', () => {
    const v = Number(volumeSlider.value) / 100;
    masterGain.gain.setTargetAtTime(v, ctx.currentTime, 0.01);
    volValue.textContent = volumeSlider.value + '%';
  });

  // ---------- Stop all ----------
  document.getElementById('stopAllBtn').addEventListener('click', () => {
    stopAllLoops();  // clears the repeating triggers
    stopAll();       // also cuts any currently-ringing tails immediately
  });

  // ---------- Visualizer ----------
  const canvas = document.getElementById('visualizer');
  const vctx = canvas.getContext('2d');
  const dataArray = new Uint8Array(analyser.frequencyBinCount);

  function drawVisualizer() {
    requestAnimationFrame(drawVisualizer);
    analyser.getByteFrequencyData(dataArray);

    const w = canvas.width, h = canvas.height;
    vctx.clearRect(0, 0, w, h);

    const barCount = dataArray.length;
    const barWidth = w / barCount;
    for (let i = 0; i < barCount; i++) {
      const value = dataArray[i] / 255;
      const barHeight = Math.max(2, value * h);
      const hue = 320 - (i / barCount) * 140; // pink -> cyan sweep
      vctx.fillStyle = `hsl(${hue}, 90%, 60%)`;
      vctx.shadowColor = `hsl(${hue}, 90%, 60%)`;
      vctx.shadowBlur = 6;
      vctx.fillRect(i * barWidth, h - barHeight, barWidth - 2, barHeight);
    }
  }
  drawVisualizer();
})();

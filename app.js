// Constants
const STEFAN_BOLTZMANN = 5.67e-8; // W/(m²·K⁴)

// State management
let state = {
  solarConstant: 1361,
  albedo: 0.30,
  emissivity: 0.94,
  layers: 1,
  atmEmissivity: 0.78
};

// Earth temperature history data
const temperatureHistory = [
  { period: "Hadean", time_ga: 4.25, temp_range: "85-230°C", temp_avg: 157.5, solar_luminosity: 70, factors: "Formation impacts, no atmosphere initially, high volcanic activity" },
  { period: "Early Archean", time_ga: 3.75, temp_range: "55-85°C", temp_avg: 70, solar_luminosity: 72, factors: "Faint young sun paradox, high CO₂/CH₄ greenhouse effect" },
  { period: "Late Archean", time_ga: 3.0, temp_range: "50-70°C", temp_avg: 60, solar_luminosity: 77, factors: "Strong greenhouse gases, early life forms" },
  { period: "Huronian Glaciation", time_ga: 2.25, temp_range: "-50 to 0°C", temp_avg: -25, solar_luminosity: 82, factors: "First snowball Earth, oxygen reduced CH₄" },
  { period: "Cryogenian Snowball", time_ma: 678, temp_range: "-40 to -5°C", temp_avg: -22.5, solar_luminosity: 94, factors: "Severe glaciation, high albedo" },
  { period: "Cambrian", time_ma: 513, temp_range: "18-22°C", temp_avg: 20, solar_luminosity: 97, factors: "Moderate greenhouse, life diversification" },
  { period: "Carboniferous Ice Age", time_ma: 310, temp_range: "12-16°C", temp_avg: 14, solar_luminosity: 99, factors: "Plant growth reduced CO₂" },
  { period: "Permian-Triassic", time_ma: 252, temp_range: "28-35°C", temp_avg: 31.5, solar_luminosity: 99, factors: "Massive volcanism, hottest ever, Great Dying" },
  { period: "Cretaceous Peak", time_ma: 83, temp_range: "23-28°C", temp_avg: 25.5, solar_luminosity: 99.5, factors: "Very high CO₂, extreme greenhouse" },
  { period: "PETM", time_ma: 56, temp_range: "28-34°C", temp_avg: 31, solar_luminosity: 99.8, factors: "Rapid carbon release, rapid warming" },
  { period: "Last Glacial Maximum", time_ka: 20, temp_c: 11, temp_avg: 11, solar_luminosity: 100, factors: "Ice sheets maximum, low CO₂ (~190 ppm)" },
  { period: "Pre-industrial", time_ya: 270, temp_c: 13.7, temp_avg: 13.7, solar_luminosity: 100, factors: "Stable interglacial, CO₂ ~280 ppm" },
  { period: "Present (2025)", time_ya: 0, temp_c: 15.1, temp_avg: 15.1, solar_luminosity: 100, factors: "Anthropogenic CO₂ (~425 ppm)" }
];

// Calculate time in years before present
function getTimeInYears(item) {
  if (item.time_ga) return item.time_ga * 1e9;
  if (item.time_ma) return item.time_ma * 1e6;
  if (item.time_ka) return item.time_ka * 1e3;
  if (item.time_ya !== undefined) return item.time_ya;
  return 0;
}

// Temperature calculation
function calculateTemperature() {
  const { solarConstant, albedo, emissivity, layers, atmEmissivity } = state;
  
  let temperature;
  if (layers === 0) {
    // No atmosphere model: T = [(1-α)S₀/(4σε_s)]^(1/4)
    temperature = Math.pow(
      ((1 - albedo) * solarConstant) / (4 * STEFAN_BOLTZMANN * emissivity),
      0.25
    );
  } else {
    // N-layer atmosphere model
    // Effective emissivity: ε_eff = 1 - (1 - ε_atm)^n
    const effectiveEmissivity = 1 - Math.pow(1 - atmEmissivity, layers);
    
    // Temperature: T = [(1-α)S₀/(4σε_s) × (1 + ε_eff)]^(1/4)
    temperature = Math.pow(
      ((1 - albedo) * solarConstant) / (4 * STEFAN_BOLTZMANN * emissivity) * (1 + effectiveEmissivity),
      0.25
    );
  }
  
  return temperature;
}

// Update display
function updateDisplay() {
  const tempK = calculateTemperature();
  const tempC = tempK - 273.15;
  
  // Calculate no-atmosphere temperature for greenhouse effect
  const noAtmTemp = Math.pow(
    ((1 - state.albedo) * state.solarConstant) / (4 * STEFAN_BOLTZMANN * state.emissivity),
    0.25
  );
  const greenhouseEffect = tempK - noAtmTemp;
  
  // Calculate radiation values
  const absorbedRad = (1 - state.albedo) * state.solarConstant / 4;
  const emittedRad = STEFAN_BOLTZMANN * state.emissivity * Math.pow(tempK, 4);
  const reflectedRad = state.albedo * state.solarConstant / 4;
  
  // Update displays
  document.getElementById('tempKelvin').textContent = tempK.toFixed(1);
  document.getElementById('tempCelsius').textContent = tempC.toFixed(1);
  document.getElementById('absorbedRad').textContent = absorbedRad.toFixed(0);
  document.getElementById('emittedRad').textContent = emittedRad.toFixed(0);
  document.getElementById('greenhouse').textContent = greenhouseEffect > 0 ? '+' + greenhouseEffect.toFixed(1) : greenhouseEffect.toFixed(1);
  document.getElementById('reflectedRad').textContent = reflectedRad.toFixed(0);
  
  // Update formula display
  let formula;
  if (state.layers === 0) {
    formula = `T = [(1-α) × S₀ / (4 × σ × ε_s)]^(1/4)<br>T = [(1-${state.albedo}) × ${state.solarConstant} / (4 × 5.67×10⁻⁸ × ${state.emissivity})]^(1/4)`;
  } else {
    const effectiveEmissivity = 1 - Math.pow(1 - state.atmEmissivity, state.layers);
    if (state.layers === 1) {
      formula = `ε_eff = 1 - (1 - ε_atm)^n = ${effectiveEmissivity.toFixed(3)}<br>T = [(1-α) × S₀ / (4 × σ × ε_s) × (1 + ε_eff)]^(1/4)<br>T = [(1-${state.albedo}) × ${state.solarConstant} / (4 × 5.67×10⁻⁸ × ${state.emissivity}) × (1 + ${effectiveEmissivity.toFixed(3)})]^(1/4)`;
    } else {
      formula = `ε_eff = 1 - (1 - ${state.atmEmissivity})^${state.layers} = ${effectiveEmissivity.toFixed(3)}<br>T = [(1-α) × S₀ / (4 × σ × ε_s) × (1 + ε_eff)]^(1/4)<br>T = [(1-${state.albedo}) × ${state.solarConstant} / (4 × 5.67×10⁻⁸ × ${state.emissivity}) × (1 + ${effectiveEmissivity.toFixed(3)})]^(1/4)`;
    }
  }
  document.getElementById('formulaText').innerHTML = formula;
  
  // Update energy diagram
  drawEnergyDiagram();
}

// Draw energy balance diagram
function drawEnergyDiagram() {
  const canvas = document.getElementById('energyDiagram');
  if (!canvas) return;
  // Make the canvas match its CSS display size and support high-DPI
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const displayWidth = Math.max(300, Math.round(rect.width));
  const displayHeight = Math.max(240, Math.round(rect.height));
  canvas.width = Math.round(displayWidth * dpr);
  canvas.height = Math.round(displayHeight * dpr);

  const ctx = canvas.getContext('2d');
  // Scale drawing operations for device pixel ratio
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const width = displayWidth;
  const height = displayHeight;
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Colors
  const sunColor = '#FDB813';
  const reflectedColor = '#87CEEB';
  const absorbedColor = '#005368ff';
  const emittedColor = '#9B59B6';
  const atmColor = 'rgba(100, 149, 237, 0.3)';
  
  // Layout adaptively based on canvas size
  const centerX = Math.round(width * 0.45);
  const centerY = Math.round(height * 0.55);
  const sunX = Math.round(width * 0.12);
  const sunY = Math.round(height * 0.18);

  // Earth radius scales with canvas
  const earthRadius = Math.round(Math.min(width, height) * 0.12);

  // Draw Sun
  ctx.fillStyle = sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, Math.max(12, Math.round(Math.min(width, height) * 0.06)), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.font = Math.max(10, Math.round(Math.min(width, height) * 0.03)) + 'px Arial';
  ctx.fillText('Sun', sunX - 6, sunY + Math.max(18, Math.round(Math.min(width, height) * 0.08)));

  // Incoming solar radiation arrow
  drawArrow(ctx, sunX, sunY + 30, centerX - earthRadius, centerY , sunColor, 'Incoming\nSolar', 3);

  // Earth
  ctx.fillStyle = '#4A90E2';
  ctx.beginPath();
  ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2ECC71';
  ctx.beginPath();
  ctx.arc(centerX, centerY, Math.max(earthRadius - 5, Math.round(earthRadius * 0.8)), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.font = Math.max(11, Math.round(Math.min(width, height) * 0.035)) + 'px Arial';
  ctx.fillText('Earth', centerX - earthRadius, centerY + earthRadius + 16);
  
  // Reflected radiation
  drawArrow(ctx, 200, 170, 90, 70, reflectedColor, 'Reflected', 2);
  
  // Absorbed radiation
  ctx.fillStyle = absorbedColor;
  ctx.font = '11px Arial';
  ctx.fillText('Absorbed', 210, 180);
  
  // Atmospheric layer(s) - draw proportional rings and fit them inside the canvas
  if (state.layers > 0) {
    ctx.strokeStyle = atmColor;
    ctx.fillStyle = atmColor;

    const maxLayersToDraw = Math.min(Math.max(1, Math.round(state.layers)), 12); // cap at 12 for readability

    // Compute available radius for the outermost atmosphere
    const maxAvailableRadius = Math.min(width - centerX - 20, centerY - 20, Math.min(width, height) * 0.45);
    const startRadius = earthRadius + Math.max(6, Math.round(earthRadius * 0.25));
    let spacing = (maxAvailableRadius - startRadius) / Math.max(maxLayersToDraw, 1);
    if (!isFinite(spacing) || spacing < 4) spacing = 6;
    spacing = Math.min(spacing, 30);

    for (let i = 0; i < maxLayersToDraw; i++) {
      const r = startRadius + i * spacing;
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#333';
    ctx.font = Math.max(11, Math.round(Math.min(width, height) * 0.03)) + 'px Arial';
    ctx.fillText('Atmosphere', centerX + Math.round(earthRadius * 1.2), centerY - Math.round(earthRadius * 1.5));
    ctx.fillText(`(${state.layers} layer${state.layers > 1 ? 's' : ''})`, centerX + Math.round(earthRadius * 1.2), centerY - Math.round(earthRadius * 1.2));

    // Greenhouse effect arrows (position relative to Earth)
    drawArrow(ctx, centerX + earthRadius, centerY - 10, centerX + earthRadius + Math.round(spacing / 1.5), centerY - Math.round(spacing * 0.8), emittedColor, 'IR out', 2);
    drawArrow(ctx, centerX + earthRadius, centerY + 10, centerX + earthRadius + Math.round(spacing / 1.5), centerY + Math.round(spacing * 0.8), emittedColor, 'IR back', 2);
  } else {
    // Direct emission to space
    drawArrow(ctx, centerX + earthRadius, centerY - 10, centerX + earthRadius + 60, centerY - 60, emittedColor, 'IR to\nspace', 2);
  }
}

// Helper function to draw arrows
function drawArrow(ctx, x1, y1, x2, y2, color, label, width = 2) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  
  // Draw line
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  
  // Draw arrowhead
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(angle - Math.PI / 6), y2 - 10 * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - 10 * Math.cos(angle + Math.PI / 6), y2 - 10 * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  
  // Draw label
  if (label) {
    ctx.fillStyle = '#333';
    ctx.font = '10px Arial';
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const lines = label.split('\n');
    lines.forEach((line, i) => {
      ctx.fillText(line, midX + 5, midY + i * 12);
    });
  }
}

// Event listeners for sliders
function setupSliders() {
  const sliders = [
    { id: 'solarConstant', key: 'solarConstant', suffix: ' W/m²' },
    { id: 'albedo', key: 'albedo', suffix: '' },
    { id: 'emissivity', key: 'emissivity', suffix: '' },
    { id: 'layers', key: 'layers', suffix: '' },
    { id: 'atmEmissivity', key: 'atmEmissivity', suffix: '' }
  ];
  
  sliders.forEach(({ id, key, suffix }) => {
    const slider = document.getElementById(id);
    const display = document.getElementById(id + 'Value');
    
    slider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      state[key] = value;
      display.textContent = value + suffix;
      updateDisplay();
    });
  });
}

// Preset configurations
function setPreset(preset) {
  const presets = {
    earth: { solarConstant: 1361, albedo: 0.30, emissivity: 0.94, layers: 1, atmEmissivity: 0.78 },
    snowball: { solarConstant: 1361, albedo: 0.70, emissivity: 0.94, layers: 0, atmEmissivity: 0.78 },
    greenhouse: { solarConstant: 1361, albedo: 0.20, emissivity: 0.94, layers: 8, atmEmissivity: 0.85 },
    noatm: { solarConstant: 1361, albedo: 0.30, emissivity: 0.94, layers: 0, atmEmissivity: 0 }
  };
  
  if (presets[preset]) {
    state = { ...presets[preset] };
    
    // Update slider positions and displays
    Object.keys(state).forEach(key => {
      const element = document.getElementById(key);
      if (element) {
        element.value = state[key];
        const suffix = key === 'solarConstant' ? ' W/m²' : '';
        document.getElementById(key + 'Value').textContent = state[key] + suffix;
      }
    });
    
    updateDisplay();
  }
}

// Tab switching
function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-button');
  const tabContents = document.querySelectorAll('.tab-content');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabName = button.dataset.tab;
      
      // Update active states
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      button.classList.add('active');
      document.getElementById(tabName).classList.add('active');
      
      // Initialize tab-specific content
      if (tabName === 'history') {
        initHistoryTab();
      } else if (tabName === 'comparison') {
        initComparisonTab();
      }
    });
  });
}

// History tab
let historyChart = null;

function initHistoryTab() {
  if (historyChart) return; // Already initialized
  
  // Create timeline chart
  const ctx = document.getElementById('historyChart');
  if (!ctx) return;
  
  // Prepare data with time in billions of years for x-axis
  const dataPoints = temperatureHistory.map(item => ({
    x: -getTimeInYears(item) / 1e9, // Negative for billions of years ago
    y: item.temp_avg,
    ...item
  })).reverse();
  
  historyChart = new Chart(ctx, {
    type: 'line',
    data: {
      datasets: [{
        label: 'Earth Temperature',
        data: dataPoints,
        borderColor: '#1FB8CD',
        backgroundColor: 'rgba(31, 184, 205, 0.1)',
        borderWidth: 3,
        pointRadius: 6,
        pointHoverRadius: 8,
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          callbacks: {
            title: (items) => items[0].raw.period,
            label: (item) => `Temperature: ${item.raw.temp_range}`,
            afterLabel: (item) => [
              `Solar Luminosity: ${item.raw.solar_luminosity}%`,
              `Factors: ${item.raw.factors}`
            ]
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          title: {
            display: true,
            text: 'Billions of Years Ago'
          },
          reverse: true,
          ticks: {
            callback: (value) => Math.abs(value).toFixed(1)
          }
        },
        y: {
          title: {
            display: true,
            text: 'Temperature (°C)'
          }
        }
      },
      onClick: (event, elements) => {
        if (elements.length > 0) {
          const index = elements[0].index;
          showPeriodDetails(dataPoints[index]);
        }
      }
    }
  });
  
  // Create timeline points
  createTimelinePoints();
}

function createTimelinePoints() {
  const container = document.getElementById('timelinePoints');
  if (!container) return;
  
  container.innerHTML = '';
  
  temperatureHistory.forEach((item, index) => {
    const point = document.createElement('div');
    point.className = 'timeline-point';
    
    let timeLabel;
    if (item.time_ga) timeLabel = `${item.time_ga} Ga`;
    else if (item.time_ma) timeLabel = `${item.time_ma} Ma`;
    else if (item.time_ka) timeLabel = `${item.time_ka} ka`;
    else timeLabel = 'Present';
    
    point.innerHTML = `
      <h4>${item.period}</h4>
      <div class="time-label">${timeLabel}</div>
    `;
    
    point.addEventListener('click', () => {
      document.querySelectorAll('.timeline-point').forEach(p => p.classList.remove('selected'));
      point.classList.add('selected');
      showPeriodDetails(item);
    });
    
    container.appendChild(point);
  });
}

function showPeriodDetails(item) {
  const detailsDiv = document.getElementById('periodDetails');
  if (!detailsDiv) return;
  
  let timeLabel;
  if (item.time_ga) timeLabel = `${item.time_ga} billion years ago`;
  else if (item.time_ma) timeLabel = `${item.time_ma} million years ago`;
  else if (item.time_ka) timeLabel = `${item.time_ka} thousand years ago`;
  else timeLabel = 'Present day';
  
  document.getElementById('periodName').textContent = item.period;
  document.getElementById('periodTime').textContent = timeLabel;
  document.getElementById('periodTemp').textContent = item.temp_range;
  document.getElementById('periodSolar').textContent = item.solar_luminosity;
  document.getElementById('periodFactors').textContent = item.factors;
  
  detailsDiv.style.display = 'block';
}

// Comparison tab
let comparisonChart = null;

function initComparisonTab() {
  if (!comparisonChart) {
    createComparisonChart();
  }
  
  // Update chart when factor changes
  const selector = document.getElementById('comparisonFactor');
  if (selector) {
    selector.addEventListener('change', updateComparisonChart);
  }
}

function createComparisonChart() {
  const ctx = document.getElementById('comparisonChart');
  if (!ctx) return;
  
  comparisonChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: []
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: ''
          }
        },
        y: {
          title: {
            display: true,
            text: 'Temperature (K)'
          }
        }
      }
    }
  });
  
  updateComparisonChart();
}

function updateComparisonChart() {
  if (!comparisonChart) return;
  
  const factor = document.getElementById('comparisonFactor').value;
  let labels = [];
  let data = [];
  let xLabel = '';
  
  const baseState = { ...state };
  
  switch (factor) {
    case 'albedo':
      xLabel = 'Albedo';
      for (let a = 0; a <= 0.9; a += 0.05) {
        labels.push(a.toFixed(2));
        const temp = calculateTempWithParams({ ...baseState, albedo: a });
        data.push(temp);
      }
      break;
      
    case 'solar':
      xLabel = 'Solar Constant (W/m²)';
      for (let s = 900; s <= 1500; s += 50) {
        labels.push(s.toString());
        const temp = calculateTempWithParams({ ...baseState, solarConstant: s });
        data.push(temp);
      }
      break;
      
    case 'greenhouse':
      xLabel = 'Number of Atmospheric Layers';
      for (let n = 0; n <= 10; n++) {
        labels.push(n.toString());
        const temp = calculateTempWithParams({ ...baseState, layers: n });
        data.push(temp);
      }
      break;
      
    case 'emissivity':
      xLabel = 'Atmospheric Emissivity';
      for (let e = 0; e <= 1.0; e += 0.05) {
        labels.push(e.toFixed(2));
        const temp = calculateTempWithParams({ ...baseState, atmEmissivity: e });
        data.push(temp);
      }
      break;
  }
  
  comparisonChart.data.labels = labels;
  comparisonChart.data.datasets = [{
    label: 'Surface Temperature',
    data: data,
    borderColor: '#1FB8CD',
    backgroundColor: 'rgba(31, 184, 205, 0.1)',
    borderWidth: 3,
    pointRadius: 4,
    fill: true,
    tension: 0.3
  }];
  
  comparisonChart.options.scales.x.title.text = xLabel;
  comparisonChart.update();
}

function calculateTempWithParams(params) {
  const { solarConstant, albedo, emissivity, layers, atmEmissivity } = params;
  
  if (layers === 0) {
    // No atmosphere: T = [(1-α)S₀/(4σε_s)]^(1/4)
    return Math.pow(
      ((1 - albedo) * solarConstant) / (4 * STEFAN_BOLTZMANN * emissivity),
      0.25
    );
  } else {
    // N-layer atmosphere with effective emissivity
    const effectiveEmissivity = 1 - Math.pow(1 - atmEmissivity, layers);
    
    // T = [(1-α)S₀/(4σε_s) × (1 + ε_eff)]^(1/4)
    return Math.pow(
      ((1 - albedo) * solarConstant) / (4 * STEFAN_BOLTZMANN * emissivity) * (1 + effectiveEmissivity),
      0.25
    );
  }
}

// Initialize app
function init() {
  setupTabs();
  setupSliders();
  updateDisplay();
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
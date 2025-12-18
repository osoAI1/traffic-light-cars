// script.js - Fixed Traffic Light Logic
document.addEventListener('DOMContentLoaded', function() {
    // ================= DOM Elements =================
    const nsLights = {
        red: document.getElementById("ns-red"),
        yellow: document.getElementById("ns-yellow"),
        green: document.getElementById("ns-green")
    };
    
    const ewLights = {
        red: document.getElementById("ew-red"),
        yellow: document.getElementById("ew-yellow"),
        green: document.getElementById("ew-green")
    };
    
    const stateDisplay = document.getElementById("state");
    const timerDisplay = document.getElementById("timer");
    const nsCarsDisplay = document.getElementById("ns-cars");
    const ewCarsDisplay = document.getElementById("ew-cars");
    const nsTrendDisplay = document.getElementById("ns-trend");
    const ewTrendDisplay = document.getElementById("ew-trend");
    const currentTimeDisplay = document.getElementById("current-time");
    const emergencyBtn = document.querySelector('.btn-emergency');
    const resumeBtn = document.querySelector('.btn-resume');
    
    // ================= State Variables =================
    let chartTimeCounter = 0;
    let previousTrafficData = { ns: 10, ew: 5 };
    let isEmergencyMode = false;
    let lastUpdateTime = Date.now();
    let currentState = "";
    
    // ================= Time Display =================
    function updateClock() {
        const now = new Date();
        currentTimeDisplay.textContent = now.toLocaleTimeString('en-US', { 
            hour12: true, 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    }
    
    // Update clock every second
    setInterval(updateClock, 1000);
    updateClock();
    
    // ================= Chart Initialization =================
    const stateChartCtx = document.getElementById('stateChart').getContext('2d');
    const trafficChartCtx = document.getElementById('trafficChart').getContext('2d');
    
    // Create gradient for charts
    function createGradient(ctx, color) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, `${color}40`);
        gradient.addColorStop(1, `${color}05`);
        return gradient;
    }
    
    // State Chart (Signal Status)
    const stateChart = new Chart(stateChartCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'NS Signal Active',
                    data: [],
                    borderColor: '#10b981',
                    backgroundColor: createGradient(stateChartCtx, '#10b981'),
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 6
                },
                {
                    label: 'EW Signal Active',
                    data: [],
                    borderColor: '#0ea5e9',
                    backgroundColor: createGradient(stateChartCtx, '#0ea5e9'),
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#f8fafc',
                        font: { size: 12 },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 46, 0.95)',
                    titleColor: '#f8fafc',
                    bodyColor: '#f8fafc',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y === 1 ? 'Active' : 'Inactive'}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#94a3b8', maxRotation: 0 },
                    title: {
                        display: true,
                        text: 'Time',
                        color: '#94a3b8',
                        font: { size: 12 }
                    }
                },
                y: {
                    min: 0,
                    max: 1,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { 
                        color: '#94a3b8',
                        callback: function(value) {
                            return value === 1 ? 'Active' : 'Inactive';
                        }
                    },
                    title: {
                        display: true,
                        text: 'Signal State',
                        color: '#94a3b8',
                        font: { size: 12 }
                    }
                }
            }
        }
    });
    
    // Traffic Chart
    const trafficChart = new Chart(trafficChartCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'North-South Traffic',
                    data: [],
                    borderColor: '#ef4444',
                    backgroundColor: createGradient(trafficChartCtx, '#ef4444'),
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 6
                },
                {
                    label: 'East-West Traffic',
                    data: [],
                    borderColor: '#f59e0b',
                    backgroundColor: createGradient(trafficChartCtx, '#f59e0b'),
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true,
                    pointRadius: 0,
                    pointHoverRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#f8fafc',
                        font: { size: 12 },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 46, 0.95)',
                    titleColor: '#f8fafc',
                    bodyColor: '#f8fafc',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#94a3b8', maxRotation: 0 },
                    title: {
                        display: true,
                        text: 'Time',
                        color: '#94a3b8',
                        font: { size: 12 }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: { color: '#94a3b8' },
                    title: {
                        display: true,
                        text: 'Number of Vehicles',
                        color: '#94a3b8',
                        font: { size: 12 }
                    }
                }
            }
        }
    });
    
    // ================= Traffic Light Functions - FIXED LOGIC =================
    function resetAllLights() {
        console.log('Resetting all lights...');
        // Reset NS lights to gray/inactive
        Object.values(nsLights).forEach(light => {
            light.style.background = "#374151";
            light.classList.remove('active-red', 'active-yellow', 'active-green');
        });
        
        // Reset EW lights to gray/inactive
        Object.values(ewLights).forEach(light => {
            light.style.background = "#374151";
            light.classList.remove('active-red', 'active-yellow', 'active-green');
        });
    }
    
    function activateLight(lightElement, color) {
        // First remove all color classes
        lightElement.classList.remove('active-red', 'active-yellow', 'active-green');
        
        // Set background color based on the color type
        switch(color) {
            case 'red':
                lightElement.style.background = "#ef4444";
                lightElement.classList.add('active-red');
                break;
            case 'yellow':
                lightElement.style.background = "#f59e0b";
                lightElement.classList.add('active-yellow');
                break;
            case 'green':
                lightElement.style.background = "#10b981";
                lightElement.classList.add('active-green');
                break;
            default:
                lightElement.style.background = "#374151";
        }
    }
    
    function updateLightsForState(state) {
        console.log('Updating lights for state:', state);
        
        // Always reset all lights first
        resetAllLights();
        
        // Set lights based on state
        switch(state) {
            case "NS_GREEN":
                console.log('Setting NS Green, EW Red');
                // NS: Green active
                activateLight(nsLights.green, 'green');
                // EW: Red active
                activateLight(ewLights.red, 'red');
                break;
                
            case "NS_YELLOW":
                console.log('Setting NS Yellow, EW Red');
                // NS: Yellow active
                activateLight(nsLights.yellow, 'yellow');
                // EW: Red active
                activateLight(ewLights.red, 'red');
                break;
                
            case "EW_GREEN":
                console.log('Setting EW Green, NS Red');
                // EW: Green active
                activateLight(ewLights.green, 'green');
                // NS: Red active
                activateLight(nsLights.red, 'red');
                break;
                
            case "EW_YELLOW":
                console.log('Setting EW Yellow, NS Red');
                // EW: Yellow active
                activateLight(ewLights.yellow, 'yellow');
                // NS: Red active
                activateLight(nsLights.red, 'red');
                break;
                
            case "ALL_RED":
                console.log('Setting All Red');
                // Both directions: Red active
                activateLight(nsLights.red, 'red');
                activateLight(ewLights.red, 'red');
                break;
                
            default:
                console.log('Unknown state, defaulting to all red');
                activateLight(nsLights.red, 'red');
                activateLight(ewLights.red, 'red');
        }
        
        // Log current state for debugging
        console.log('Current light states:');
        console.log('NS - Red:', nsLights.red.style.background, 
                    'Yellow:', nsLights.yellow.style.background, 
                    'Green:', nsLights.green.style.background);
        console.log('EW - Red:', ewLights.red.style.background, 
                    'Yellow:', ewLights.yellow.style.background, 
                    'Green:', ewLights.green.style.background);
    }
    
    // ================= Traffic Trend Analysis =================
    function analyzeTrafficTrend(current, previous) {
        const diff = current - previous;
        const percentageChange = previous > 0 ? (diff / previous) * 100 : 100;
        
        if (percentageChange > 50) return { symbol: "↗ ↗", text: "Heavy Increase", color: "#ef4444" };
        if (percentageChange > 20) return { symbol: "↗", text: "Increasing", color: "#f59e0b" };
        if (percentageChange < -50) return { symbol: "↘ ↘", text: "Sharp Decrease", color: "#10b981" };
        if (percentageChange < -20) return { symbol: "↘", text: "Decreasing", color: "#10b981" };
        if (Math.abs(percentageChange) < 10) return { symbol: "→", text: "Stable", color: "#94a3b8" };
        return { symbol: "→", text: "Normal", color: "#94a3b8" };
    }
    
    // ================= UI Update Function =================
    function updateUI(data) {
        console.log('Received data from server:', data);
        
        // Track state changes
        if (currentState !== data.state) {
            console.log(`State changed from ${currentState} to ${data.state}`);
            currentState = data.state;
        }
        
        // Update traffic light state
        updateLightsForState(data.state);
        
        // Update state display with appropriate color
        switch(data.state) {
            case "NS_GREEN":
                stateDisplay.textContent = "North-South Green";
                stateDisplay.style.color = "#10b981";
                break;
            case "NS_YELLOW":
                stateDisplay.textContent = "North-South Yellow";
                stateDisplay.style.color = "#f59e0b";
                break;
            case "EW_GREEN":
                stateDisplay.textContent = "East-West Green";
                stateDisplay.style.color = "#10b981";
                break;
            case "EW_YELLOW":
                stateDisplay.textContent = "East-West Yellow";
                stateDisplay.style.color = "#f59e0b";
                break;
            case "ALL_RED":
                stateDisplay.textContent = "All Red";
                stateDisplay.style.color = "#ef4444";
                break;
            default:
                stateDisplay.textContent = "Unknown State";
                stateDisplay.style.color = "#94a3b8";
        }
        
        // Update timer with color coding
        if (data.timer === 999) {
            timerDisplay.textContent = "∞";
            timerDisplay.style.color = "#ef4444";
        } else {
            timerDisplay.textContent = `${data.timer}s`;
            
            if (data.timer <= 3) {
                timerDisplay.style.color = "#ef4444";
            } else if (data.timer <= 6) {
                timerDisplay.style.color = "#f59e0b";
            } else {
                timerDisplay.style.color = "#10b981";
            }
        }
        
        // Update traffic counts
        nsCarsDisplay.textContent = data.ns_cars;
        ewCarsDisplay.textContent = data.ew_cars;
        
        // Analyze and display traffic trends
        const nsTrend = analyzeTrafficTrend(data.ns_cars, previousTrafficData.ns);
        const ewTrend = analyzeTrafficTrend(data.ew_cars, previousTrafficData.ew);
        
        nsTrendDisplay.innerHTML = `<span style="color:${nsTrend.color}">${nsTrend.symbol}</span> ${nsTrend.text}`;
        ewTrendDisplay.innerHTML = `<span style="color:${ewTrend.color}">${ewTrend.symbol}</span> ${ewTrend.text}`;
        
        // Save current traffic for next comparison
        previousTrafficData = { ns: data.ns_cars, ew: data.ew_cars };
        
        // Update charts
        updateCharts(data);
        
        // Update emergency mode status
        if (data.state === "ALL_RED" && data.timer === 999) {
            isEmergencyMode = true;
            emergencyBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Emergency Active';
            emergencyBtn.style.opacity = '0.8';
            emergencyBtn.style.background = 'linear-gradient(135deg, #dc2626, #991b1b)';
        } else if (isEmergencyMode) {
            isEmergencyMode = false;
            emergencyBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Emergency Mode';
            emergencyBtn.style.opacity = '1';
            emergencyBtn.style.background = 'linear-gradient(135deg, var(--accent-red), #dc2626)';
        }
        
        lastUpdateTime = Date.now();
    }
    
    // ================= Chart Update Function =================
    function updateCharts(data) {
        chartTimeCounter++;
        const timeLabel = new Date().toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        
        // Update state chart
        stateChart.data.labels.push(timeLabel);
        stateChart.data.datasets[0].data.push(data.state === "NS_GREEN" ? 1 : 0);
        stateChart.data.datasets[1].data.push(data.state === "EW_GREEN" ? 1 : 0);
        
        // Update traffic chart
        trafficChart.data.labels.push(timeLabel);
        trafficChart.data.datasets[0].data.push(data.ns_cars);
        trafficChart.data.datasets[1].data.push(data.ew_cars);
        
        // Keep only last 25 data points for clean visualization
        const maxDataPoints = 25;
        if (stateChart.data.labels.length > maxDataPoints) {
            stateChart.data.labels.shift();
            stateChart.data.datasets.forEach(dataset => dataset.data.shift());
            trafficChart.data.labels.shift();
            trafficChart.data.datasets.forEach(dataset => dataset.data.shift());
        }
        
        // Smooth updates
        stateChart.update('none');
        trafficChart.update('none');
    }
    
    // ================= Debug Functions =================
    function testAllLights() {
        console.log('Testing all lights sequence...');
        
        // Test NS Green
        setTimeout(() => {
            updateLightsForState("NS_GREEN");
            console.log('Test: NS Green');
        }, 1000);
        
        // Test NS Yellow
        setTimeout(() => {
            updateLightsForState("NS_YELLOW");
            console.log('Test: NS Yellow');
        }, 3000);
        
        // Test EW Green
        setTimeout(() => {
            updateLightsForState("EW_GREEN");
            console.log('Test: EW Green');
        }, 5000);
        
        // Test EW Yellow
        setTimeout(() => {
            updateLightsForState("EW_YELLOW");
            console.log('Test: EW Yellow');
        }, 7000);
        
        // Test All Red
        setTimeout(() => {
            updateLightsForState("ALL_RED");
            console.log('Test: All Red');
        }, 9000);
    }
    
    // ================= API Communication =================
    async function fetchState() {
        try {
            const response = await fetch("/state");
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('API Response:', data);
            updateUI(data);
            
        } catch (error) {
            console.error('Error fetching traffic state:', error);
            
            // Show error state
            stateDisplay.textContent = "Connection Error";
            stateDisplay.style.color = "#ef4444";
            timerDisplay.textContent = "0s";
            timerDisplay.style.color = "#ef4444";
            
            // Blink lights to indicate error
            if (Date.now() - lastUpdateTime > 5000) { // Only if no update for 5 seconds
                const blinkRed = Date.now() % 1000 < 500;
                Object.values(nsLights).forEach(light => {
                    light.style.background = blinkRed ? "#ef4444" : "#374151";
                });
                Object.values(ewLights).forEach(light => {
                    light.style.background = blinkRed ? "#ef4444" : "#374151";
                });
            }
        }
    }
    
    async function triggerEmergency() {
        try {
            emergencyBtn.disabled = true;
            emergencyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Activating...';
            
            const response = await fetch("/emergency");
            
            if (!response.ok) {
                throw new Error('Emergency activation failed');
            }
            
            // Give immediate feedback
            updateLightsForState("ALL_RED");
            stateDisplay.textContent = "Emergency Mode";
            stateDisplay.style.color = "#ef4444";
            timerDisplay.textContent = "∞";
            timerDisplay.style.color = "#ef4444";
            
            // Fetch updated state
            setTimeout(fetchState, 500);
            
        } catch (error) {
            console.error('Emergency mode error:', error);
            alert('Failed to activate emergency mode. Please try again.');
        } finally {
            setTimeout(() => {
                emergencyBtn.disabled = false;
                emergencyBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Emergency Mode';
            }, 1000);
        }
    }
    
    async function triggerResume() {
        try {
            resumeBtn.disabled = true;
            resumeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Resuming...';
            
            const response = await fetch("/resume");
            
            if (!response.ok) {
                throw new Error('Resume operation failed');
            }
            
            // Give immediate feedback
            stateDisplay.textContent = "Resuming...";
            stateDisplay.style.color = "#0ea5e9";
            
            // Fetch updated state
            setTimeout(fetchState, 500);
            
        } catch (error) {
            console.error('Resume error:', error);
            alert('Failed to resume normal operation. Please try again.');
        } finally {
            setTimeout(() => {
                resumeBtn.disabled = false;
                resumeBtn.innerHTML = '<i class="fas fa-play-circle"></i> Resume Normal';
            }, 1000);
        }
    }
    
    // ================= Event Listeners =================
    emergencyBtn.addEventListener('click', triggerEmergency);
    resumeBtn.addEventListener('click', triggerResume);
    
    // Add test button for debugging
    const testBtn = document.createElement('button');
    testBtn.textContent = 'Test Lights';
    testBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        padding: 8px 16px;
        background: #0ea5e9;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        z-index: 1000;
        font-size: 12px;
    `;
    testBtn.addEventListener('click', testAllLights);
    document.body.appendChild(testBtn);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'e' || e.key === 'E') {
            if (!emergencyBtn.disabled) triggerEmergency();
        } else if (e.key === 'r' || e.key === 'R') {
            if (!resumeBtn.disabled) triggerResume();
        } else if (e.key === ' ') {
            e.preventDefault();
            fetchState(); // Force refresh with spacebar
        } else if (e.key === 't' || e.key === 'T') {
            testAllLights();
        }
    });
    
    // Add click handlers for debugging lights
    Object.entries(nsLights).forEach(([color, light]) => {
        light.addEventListener('click', () => {
            console.log(`NS ${color.toUpperCase()} light clicked - Current color: ${light.style.background}`);
            // Manually toggle this light for testing
            if (light.style.background.includes('rgb(55, 65, 81)')) { // Gray
                activateLight(light, color);
            } else {
                activateLight(light, 'gray');
            }
        });
    });
    
    Object.entries(ewLights).forEach(([color, light]) => {
        light.addEventListener('click', () => {
            console.log(`EW ${color.toUpperCase()} light clicked - Current color: ${light.style.background}`);
            // Manually toggle this light for testing
            if (light.style.background.includes('rgb(55, 65, 81)')) { // Gray
                activateLight(light, color);
            } else {
                activateLight(light, 'gray');
            }
        });
    });
    
    // ================= Initialization =================
    console.log('Traffic Control System initializing...');
    console.log('DOM Elements found:', {
        nsRed: !!nsLights.red,
        nsYellow: !!nsLights.yellow,
        nsGreen: !!nsLights.green,
        ewRed: !!ewLights.red,
        ewYellow: !!ewLights.yellow,
        ewGreen: !!ewLights.green
    });
    
    // Initial state fetch
    fetchState();
    
    // Set up polling
    setInterval(fetchState, 1000);
    
    // Add connection status indicator
    const connectionStatus = document.createElement('div');
    connectionStatus.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 8px 16px;
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
        border-radius: 20px;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 1000;
        border: 1px solid rgba(16, 185, 129, 0.3);
    `;
    
    const statusDot = document.createElement('div');
    statusDot.style.cssText = `
        width: 8px;
        height: 8px;
        background: #10b981;
        border-radius: 50%;
        animation: pulse 2s infinite;
    `;
    
    connectionStatus.appendChild(statusDot);
    connectionStatus.appendChild(document.createTextNode('Connected'));
    document.body.appendChild(connectionStatus);
    
    // Add CSS for pulse animation if not already present
    if (!document.querySelector('#pulse-animation')) {
        const style = document.createElement('style');
        style.id = 'pulse-animation';
        style.textContent = `
            @keyframes pulse {
                0% { opacity: 0.4; }
                50% { opacity: 1; }
                100% { opacity: 0.4; }
            }
        `;
        document.head.appendChild(style);
    }
    
    console.log('Traffic Control System initialized successfully');
});
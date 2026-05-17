// Initialize Telegram Web App
const tg = window.Telegram.WebApp;
tg.expand(); // Expand to full screen

// Apply Telegram Theme Colors if available
if (tg.themeParams && Object.keys(tg.themeParams).length > 0) {
    document.body.classList.add('tg-theme');
}

// Map Initialization
// Default to Tashkent coordinates
let map = L.map('map').setView([41.2995, 69.2401], 12);
let currentMarker = null;

// Add OpenStreetMap tiles (Dark Theme friendly via CSS filter or just default)
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
}).addTo(map);

// Add dark mode filter to map tiles if needed
const tiles = document.querySelector('.leaflet-tile-pane');
if(document.body.classList.contains('tg-theme') && tg.colorScheme === 'dark') {
    tiles.style.filter = 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)';
} else {
    // default dark theme filter since our app is dark themed
    tiles.style.filter = 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)';
}


// DOM Elements
const locationInfo = document.getElementById('locationInfo');
const addressText = document.getElementById('addressText');
const coordText = document.getElementById('coordText');
const confirmBtn = document.getElementById('confirmLocationBtn');
const openBotBtn = document.getElementById('openBotBtn');

// Handle Map Click
map.on('click', async function(e) {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;
    
    // Set or update marker
    if (currentMarker) {
        currentMarker.setLatLng(e.latlng);
    } else {
        currentMarker = L.marker(e.latlng).addTo(map);
    }
    
    // Show loading state
    locationInfo.style.display = 'block';
    addressText.textContent = "Manzil aniqlanmoqda...";
    coordText.textContent = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
    confirmBtn.disabled = true;

    try {
        // Reverse Geocoding using Nominatim
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
        const data = await response.json();
        
        if (data && data.display_name) {
            // Simplify address display
            const addressParts = data.display_name.split(',').slice(0, 3);
            addressText.textContent = addressParts.join(', ');
        } else {
            addressText.textContent = "Noma'lum hudud";
        }
    } catch (error) {
        console.error("Geocoding error:", error);
        addressText.textContent = "Manzilni aniqlashda xatolik yuz berdi";
    } finally {
        confirmBtn.disabled = false;
        
        // Save current location data
        window.selectedLocation = {
            latitude: lat,
            longitude: lng,
            address: addressText.textContent
        };
        
        // Prepare main button data to send back to bot
        tg.MainButton.text = "Manzilni yuborish";
        tg.MainButton.show();
    }
});

// Confirm Button click (in-app button)
confirmBtn.addEventListener('click', () => {
    if (window.selectedLocation) {
        // Send data back to Telegram bot
        tg.sendData(JSON.stringify({
            action: 'location_selected',
            location: window.selectedLocation
        }));
        tg.close();
    }
});

// Telegram Main Button click
tg.MainButton.onClick(() => {
    if (window.selectedLocation) {
        tg.sendData(JSON.stringify({
            action: 'location_selected',
            location: window.selectedLocation
        }));
        tg.close();
    }
});

// Open Bot Hero Button
openBotBtn.addEventListener('click', () => {
    tg.close(); // Closes web app and goes back to bot
});

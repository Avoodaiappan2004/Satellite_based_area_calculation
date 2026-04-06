// Initialize map
var map = L.map('map').setView([13.0827, 80.2707], 13);

// Normal map layer
var normalMap = L.tileLayer(
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  { attribution: '© OpenStreetMap' }
);

// Satellite layer
var satelliteMap = L.tileLayer(
  'https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
  {
    subdomains: ['mt0','mt1','mt2','mt3'],
    attribution: '© Google Satellite'
  }
);

// Default satellite view
satelliteMap.addTo(map);

// Toggle logic
let isSatellite = true;
document.getElementById("toggleBtn").onclick = () => {
  if (isSatellite) {
    map.removeLayer(satelliteMap);
    normalMap.addTo(map);
  } else {
    map.removeLayer(normalMap);
    satelliteMap.addTo(map);
  }
  isSatellite = !isSatellite;
};

// Feature group
var drawnItems = new L.FeatureGroup();
map.addLayer(drawnItems);

// Draw control
var drawControl = new L.Control.Draw({
  draw: {
    polygon: true,
    rectangle: false,
    polyline: false,
    circle: false,
    marker: false,
    circlemarker: false
  },
  edit: {
    featureGroup: drawnItems
  }
});
map.addControl(drawControl);

// Allow single polygon
map.on('draw:created', function (e) {
  drawnItems.clearLayers();
  drawnItems.addLayer(e.layer);
});

// Buttons
document.getElementById("drawBtn").onclick = () => {
  new L.Draw.Polygon(map).enable();
};

document.getElementById("clearBtn").onclick = () => {
  drawnItems.clearLayers();
  document.getElementById("result").innerText = "Area: --";
};

document.getElementById("calcBtn").onclick = sendCoords;

// Backend call
function sendCoords() {
  if (drawnItems.getLayers().length === 0) {
    alert("Draw a polygon first!");
    return;
  }

  var layer = drawnItems.getLayers()[0];
  var latlngs = layer.getLatLngs()[0];
  var coords = latlngs.map(p => [p.lat, p.lng]);

  fetch("http://127.0.0.1:5000/calculate-area", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coordinates: coords })
  })
  .then(res => res.json())
  .then(data => {
    let area = data.area;

    document.getElementById("result").innerHTML = `
      <b>${area.toFixed(2)}</b> m²<br>
      ${(area * 0.000247105).toFixed(2)} Acres
    `;
  })
  .catch(() => {
    alert("Backend not reachable");
  });
}
let vehicleMarker = null;
let driveInterval = null;

document.getElementById("driveBtn").onclick = () => {
  if (drawnItems.getLayers().length === 0) {
    alert("Draw area first!");
    return;
  }

  const layer = drawnItems.getLayers()[0];
  const path = layer.getLatLngs()[0];

  if (vehicleMarker) {
    map.removeLayer(vehicleMarker);
    clearInterval(driveInterval);
  }

  let index = 0;

  vehicleMarker = L.marker(path[0], {
    icon: L.divIcon({
      html: "🚛",
      className: "",
      iconSize: [30, 30]
    })
  }).addTo(map);

  driveInterval = setInterval(() => {
    vehicleMarker.setLatLng(path[index]);
    index++;

    if (index >= path.length) {
      index = 0; // loop around boundary
    }
  }, 400); // speed (lower = faster)
};

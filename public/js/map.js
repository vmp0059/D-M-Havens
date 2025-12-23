console.log("map.js loaded");

if (typeof listingLocation === "undefined") {
  console.log("listingLocation NOT received");
} else {
  const locationText = `${listingLocation}, ${listingCountry}`;

  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationText)}`)
    .then(res => res.json())
    .then(data => {
      console.log("Geocode data:", data);

      if (!data || data.length === 0) {
        console.log("No location found");
        return;
      }

      const lat = data[0].lat;
      const lon = data[0].lon;

      const map = L.map('map').setView([lat, lon], 10);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      L.marker([lat, lon])
        .addTo(map)
        .bindPopup(locationText)
        .openPopup();
    })
    .catch(err => console.error("Map error:", err));
}

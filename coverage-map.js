"use strict";
// Coordonnées officielles récupérées à partir des centres de communes de l'API Géo.
// Une seule requête pour le département, et aucune géolocalisation du visiteur.
document.addEventListener("DOMContentLoaded", async () => {
  const element = document.getElementById("geoCoverageMap");
  const status = document.getElementById("geoMapStatus");
  if (!element) return;
  if (typeof L === "undefined") {
    element.textContent = "La carte n’a pas pu être chargée. Retrouvez les 25 villes dans la liste ci-dessous.";
    return;
  }
  const towns = [["Bailly-Romainvilliers","bailly-romainvilliers"],["Bussy-Saint-Georges","bussy-saint-georges"],["Chessy","chessy"],["Coupvray","coupvray"],["Crécy-la-Chapelle","crecy-la-chapelle"],["Esbly","esbly"],["Jossigny","jossigny"],["Lagny-sur-Marne","lagny-sur-marne"],["Magny-le-Hongre","magny-le-hongre"],["Montévrain","montevrain"],["Saint-Thibault-des-Vignes","saint-thibault-des-vignes"],["Serris","serris"],["Thorigny-sur-Marne","thorigny-sur-marne"],["Villeneuve-le-Comte","villeneuve-le-comte"],["Villeneuve-Saint-Denis","villeneuve-saint-denis"],["Meaux","meaux"],["Pontault-Combault","pontault-combault"],["Torcy","torcy"],["Roissy-en-Brie","roissy-en-brie"],["Ozoir-la-Ferrière","ozoir-la-ferriere"],["Tournan-en-Brie","tournan-en-brie"],["Lognes","lognes"],["Ferrières-en-Brie","ferrieres-en-brie"],["Collégien","collegien"],["Chanteloup-en-Brie","chanteloup-en-brie"]];
  const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const map = L.map(element, {scrollWheelZoom:false}).setView([48.86,2.77],10);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom:18
  }).addTo(map);
  try {
    const response = await fetch("https://geo.api.gouv.fr/departements/77/communes?fields=nom,centre&format=json&geometry=centre", {mode:"cors"});
    if (!response.ok) throw new Error("Données géographiques indisponibles");
    const communes = await response.json();
    const byName = new Map(communes.map(c => [norm(c.nom),c]));
    const bounds = [];
    let placed = 0;
    for (const [name,slug] of towns) {
      const city = byName.get(norm(name));
      const coords = city?.centre?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const latlng = [coords[1],coords[0]];
      bounds.push(latlng);
      placed++;
      L.circleMarker(latlng, {
        radius:slug==="villeneuve-saint-denis"?9:6,
        color:"#fff",weight:2,fillColor:slug==="villeneuve-saint-denis"?"#23383e":"#ef681e",fillOpacity:1
      }).addTo(map).bindPopup(() => {
        const container = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = name;
        const link = document.createElement("a");
        link.href = "/zones-intervention/carreleur-"+slug+"/";
        link.textContent = "Voir la page carreleur";
        link.style.display = "block";
        link.style.marginTop = "7px";
        container.append(title,link);
        return container;
      });
    }
    if (bounds.length) map.fitBounds(bounds,{padding:[28,28],maxZoom:11});
    if (status) status.textContent = placed === towns.length
      ? "25 communes positionnées sur un véritable fond de carte OpenStreetMap. Cliquez sur un point pour consulter sa page. Les points indiquent les centres des communes, pas leurs limites."
      : placed+" communes positionnées sur la carte. Retrouvez les autres dans la liste ci-dessous.";
  } catch (error) {
    if (status) status.textContent = "Les points des communes ne sont pas disponibles actuellement. Retrouvez les 25 villes dans la liste ci-dessous.";
  }
});

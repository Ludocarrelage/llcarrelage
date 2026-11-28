"use strict";
// Contours administratifs des 25 communes à partir d'une seule réponse GeoJSON.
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
    // Une seule requête GeoJSON pour toutes les communes du département.
    // Les contours sont ensuite filtrés localement sur les 25 villes desservies.
    const response = await fetch("https://geo.api.gouv.fr/departements/77/communes?fields=nom,code&format=geojson&geometry=contour");
    if (!response.ok) throw new Error("HTTP "+response.status);
    const data = await response.json();
    const features = data.type === "FeatureCollection" ? data.features : Array.isArray(data) ? data : [];
    const byName = new Map(features.map(feature => [norm(feature.properties?.nom),feature]));
    const coverage = L.featureGroup().addTo(map);
    let count = 0;
    for (const [name,slug] of towns) {
      const feature = byName.get(norm(name));
      if (!feature?.geometry) continue;
      const home = slug === "villeneuve-saint-denis";
      const base = {color:home?"#23383e":"#d65d20",weight:home?3:1.6,fillColor:home?"#23383e":"#ef681e",fillOpacity:home?0.42:0.28};
      const layer = L.geoJSON(feature,{style:base}).addTo(coverage);
      layer.bindTooltip(name,{sticky:true});
      layer.bindPopup(() => {
        const content = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = name;
        const link = document.createElement("a");
        link.href = "/zones-intervention/carreleur-"+slug+"/";
        link.textContent = "Voir les prestations à "+name;
        link.style.display = "block";
        link.style.marginTop = "8px";
        content.append(title,link);
        return content;
      });
      layer.on("mouseover",()=>layer.setStyle({fillOpacity:0.55,weight:3}));
      layer.on("mouseout",()=>layer.setStyle(base));
      count++;
    }
    if (!count) throw new Error("Aucun contour reconnu");
    map.fitBounds(coverage.getBounds(),{padding:[24,24],maxZoom:11});
    if (status) status.textContent = count === towns.length
      ? "Les 25 communes sont colorées selon leurs limites administratives réelles. Cliquez sur une commune pour accéder à sa page."
      : count+" communes affichées sur 25. Retrouvez les autres dans la liste ci-dessous.";
  } catch (error) {
    console.error("LL Carrelage : erreur de carte des communes",error);
    if (status) status.textContent = "Les contours géographiques ne sont pas disponibles pour le moment. Les 25 communes restent accessibles dans la liste ci-dessous.";
  }
});

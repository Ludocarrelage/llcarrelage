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
    const response = await fetch("https://geo.api.gouv.fr/departements/77/communes?fields=nom,code&format=json");
    if (!response.ok) throw new Error("Liste indisponible");
    const directory = await response.json();
    const byName = new Map(directory.map(c => [norm(c.nom),c.code]));
    const targets = towns.map(([name,slug]) => ({name,slug,code:byName.get(norm(name))})).filter(t => t.code);
    const coverage = L.featureGroup().addTo(map);
    let count = 0;
    for (let i=0;i<targets.length;i+=5) {
      const results = await Promise.allSettled(targets.slice(i,i+5).map(async town => {
        const response = await fetch("https://geo.api.gouv.fr/communes/"+town.code+"?fields=nom,code&format=geojson&geometry=contour");
        if (!response.ok) throw new Error("Contour indisponible");
        return {town,geojson:await response.json()};
      }));
      for (const result of results) {
        if (result.status !== "fulfilled") continue;
        const {town,geojson} = result.value;
        if (!geojson.geometry) continue;
        const home = town.slug === "villeneuve-saint-denis";
        const base = {color:home?"#23383e":"#d65d20",weight:home?3:1.6,fillColor:home?"#23383e":"#ef681e",fillOpacity:home?0.42:0.28};
        const layer = L.geoJSON(geojson,{style:base}).addTo(coverage);
        layer.bindTooltip(town.name,{sticky:true});
        layer.bindPopup(() => {
          const content = document.createElement("div");
          const title = document.createElement("strong");
          title.textContent = town.name;
          const link = document.createElement("a");
          link.href = "/zones-intervention/carreleur-"+town.slug+"/";
          link.textContent = "Voir les prestations à "+town.name;
          link.style.display = "block";
          link.style.marginTop = "8px";
          content.append(title,link);
          return content;
        });
        layer.on("mouseover",()=>layer.setStyle({fillOpacity:0.55,weight:3}));
        layer.on("mouseout",()=>layer.setStyle(base));
        count++;
      }
    }
    if (count) map.fitBounds(coverage.getBounds(),{padding:[24,24],maxZoom:11});
    if (status) status.textContent = count === towns.length
      ? "25 communes colorées selon leurs limites administratives réelles. Cliquez sur une commune pour accéder à sa page."
      : count+" communes affichées sur 25. La liste ci-dessous permet d’accéder à toutes les pages locales.";
  } catch (error) {
    if (status) status.textContent = "Les contours géographiques ne sont pas disponibles actuellement. Consultez la liste des 25 communes ci-dessous.";
  }
});

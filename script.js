const screens = ["welcome", "briefing", "prediction", "reveal"];
let briefingMap, predictionMap, resultMap;
let predictionMarker = null;
let predictionLatLng = null;
let submittedLatLng = null;
const lkp = [56.6675, -5.0452];
const trailheadSearchRadius = 5000;
const exampleRadiusMetres = 2000; // illustrative teaching graphic only


function showScreen(id, addHistory = true){
  screens.forEach(screen =>
    document.getElementById(screen).classList.toggle("hidden", screen !== id)
  );

  if(addHistory){
    history.pushState({screen:id}, "", "#" + id);
  }

  window.scrollTo({top:0,behavior:"smooth"});

  if(id==="briefing" && briefingMap)
    setTimeout(()=>briefingMap.invalidateSize(),100);

  if(id==="prediction" && predictionMap)
    setTimeout(()=>predictionMap.invalidateSize(),100);

  if(id==="reveal" && resultMap)
    setTimeout(()=>resultMap.invalidateSize(),100);
}

history.replaceState({screen:"welcome"}, "", "#welcome");

window.addEventListener("popstate", event => {
  const id = event.state?.screen || "welcome";
  showScreen(id, false);
});

function icon(className){return L.divIcon({className:"",html:`<div class="${className}"></div>`,iconSize:[18,18],iconAnchor:[9,9]});}
function baseMap(elementId){
  const map=L.map(elementId,{scrollWheelZoom:true}).setView(lkp,13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  return map;
}
function addLKP(map){
  L.marker(lkp,{icon:icon("custom-pin")}).addTo(map).bindPopup("<strong>Last Known Point (LKP)</strong><br>Fictional scenario location");
}
function overpassQuery(){
  const [lat,lon]=lkp;
  return `[out:json][timeout:20];(node(around:${trailheadSearchRadius},${lat},${lon})["highway"="trailhead"];node(around:${trailheadSearchRadius},${lat},${lon})["information"="trailhead"];way(around:${trailheadSearchRadius},${lat},${lon})["highway"="trailhead"];way(around:${trailheadSearchRadius},${lat},${lon})["information"="trailhead"];);out center tags;`;
}
async function addMappedTrailheads(map){
  const note=document.getElementById("trailhead-data-note");
  try{
    const response=await fetch("https://overpass-api.de/api/interpreter",{
      method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:"data="+encodeURIComponent(overpassQuery())
    });
    if(!response.ok) throw new Error("Trailhead data request failed");
    const data=await response.json();
    const elements=data.elements||[];
    const points=[];
    elements.forEach(item=>{
      const lat=item.lat ?? item.center?.lat;
      const lon=item.lon ?? item.center?.lon;
      if(Number.isFinite(lat)&&Number.isFinite(lon)) points.push({lat,lon,tags:item.tags||{}});
    });
    points.forEach(point=>{
      const label=point.tags.name || point.tags.ref || "Mapped trailhead";
      L.marker([point.lat,point.lon],{icon:icon("custom-trail")}).addTo(map)
        .bindPopup(`<strong>${escapeHtml(label)}</strong><br>Trailhead tagged in OpenStreetMap`);
    });
    const bounds=L.latLngBounds([lkp,...points.map(p=>[p.lat,p.lon])]);
    map.fitBounds(bounds,{padding:[35,35],maxZoom:14});
    if(note) note.textContent=points.length
      ? `${points.length} OpenStreetMap-tagged trailhead(s) found within ${trailheadSearchRadius/1000} km. OpenStreetMap coverage may be incomplete.`
      : "No trailheads with the relevant OpenStreetMap tags were returned for this area. This does not mean there are no trail access points.";
  }catch(error){
    if(note) note.textContent="Trailhead data could not be loaded. Only the last known point is shown; try refreshing when you have an internet connection.";
    map.setView(lkp,13);
  }
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function initBriefingMap(){
  if(briefingMap)return;
  briefingMap=baseMap("map");
  addLKP(briefingMap);
  briefingMap.setView(lkp,13);
  addMappedTrailheads(briefingMap);
}
function initPredictionMap(){
  if(predictionMap)return;
  predictionMap=baseMap("prediction-map");
  addLKP(predictionMap);
  predictionMap.setView(lkp,13);
  addMappedTrailheads(predictionMap);
  predictionMap.on("click",e=>{
    predictionLatLng=e.latlng;
    if(predictionMarker) predictionMarker.setLatLng(e.latlng);
    else {
      predictionMarker=L.marker(e.latlng,{draggable:true}).addTo(predictionMap).bindPopup("Your predicted location").openPopup();
      predictionMarker.on("dragend",()=>{predictionLatLng=predictionMarker.getLatLng();updatePredictionStatus();});
    }
    updatePredictionStatus();
  });
}
function updatePredictionStatus(){
  const distance=predictionMap.distance(lkp,predictionLatLng)/1000;
  document.getElementById("prediction-status").textContent=`Prediction placed · ${distance.toFixed(2)} km from the LKP`;
  document.getElementById("submit-search").disabled=false;
}
function distanceKm(a,b){
  const R=6371,rad=x=>x*Math.PI/180;
  const dLat=rad(b.lat-a[0]),dLon=rad(b.lng-a[1]);
  const lat1=rad(a[0]),lat2=rad(b.lat);
  const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
function initResultMap(){
  if(resultMap)return;
  resultMap=baseMap("result-map");
  addLKP(resultMap);
  L.circle(lkp,{radius:exampleRadiusMetres,color:"#d69a55",weight:2,fillColor:"#d69a55",fillOpacity:.13,dashArray:"7 7"}).addTo(resultMap)
    .bindPopup("Illustrative 2 km radius — not a validated search boundary or book-derived statistic");
  L.marker(submittedLatLng).addTo(resultMap).bindPopup("Your submitted prediction").openPopup();
  resultMap.fitBounds(L.circle(lkp,{radius:exampleRadiusMetres}).getBounds(),{padding:[30,30]});
  const d=distanceKm(lkp,submittedLatLng);
  document.getElementById("distance-number").textContent=`${d.toFixed(2)} km`;
}
// If the local MP4 has not been added yet, hide the failed video element so the
// matching still-image background remains visible instead of a black video frame.
const heroVideo=document.querySelector(".hero-video");
if(heroVideo){
  heroVideo.addEventListener("error",()=>{heroVideo.style.display="none";});
  heroVideo.play().catch(()=>{});
}

document.getElementById("begin-button").addEventListener(document.getElementById("back-welcome").addEventListener("click",()=>{
  showScreen("welcome");
});

document.getElementById("back-briefing").addEventListener("click",()=>{
  showScreen("briefing");
});

document.getElementById("back-prediction").addEventListener("click",()=>{
  showScreen("prediction");
});"click",()=>{showScreen("briefing");initBriefingMap();});
document.getElementById("home-link").addEventListener("click",e=>{e.preventDefault();showScreen("welcome");});
document.querySelectorAll(".home-return").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();showScreen("welcome");}));
document.getElementById("go-predict").addEventListener("click",()=>{showScreen("prediction");initPredictionMap();});
document.getElementById("submit-search").addEventListener("click",()=>{
  if(!predictionLatLng)return;
  submittedLatLng={lat:predictionLatLng.lat,lng:predictionLatLng.lng};
  showScreen("reveal");
  initResultMap();
});
document.getElementById("restart").addEventListener("click",()=>{
  predictionLatLng=null;submittedLatLng=null;
  if(predictionMarker){predictionMap.removeLayer(predictionMarker);predictionMarker=null;}
  document.getElementById("prediction-status").textContent="No prediction placed yet.";
  document.getElementById("submit-search").disabled=true;
  if(resultMap){resultMap.remove();resultMap=null;}
  showScreen("briefing");
  setTimeout(()=>briefingMap.invalidateSize(),100);
});

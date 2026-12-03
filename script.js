const screens = ["welcome", "briefing", "prediction", "reveal"];
let briefingMap, predictionMap, resultMap;
let predictionMarker = null;
let predictionLatLng = null;
let submittedLatLng = null;
const lkp = [56.6675, -5.0452];
const trailheads = [
  {name:"Example trailhead – valley access", coords:[56.6658,-5.0570]},
  {name:"Example trailhead – eastern approach", coords:[56.6745,-5.0285]},
  {name:"Example trailhead – southern approach", coords:[56.6545,-5.0390]}
];
const exampleRadiusMetres = 2000;

function showScreen(id){
  screens.forEach(screen => document.getElementById(screen).classList.toggle("hidden", screen !== id));
  window.scrollTo({top:0,behavior:"smooth"});
  if(id==="briefing" && briefingMap) setTimeout(()=>briefingMap.invalidateSize(),100);
  if(id==="prediction" && predictionMap) setTimeout(()=>predictionMap.invalidateSize(),100);
  if(id==="reveal" && resultMap) setTimeout(()=>resultMap.invalidateSize(),100);
}
function icon(className){return L.divIcon({className:"",html:`<div class="${className}"></div>`,iconSize:[18,18],iconAnchor:[9,9]});}
function baseMap(elementId){
  const map=L.map(elementId,{scrollWheelZoom:true}).setView(lkp,13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  return map;
}
function addKnownPoints(map){
  L.marker(lkp,{icon:icon("custom-pin")}).addTo(map).bindPopup("<strong>Last Known Point (LKP)</strong><br>Illustrative location");
  trailheads.forEach(t=>L.marker(t.coords,{icon:icon("custom-trail")}).addTo(map).bindPopup(`<strong>${t.name}</strong><br>Illustrative location`));
}
function initBriefingMap(){
  if(briefingMap)return;
  briefingMap=baseMap("map");
  addKnownPoints(briefingMap);
  briefingMap.fitBounds([lkp,...trailheads.map(t=>t.coords)],{padding:[35,35]});
}
function initPredictionMap(){
  if(predictionMap)return;
  predictionMap=baseMap("prediction-map");
  addKnownPoints(predictionMap);
  predictionMap.fitBounds([lkp,...trailheads.map(t=>t.coords)],{padding:[35,35]});
  predictionMap.on("click",e=>{
    predictionLatLng=e.latlng;
    if(predictionMarker) predictionMarker.setLatLng(e.latlng);
    else predictionMarker=L.marker(e.latlng,{draggable:true}).addTo(predictionMap).bindPopup("Your predicted location").openPopup();
    predictionMarker.on("dragend",()=>{predictionLatLng=predictionMarker.getLatLng();updatePredictionStatus();});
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
  addKnownPoints(resultMap);
  L.circle(lkp,{radius:exampleRadiusMetres,color:"#d69a55",weight:2,fillColor:"#d69a55",fillOpacity:.13,dashArray:"7 7"}).addTo(resultMap).bindPopup("Illustrative 2 km radius — not a validated search boundary");
  L.marker(submittedLatLng).addTo(resultMap).bindPopup("Your submitted prediction").openPopup();
  resultMap.fitBounds(L.circle(lkp,{radius:exampleRadiusMetres}).getBounds(),{padding:[30,30]});
  const d=distanceKm(lkp,submittedLatLng);
  document.getElementById("distance-number").textContent=`${d.toFixed(2)} km`;
}
document.getElementById("begin-button").addEventListener("click",()=>{showScreen("briefing");initBriefingMap();});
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
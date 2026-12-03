let map, mapCreated = false, predictionMarker = null, predictionPoint = null, searchCircle = null;
const LKP = [56.682, -5.102];
const TRAILHEADS = [
  {point:[56.6905,-5.119],name:'Example trailhead · North approach'},
  {point:[56.6745,-5.086],name:'Example trailhead · East approach'},
  {point:[56.6655,-5.112],name:'Example trailhead · South approach'}
];

document.getElementById('start-button').addEventListener('click', () => {
  document.getElementById('welcome').classList.add('hidden');
  document.getElementById('simulation').classList.remove('hidden');
  window.scrollTo({top:0,behavior:'smooth'});
  createMap();
});

document.getElementById('submit-button').addEventListener('click', () => {
  if (!predictionPoint) return;
  const distance = map.distance(LKP, predictionPoint);
  document.getElementById('chosen-title').textContent = 'Your selected location';
  document.getElementById('chosen-feedback').textContent = 'Your prediction has been recorded. The marker remains on the map so you can compare your decision with the research reveal.';
  document.getElementById('distance-value').textContent = distance >= 1000 ? (distance/1000).toFixed(2)+' km' : Math.round(distance)+' m';
  document.getElementById('distance-text').textContent = 'Straight-line distance between your predicted point and the Last Known Point. This is a simple map measurement, not a travel distance.';
  if (searchCircle) map.removeLayer(searchCircle);
  searchCircle = L.circle(LKP,{radius:2000,color:'#b27b3e',weight:2,dashArray:'7 7',fillColor:'#d9b77f',fillOpacity:.16}).addTo(map).bindPopup('Illustrative 2 km teaching radius — not an operational search boundary.');
  document.getElementById('reveal').classList.remove('hidden');
  document.getElementById('reveal').scrollIntoView({behavior:'smooth',block:'start'});
  setTimeout(()=>map.invalidateSize(),250);
});

document.getElementById('restart-button').addEventListener('click',()=>{
  document.getElementById('reveal').classList.add('hidden');
  predictionPoint=null;
  if(predictionMarker){map.removeLayer(predictionMarker);predictionMarker=null;}
  if(searchCircle){map.removeLayer(searchCircle);searchCircle=null;}
  document.getElementById('submit-button').disabled=true;
  document.getElementById('selection-status').textContent='No prediction placed yet';
  document.getElementById('distance-value').textContent='—';
  document.getElementById('simulation').scrollIntoView({behavior:'smooth'});
  setTimeout(()=>map.invalidateSize(),250);
});

function createMap(){
  if(mapCreated || typeof L==='undefined')return;
  mapCreated=true;
  map=L.map('map',{scrollWheelZoom:false}).setView([56.681,-5.102],13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19
  }).addTo(map);
  L.circleMarker(LKP,{radius:9,color:'#8f4d31',weight:3,fillColor:'#d47d4d',fillOpacity:1}).addTo(map)
    .bindPopup('<strong>Last Known Point (LKP)</strong><br>Fictional trailhead location.');
  TRAILHEADS.forEach((item,index)=>{
    L.circleMarker(item.point,{radius:7,color:'#355d43',weight:2,fillColor:'#91aa86',fillOpacity:1}).addTo(map)
      .bindPopup('<strong>'+item.name+'</strong><br>Illustrative location only.');
  });
  map.on('click',event=>{
    predictionPoint=[event.latlng.lat,event.latlng.lng];
    if(predictionMarker)map.removeLayer(predictionMarker);
    predictionMarker=L.marker(predictionPoint,{draggable:true}).addTo(map).bindPopup('<strong>Your predicted location</strong><br>Drag this marker to adjust your prediction.').openPopup();
    predictionMarker.on('dragend',()=>{const p=predictionMarker.getLatLng();predictionPoint=[p.lat,p.lng];updatePredictionStatus();});
    updatePredictionStatus();
  });
  setTimeout(()=>map.invalidateSize(),300);
}
function updatePredictionStatus(){
  const d=map.distance(LKP,predictionPoint);
  document.getElementById('selection-status').textContent='Prediction placed · '+(d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m')+' from the LKP';
  document.getElementById('submit-button').disabled=false;
}

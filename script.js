// The selected answer is stored here. "trails" is the starting selection.
let selectedChoice = "trails";

const choiceNames = {
  trails: "Established trails",
  high: "High ground",
  water: "Water and drainages",
  shelter: "Sheltered terrain"
};

const feedback = {
  trails: "Your choice is consistent with an important theme in the hiker profile: hikers are described as oriented to trails, and decision points are a common source of navigation errors. That makes trail junctions and route corridors a reasonable topic to investigate in this fictional scenario.",
  high: "The book reports that 32–48% of hikers were found uphill in relation to the IPP. High ground may therefore be relevant to consider, but the statistic does not mean a particular hiker must have travelled uphill.",
  water: "The book's hiker discussion highlights trails, decision points, terrain and routes of least resistance. Water and drainage features can be part of terrain interpretation, but this profile alone does not establish them as the most likely first choice.",
  shelter: "Sheltered terrain may be worth considering in a real terrain assessment, but the hiker-profile extract used in this first scenario does not establish it as the most likely find location."
};

document.getElementById("start-button").addEventListener("click", () => {
  document.getElementById("welcome").classList.add("hidden");
  document.getElementById("simulation").classList.remove("hidden");
  window.scrollTo({top: 0, behavior: "smooth"});
  createMap();
});

document.querySelectorAll(".choice").forEach(button => {
  button.addEventListener("click", () => {
    selectedChoice = button.dataset.choice;
    document.querySelectorAll(".choice").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
    document.getElementById("selection-status").textContent = "Selected: " + choiceNames[selectedChoice];
  });
});

document.getElementById("submit-button").addEventListener("click", () => {
  document.getElementById("chosen-title").textContent = choiceNames[selectedChoice];
  document.getElementById("chosen-feedback").textContent = feedback[selectedChoice];
  document.getElementById("reveal").classList.remove("hidden");
  document.getElementById("reveal").scrollIntoView({behavior: "smooth", block: "start"});
});

document.getElementById("restart-button").addEventListener("click", () => {
  document.getElementById("reveal").classList.add("hidden");
  document.getElementById("simulation").classList.add("hidden");
  document.getElementById("welcome").classList.remove("hidden");
  selectedChoice = "trails";
  document.querySelectorAll(".choice").forEach(item => item.classList.toggle("selected", item.dataset.choice === "trails"));
  document.getElementById("selection-status").textContent = "Selected: Established trails";
  window.scrollTo({top: 0, behavior: "smooth"});
});

let mapCreated = false;
function createMap() {
  if (mapCreated || typeof L === "undefined") return;
  mapCreated = true;

  // Illustrative coordinates in the Glencoe area. These are not real incident data.
  const map = L.map("map").setView([56.682, -5.102], 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  L.circleMarker([56.682, -5.102], {
    radius: 9, color: "#8e4528", weight: 2, fillColor: "#d8874e", fillOpacity: 1
  }).addTo(map).bindPopup("<strong>Initial Planning Point (IPP)</strong><br>Illustrative trailhead / last known point.");

  const features = [
    {coords:[56.691,-5.116], name:"Example trail junction", desc:"A hypothetical decision point for map exploration."},
    {coords:[56.674,-5.084], name:"Example high ground", desc:"An illustrative higher-elevation area."},
    {coords:[56.666,-5.112], name:"Example drainage", desc:"An illustrative drainage feature."}
  ];
  features.forEach(feature => {
    L.circleMarker(feature.coords, {
      radius: 6, color: "#345b3d", weight: 2, fillColor: "#6f936d", fillOpacity: .9
    }).addTo(map).bindPopup("<strong>" + feature.name + "</strong><br>" + feature.desc);
  });
  setTimeout(() => map.invalidateSize(), 200);
}

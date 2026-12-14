# The Missing Person Simulator

A small educational website introducing lost-person behaviour and search-and-rescue thinking. It is a learning demonstration, not an operational search-planning tool.

## Add the selected opening video (required for moving footage)

The selected clip is **“Drone View of Solitary Hiker on Foggy Mountain” by Florian Delée**, hosted on Pexels:

https://www.pexels.com/video/drone-view-of-solitary-hiker-on-foggy-mountain-35674146/

The clip is listed as free, 4K, 16:9 footage. The ZIP includes the correct video location and a matching still-image fallback, but **does not include the MP4 itself**. Pexels requires the video to be downloaded from its page before it can be hosted in this GitHub project.

To install it:

1. Open the Pexels link above and click **Free download**. Choose an MP4 download (1080p is recommended; 4K is not necessary for this background).
2. In the extracted website folder, open `assets`.
3. Put the downloaded MP4 in that folder and rename it exactly `hero-video.mp4`.
4. Confirm the final path is `assets/hero-video.mp4` beside `index.html`, `style.css`, and `script.js`.
5. Upload the `assets` folder itself, including `hero-video.mp4`, to the root of the GitHub repository. Do not upload only the contents of the folder.

The page is configured to play `assets/hero-video.mp4` automatically, muted and on a loop. If the MP4 is missing or cannot load, the matching Pexels still image appears behind the dark overlay instead. The opening **Begin the search** button has also been made brighter, larger and more prominent.

## Run locally

Open `index.html` in a browser. An internet connection is needed for the Leaflet map, OpenStreetMap tiles, and trailhead lookup.

## Publish with GitHub Pages

Upload `index.html`, `style.css`, `script.js`, `README.md`, and the `assets` folder (including `hero-video.mp4`) to the root of the repository's `main` branch. Keep the file names and folder structure unchanged.

## How the map works

- The fictional incident is set near Glencoe.
- The map always shows the fictional Last Known Point (LKP).
- The site queries OpenStreetMap's Overpass API for features tagged `highway=trailhead` or `information=trailhead` within 5 km of the LKP.
- OpenStreetMap is community-mapped and may be incomplete. The returned markers are mapped trailheads, not a guaranteed exhaustive list of every possible access point. If the query fails, the map leaves the LKP visible and reports that trailhead data could not be loaded.
- Base-map labels and paths are part of the background map; no additional custom points of interest are added.

## Behaviour statistics

The hiker statistics shown in the results section are taken from *Lost Person Behavior*, Hiker category, p. 183:

- 68%: the lost scenario accounts for 68% of missing hikers in the book's dataset.
- 56%: errors at decision points account for 56% of lost cases.
- 32–48%: hikers found uphill in relation to the Initial Planning Point (IPP).

The IPP is not necessarily the same as the Last Known Point (LKP). These are patterns from the book's dataset, not universal probabilities or predictions for an individual incident.

The 2 km circle shown after submission is an illustrative teaching graphic only. It is not a radius derived from the book, a validated probability boundary, or operational search guidance.

## Limitations and safety

This is a fictional, educational scenario. Do not use the displayed points, radius, statistics, or map to plan a real search. Real search-and-rescue decisions must be made by trained professionals using verified incident information, current mapping, appropriate models, and local knowledge.

## Credits

- Opening video: Florian Delée, Pexels. See the video page above for the current licence information.
- Map tiles and mapped features: © OpenStreetMap contributors.
- Interactive maps: Leaflet.

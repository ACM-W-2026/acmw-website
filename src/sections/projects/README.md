# Project laboratory

The `/projects` route renders an original Three.js room. No Sketchfab models or textures are included.

`ProjectsLab.tsx` owns semantic HTML, reading view and the index. `createLab.ts` owns the room and a scroll-driven camera. `labData.ts` extends the existing chapter project records with source links and features.

The blackboard and each monitor are CSS3D objects with depth-tested transparent WebGL apertures. Actual descriptions and links remain HTML. The camera holds at each station, pulls into the aisle between stops and finishes at TCP Sniffer. Index travel writes the same document scroll position and cancels on wheel, touch or scroll-navigation keys.

Project hashes (`#orderbook`, `#iisy`, `#tcp-sniffer`) open the associated station. Existing `#proj-PROJ-01` style links are accepted on entry. Reduced motion or a WebGL initialization failure uses a static reading view. Screens up to 700px wide default to reading view before importing the 3D scene. Visitors can explicitly opt into 3D. A reading-view button remains available inside the lab.

To add content, update the chapter's `PROJECTS` records and the matching supplementary record in `labData.ts`, then review the physical placement and camera route. Room dimensions and furniture composition currently target the three confirmed projects; expanding the collection requires extending the room.

Sources: https://www.acmw-ssn.tech/projects and the three repository links stored in `labData.ts`. Performance claims are not independently benchmarked. Diagrams are explanatory illustrations, not live project output.

Reading view uses a separate vertical editorial dossier (`ProjectDossier.tsx`) with readable HTML descriptions, project-specific SVG illustrations and source links. It uses the site typography and a restrained drafting-grid background, without paper styling or gesture-driven motion. Reading-view navigation follows the visible section; fallback and mobile hashes scroll to the selected project.

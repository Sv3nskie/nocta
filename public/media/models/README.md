# 3D models

Drop a multi-part watch as `watch.glb` here and the exploded view (`Exploded.astro`) uses it automatically
(parts are detected from the node tree, named from node names, oriented from the dial disc, exploded along the axis).
Without it the section falls back to a procedural watch.

Recommended free model (CC-BY, all parts separated, 204k faces):
Sketchfab — "Classic mechanical watch" by tekuto1s
https://sketchfab.com/3d-models/classic-mechanical-watch-c67e24b88ea0416f8c9f9451b8f80e98
Download → glTF/GLB → save as `watch.glb` → add the credit line to `public/media/stock/CREDITS.md`.
Tuning props: `<Exploded up="z" flip spread={3.4} />` if the auto orientation is wrong.

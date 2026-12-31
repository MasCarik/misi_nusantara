# Hero map

`indonesia-natural-earth.svg` uses Natural Earth 1:50m Admin 0 country geometry
for Indonesia. The project adds the Sabang-to-Merauke route, endpoint labels,
and presentation styling.

`indonesia-topography.webp` is a crop of Natural Earth 1:50m cross-blended
hypsometric tints with shaded relief for the map extent 93.3°E–143.8°E and
7.3°N–12.4°S. Elevation colors distinguish lowlands from highlands while the
shaded relief preserves local terrain texture. The crop keeps the live
expedition route aligned with the island geography.

`indonesia-topography-islands.webp` uses the same terrain crop with an alpha
mask from `indonesia-coastlines.svg`. The sea is transparent, allowing the
expedition card background to show through. Rebuild it with
`node scripts/mask-indonesia-topography.mjs` after changing the source crop or
coastline geometry.

`indonesia-coastlines.svg` reuses the Natural Earth coastline geometry as a
transparent outline layer above the relief image.

Source: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
Relief source: https://www.naturalearthdata.com/downloads/50m-raster-data/50m-cross-blend-hypso/

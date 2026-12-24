# Rear derailleur explorer

[![Rear derailleur explorer](preview.jpg)](https://bkitay.github.io/rear-derailleur-explorer/)

**[Open the live page](https://bkitay.github.io/rear-derailleur-explorer/)**

An interactive 3D look at six road bike rear derailleurs, from Sora to Dura-Ace Di2, built with three.js.

- Shift through the cassette and watch the linkage, cage and chain move together
- Pull the parts apart layer by layer: cable and spring on the mechanical tiers, motor and gears on the electronic ones
- See the drivetrain on a complete race bike
- Hear real recordings of a running chain and of gear changes (sound starts after your first tap or key press)

## Controls

| Action | Mouse and keyboard | Touch |
| --- | --- | --- |
| Turn | Drag | Drag |
| Zoom | Scroll | Pinch |
| Shift | Arrow keys | − and + |
| Pick a tier | 1 to 6 | Tap a tier |
| Show the bike | B | On the bike |

## Run it locally

There is no build step. Serve the folder with any static server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html`: page and styles
- `app.js`: scene, linkage and chain motion, materials, sound, controls
- `core.json`, `rest.json`, `t-*.json`, `bike.json`: part geometry, loaded in that order
- `chain.mp3`, `shift-*.wav`: sound
- `logo-*.png`: tier logos

## Sound credits

All recordings are CC0, from [Freesound](https://freesound.org) by way of the FSD50K dataset, and were edited for this page:

- Running chain: `bike-wheel-torque-looped.flac` by yurkobb (274480)
- Gear changes: `bike_click2.wav` by ChemiCatz (267908) and `Changing gears on bicycle` by 13GPanska_Lakota_Jan (378367)
- Electronic shift motor: `DSLRAutofocusShutter.wav` by MarzipanKittens (215156). This is a camera lens motor, not a Di2 unit.

## License and trademarks

The code and part geometry are under the [MIT License](LICENSE). The logo files (`logo-*.png`) and the product names and logos shown in `preview.jpg` are not covered by it.

SHIMANO, SORA, TIAGRA, 105, ULTEGRA, DURA-ACE and Di2 are trademarks of Shimano Inc. This is an independent, simplified model: shapes and Di2 internals are illustrative, and it is not made or endorsed by Shimano.

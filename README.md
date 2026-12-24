# Rear derailleur explorer

[![Rear derailleur explorer](preview.jpg)](https://bkitay.github.io/rear-derailleur-explorer/)

**[Open the live page](https://bkitay.github.io/rear-derailleur-explorer/)**

An interactive 3D look at six road bike groupsets, from Sora to Dura-Ace Di2, built with three.js.

- Shift through the cassette and watch the linkage, cage and chain move together
- Move the chain between the 34 and 50 tooth rings with a working front derailleur
- Press the levers on the handlebar to shift, as you would on the road
- Pull the parts apart layer by layer: cable and spring on the mechanical tiers, motor and gears on the electronic ones
- Take the six-step tour of how it all works
- Choose one of five bikes (Aero, Climber, Endurance, Gravel, Classic steel) in three finishes each; the brakes and levers change with the bike and the tier
- Put a rider on the bike, a woman or a man, whose legs follow the cranks and whose fingers press the levers when you shift
- Ride it: set the hill and the effort, and see speed, cadence and gear ratio answer to every shift
- Sprint for about ten seconds. The rider goes to the drops when it gets fast, and out of the saddle to sprint or when a climb gets heavy
- Hear real recordings of a running chain and of gear changes (sound starts after your first tap or key press)

## Controls

| Action | Mouse and keyboard | Touch |
| --- | --- | --- |
| Turn | Drag | Drag |
| Zoom | Scroll | Pinch |
| Shift at the back | Arrow keys | − and + |
| Shift at the front | F | 34 and 50 |
| Shift with the levers | Click a lever | Tap a lever |
| Pick a tier | 1 to 6 | Tap a tier |
| Levers, bike, rider | L, B, R | Tap the view |
| Sprint (rider view) | S | Sprint |
| Hill and effort (rider view) | Sliders | Sliders; on a small window, switch on Speed and hills first |
| Next bike | N | Arrows beside the bike's name |
| Tour | How it works, then arrow keys, Esc to close | How it works |

## The ride model

Speed comes from a simple force balance: rider power against air drag, rolling resistance and gravity, for 78 kg of rider and bike. Time runs about 2.4 times faster than life so that changes are quick to see. It is meant to show how gears feel, not to predict your own speed.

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
- `b-*.json`: the five bikes, loaded when you first look at one
- `rider-w.json`, `rider-m.json`: the riders, loaded when you first pick one
- `pose-w.json`, `pose-m.json`: the other riding postures (drops, sprint, standing climb), loaded with the ride panel
- `chain.mp3`, `shift-*.wav`: sound
- `logo-*.png`: tier logos

## Credits

The riders are built from the [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh and body targets (CC0), posed and dressed for this page.

All recordings are CC0, from [Freesound](https://freesound.org) by way of the FSD50K dataset, and were edited for this page:

- Running chain: `bike-wheel-torque-looped.flac` by yurkobb (274480)
- Gear changes: `bike_click2.wav` by ChemiCatz (267908) and `Changing gears on bicycle` by 13GPanska_Lakota_Jan (378367)
- Electronic shift motor: `DSLRAutofocusShutter.wav` by MarzipanKittens (215156). This is a camera lens motor, not a Di2 unit.

## License and trademarks

The code and part geometry are under the [MIT License](LICENSE). The logo files (`logo-*.png`) and the product names and logos shown on the models and in `preview.jpg` are not covered by it.

SHIMANO, SORA, TIAGRA, 105, ULTEGRA, DURA-ACE and Di2 are trademarks of Shimano Inc. This is an independent, simplified model: shapes and Di2 internals are illustrative, and it is not made or endorsed by Shimano.

# Sunday at Home

A small 3D dress-up game for phones and desktop browsers. Change outfits, decorate the room, and collect five stars to start another day.

## Run locally

From the repository folder, start a static server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the game](http://127.0.0.1:8000/) in a browser. The runtime dependencies are bundled, so no build or package installation is required.

## Controls

- Tap the floor, drag the joystick, or use WASD or the arrow keys to walk.
- Tap an activity icon or press E nearby.
- Tap the character or press Q to change outfits. Drag to rotate.
- Use Photo to take a picture. Escape closes menus.

The browser stores outfits, room colors, and daily progress locally. The game uses Three.js with a software rendering fallback.

## Assets

This project contains personal likeness textures. Keep them private unless you have permission to share them. Third-party notices for Three.js, Lucide, and Nunito are included.

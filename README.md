# The Midnight Express
Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
GitHub Pages: upload the files to a repository root, then Settings > Pages > Deploy from a branch > main.
Vercel: import the repository, framework "Other", no build command.
Libraries: none. Fonts: Google Fonts (Cormorant Garamond, Jost, Special Elite), with system fallbacks.
Assets: all visuals are CSS/SVG/canvas and all sound is synthesised with Web Audio, so there are no image or audio files.
The announcement voice depends on the phone's speech engine; the text is always shown.

## Memory videos
Paste one video into each folder, named exactly `video.mp4`:
- `assets/recap/Feb 2/video.mp4`
- `assets/recap/Feb 15/video.mp4`
- `assets/recap/Feb 27/video.mp4`
- `assets/recap/April 9/video.mp4`
- `assets/recap/April 24/video.mp4`
- `assets/recap/May 6/video.mp4`
- `assets/recap/June 7/video.mp4`
- `assets/recap/June 13/video.mp4`
- `assets/recap/September 4/video.mp4`
- `assets/recap/September 10/video.mp4`
- `assets/recap/Dec 15/video.mp4`

To replace one, overwrite that file. Use MP4 with H.264 video and AAC audio; some phone HEVC videos will not play.
Test: run the local server, reach the window seat, open the archive and step through all 11 stops.
Keep folder names and capitals exactly. GitHub web upload limits each file to 25 MB (use git or compress larger ones).
Privacy: once deployed, anyone with the link can watch these videos.

## Optional song
Put your own copy of the song at `assets/audio/mr-snow.mp3`. The top-left button starts and stops it; it goes quiet while a memory video plays. Use only a track you are allowed to publish.

## Burj Khalifa picture
Save your picture as `assets/burj/picture.jpg` (a tall portrait works best; the tower shape trims it). Without it, the tower shows the name in lights.
The rose’s lines are in the `SAYINGS` list in `script.js`.

## Season videos (optional)
The seasons behind the solar system are animated already. To use real footage, add `winter.mp4`, `spring.mp4`, `summer.mp4` and `autumn.mp4` (short, muted, portrait) to `assets/seasons/`.
The Burj Khalifa picture now appears on the final countdown page.

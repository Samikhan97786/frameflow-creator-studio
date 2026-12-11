# Frameflow — free local creator studio

Make simple caption-led social videos and audio exports in your browser. The studio needs no subscription, AI API key, account, or cloud upload. Scripts, mic recordings, and chosen audio remain on your device.

## Run on Windows

1. Install Python 3 if it is not already installed.
2. Open Command Prompt in this folder.
3. Run `python -m http.server 8000`.
4. Open `http://localhost:8000` in Chrome or Edge and allow microphone access when asked.
5. Add captions, optionally record a voiceover or choose an audio file, select a visual style and aspect ratio, then export.

The microphone requires `localhost` or an HTTPS site. Use the **Audio export** tab to export a recording or chosen audio file without a video. Exports are WebM files; availability of audio capture and WebM export depends on browser support.

## Limits

This is a local video maker, not a text-to-video AI. It creates animated gradient backgrounds with timed captions, records a voiceover from your microphone, and can package a local audio file into an export. It does not provide AI voice generation or Kling, Seedance, or Google Flow. Those services do not offer guaranteed free unlimited generation. For MP4 output, convert the exported WebM with a free tool such as HandBrake or FFmpeg.

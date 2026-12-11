# Frameflow Studio

A free, browser-based creator studio for making simple caption-led social videos and audio exports. No subscription, account, cloud upload, or AI provider is required.

## Create a video

1. Write your script. Use a new line for each caption.
2. Choose a social format, background style, and length. Optionally add an image from your device.
3. Optionally record a voiceover or select a local audio file.
4. Preview and export your video as WebM.

The **Audio export** tab exports a recording or selected audio file as WebM audio. Exports are downloaded directly to your device. Microphone recording needs a secure browser context (`localhost` or HTTPS) and permission to use the microphone. Chrome and Edge have the best support for local WebM export.

## Run locally

On Windows, open Command Prompt in this folder and run `python -m http.server 8000`. Open `http://localhost:8000` in Chrome or Edge.

## What this studio does not do

It does not generate AI video or AI voice and does not connect to Kling, Seedance, or Google Flow. Its video backgrounds use your selected local image or locally animated gradients. Provider services do not offer guaranteed free unlimited generation. WebM can be converted to MP4 with free software such as HandBrake or FFmpeg.

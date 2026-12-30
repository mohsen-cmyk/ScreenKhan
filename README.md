# Screen Khan 2.5 · اسکرین خوان

[Download the Windows app, source archive or Chrome extension](https://github.com/mohsen-cmyk/ScreenKhan/releases/tag/v2.5.0) · [macOS preview](https://github.com/mohsen-cmyk/ScreenKhan-macOS/releases/tag/v2.5.0-preview)

## Windows
Extract the entire Windows ZIP, then launch ScreenKhan.exe on Windows 11 x64. This unsigned build includes its runtime. Press Ctrl + Print Screen for region capture or Shift + Print Screen for recording. Close other applications using the same shortcuts first. The Windows edition is a modified GPLv3 build based on ShareX. Source, licensing and instructions are supplied with the release. External services may need separate provider credentials. No automatic application updates.

### Licences and source
Screen Khan for Windows is licensed under [GPL v3](LICENSE.txt). It is based on [ShareX 22.5.0](https://github.com/ShareX/ShareX/tree/v22.5.0). The matching source is ScreenKhan-Source-2.5.zip on the [same release page](https://github.com/mohsen-cmyk/ScreenKhan/releases/tag/v2.5.0).

The ZIP also contains an unmodified ffmpeg.exe, FFmpeg n9.0.2-982-g836df4e858, under GPL v3: [FFmpeg source](https://github.com/FFmpeg/FFmpeg/tree/836df4e85894b757debe268f84ffc08c57623a73) · [build scripts and library sources](https://github.com/BtbN/FFmpeg-Builds/tree/d05871a37b5fc80e00714c708edec35c7b9ebfb0). Other components are listed in [NOTICE.txt](NOTICE.txt) and in the Licenses folder of the ZIP.

## Chrome extension
Download the Chrome ZIP, extract it, open chrome://extensions, turn on Developer mode and use Load unpacked to select the extracted directory containing manifest.json. This is a manual developer installation, not a Web Store install. Click the toolbar icon or press Alt + Shift + K. Screenshots capture the visible part of a tab. Crop or draw, then save as PNG. For video, choose a tab, window or display and save as WebM. Shared audio depends on the source. Microphone is optional. Save before closing the studio.

[Chrome extension privacy](PRIVACY.md)

## macOS
The macOS preview for macOS 13+ is a separate menu bar utility. It supports screenshots, local text recognition and MOV recording. It is not notarized and Gatekeeper may prevent launch. The Chrome and macOS editions do not include all Windows tools.

## Recording
Use Shift + Print Screen, select the area, and confirm your recording options. Press the shortcut again to finish. System sound and microphone are separate controls. The native recorder uses the Windows media platform. Select FFmpeg in task settings if your hardware encoder is unavailable.

## Scrolling capture
Open Capture → Scrolling capture. Choose the scrollable window and start capture with the page positioned at the top. Check the stitched preview before saving.

## Image effects
Open Tools → Image effects and select an image. Add effects in order, preview the result and save a copy. Use a preset to repeat the same steps on other captures.

## Custom uploaders
Open Custom uploader settings to configure your own endpoint. Test with a non-sensitive sample and check the destination before enabling an automatic upload task. Provider credentials are not included. Some OAuth integrations require a separately registered client and local callback setup and have not been verified.

## Background removal
Open Tools → Background remover and select a local image. Check the transparent preview and export to PNG to retain transparency. Model availability depends on the local installation.

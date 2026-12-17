# iPod Video PWA

## Publish
1. On github.com, create a new public repository.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Upload all files to the `main` branch (**Add file → Upload files**). Keep the folder `.github/workflows/deploy.yml`; if your computer hides it, use **Add file → Create new file**, type that path, and paste the contents.
4. Wait for the **Actions** tab to show a green check. Your URL appears in Settings → Pages.

## Install
- **iPhone:** Safari → Share → Add to Home Screen
- **Android:** Chrome → menu → Install app
- **Desktop:** Chrome/Edge → install icon in the address bar

## Good to know
- Videos stay on your device and must be added again after reopening.
- iPhone controls volume with its side buttons only.
- MP4 with H.264/AAC plays most reliably.
- After editing files, change `ipod-v1` in `sw.js` so installed apps update.
- For APK/EXE builds, try PWABuilder with your live URL.

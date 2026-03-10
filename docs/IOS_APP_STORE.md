# iPhone App Store Path

## What is already prepared

- Capacitor is configured in [capacitor.config.json](/Users/davidwegener/Desktop/neue-apps/Bienen/capacitor.config.json)
- the web app can be synced into a native shell with `npm run cap:sync`
- an in-app account deletion flow exists in the Community area
- camera and microphone permissions are already declared in `ios/App/App/Info.plist`

## Generate the iOS project

1. Install dependencies: `npm install`
2. Build and sync native assets: `npm run cap:sync`
3. Create the iOS project once: `npm run ios:add`
4. Open Xcode: `npm run ios:open`

## Xcode tasks before App Store submission

- change the bundle identifier from `com.apiaryos.mobile` to your own unique ID
- set your Apple Developer Team in Signing & Capabilities
- add real app icons, including the 1024x1024 App Store icon
- set the app version and build number
- add launch screen and any native permission strings you actually use
- archive the build and distribute it first via TestFlight

## Product tasks still required

- decide whether recorded audio and captured photos should also be uploaded and persisted server-side
- add a production privacy policy URL
- complete App Privacy answers in App Store Connect
- add support URL and review notes
- create polished iPhone screenshots from the final native build

## Notes

The current deletion flow removes the signed-in account and cascades owned hives as well. Review this carefully before production rollout if shared hive transfer should exist.

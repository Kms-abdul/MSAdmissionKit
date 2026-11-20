Project Overview
The MSAdmissionKit is a digital portal for the MS Education Academy Admission Kit 2026. It serves as a comprehensive guide for prospective students and parents, covering everything from academic excellence to campus infrastructure.

How to Run Locally
To get the project running on your local machine for development, follow these steps:

Prerequisites
Node.js (Ensure you have the latest stable version installed)

Setup Instructions
Install dependencies:
Run the following command in your terminal to install the necessary packages:
npm install

Run the app:
Start the development server with:
npm run dev

Admission Kit Contents
The application features a 41-page digital kit, including:

Administrative Forms: Enquiry forms and office checklists.

Educational Philosophy: Mission, Vision, and the "5D Thinking Model."

Academic Highlights: Faculty profiles, IIT/NEET results, and the "MYJO" smart curriculum.

Student Life: Sports (Karate, Boxing, Judo), Science Olympiads, and Creative Arts.

Logistics: Fee structures and campus safety protocols.

Tip: You can navigate through the kit using the Vercel deployment to preview how the Markdown and assets render in the live environment.

---

## Android app (APK), offline use & automatic updates

### How it works
- **Offline:** the APK contains the complete kit (all pages, fee structure, fonts, styles), so it works with no internet from the first launch. The website on Vercel also caches itself for offline use.
- **Automatic updates:** every Vercel deploy publishes `/version.json` and `/update/bundle-<id>.zip`. When the app is online it checks `https://msadmissionkit.vercel.app/version.json`, downloads the new build in the background, and shows **"A new version is ready - Update"**. If the user ignores it, the update is applied the next time the app starts. **You only rebuild the APK if you change native things (app name, icon, plugins).**
- **Sharing:** the green **Share** button opens the phone's share sheet (WhatsApp, Outlook, Gmail...) with the page image + a link. The **...** button has direct WhatsApp / Outlook / email / copy-link options and "Share app link".

### Updating content
1. Edit the code / images, then `git push`. Vercel deploys, and installed apps update themselves.

### Building the APK (Windows, needs Android Studio installed)
```
npm install
npm run apk
```
Output: `public/download/MSAdmissionKit.apk`. Commit and push it so people can download it from
`https://msadmissionkit.vercel.app/download/MSAdmissionKit.apk` (send this link on WhatsApp/Outlook, or send the APK file directly on WhatsApp).
For a new APK version, increase `versionCode` in `android/app/build.gradle`.

### Signing key - IMPORTANT
The first `npm run apk` created `android/keystore/release.jks` and `android/keystore.properties` (not committed to git).
**Back up both files somewhere safe.** Future APK versions must be signed with the same key, or phones will refuse to install them over the old version.

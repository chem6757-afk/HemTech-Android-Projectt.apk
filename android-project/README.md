# HemTech — Native Android Education Project (Kotlin + Jetpack Compose)

**Tagline:** Your Success, Our Mission.
**Target Audience:** Uttarakhand Competitive Examination Students (UKPSC, Lower PCS, UKSSSC, Patwari, Police, Home Guard, Lekhpal, Sichpal, Group C, Group D, D.El.Ed).

## Architecture
- **UI:** Kotlin, Jetpack Compose, Material 3 (`#1557B8` Primary Blue, `#F58232` Secondary Orange, `#F4F7FC` Background)
- **Pattern:** MVVM (`HemTechViewModel`) + Repository (`HemTechRepository`) + Navigation Compose (`HemTechNavGraph`)
- **Firebase:** Auth (Phone OTP + Email Verification), Cloud Firestore, Cloud Storage, Firebase Cloud Messaging (`HemTechMessagingService`), Firebase App Check (`PlayIntegrityAppCheckProviderFactory`)

## Setup & Release Build Instructions
1. Open this `HemTech-Android` folder in **Android Studio (Ladybug or newer)**.
2. In the Firebase Console, create an Android app with package name `com.hemtech.uttarakhand`, enable **Phone** and **Email/Password** authentication, Cloud Firestore, Storage, Cloud Messaging, and App Check.
3. Download `google-services.json` from Firebase Console and place it inside `app/google-services.json`.
4. Sync Gradle (`File > Sync Project with Gradle Files`).
5. **Run on Emulator / Device:**
   ```bash
   ./gradlew installDebug
   ```
6. **Generate Signed Release APK:**
   In Android Studio: `Build > Generate Signed Bundle / APK > APK`, create or select your `.jks` keystore, or run via CLI with signing configured:
   ```bash
   ./gradlew assembleRelease
   ```
   Output: `app/build/outputs/apk/release/app-release.apk`
7. **Generate Play Store App Bundle (AAB):**
   ```bash
   ./gradlew bundleRelease
   ```
   Output: `app/build/outputs/bundle/release/app-release.aab`

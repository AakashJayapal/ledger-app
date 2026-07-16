# Proguard rules for Project Ledger AI (Release Optimization)

# 1. Keep SQLCipher native JNI binaries and wrappers intact
-keep class net.sqlcipher.** { *; }
-keep class net.sqlcipher.database.** { *; }

# 2. Keep Expo SQLite bindings safe from stripping
-keep class expo.modules.sqlite.** { *; }

# 3. Protect Drizzle ORM model schemas and types
-keepclassmembers class * extends drizzle.orm.Schema { *; }
-keep class * implements drizzle.orm.Relation { *; }

# 4. Keep standard React Native / Expo Native Modules configurations
-keep class com.facebook.react.bridge.** { *; }
-keep class expo.modules.** { *; }

# 5. Suppress warnings from dynamic reflection inside crypto-js
-dontwarn org.bouncycastle.**
-dontwarn javax.annotation.**

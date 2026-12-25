plugins { id("com.android.application") }

val site = "ovi-assistente.vercel.app"

android {
    namespace = "com.chagas019.ovi"
    compileSdk = 36
    defaultConfig {
        // Depois da primeira publicação este nome não pode mais mudar.
        applicationId = "com.chagas019.ovi"
        minSdk = 26
        targetSdk = 36
        // Cada envio à Play Store precisa de um número maior que o anterior.
        versionCode = (System.getenv("OVI_NUMERO") ?: "1").toInt()
        versionName = "1.0.0"
        manifestPlaceholders["site"] = site
        resValue("string", "endereco", "https://$site/")
        resValue("string", "elos", """[{\"relation\":[\"delegate_permission/common.handle_all_urls\"],\"target\":{\"namespace\":\"web\",\"site\":\"https://$site\"}}]""")
    }
    buildTypes { release { isMinifyEnabled = true; isShrinkResources = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt")) } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    lint { abortOnError = true; disable += "GradleDependency" }
}

dependencies { implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.6.2") }

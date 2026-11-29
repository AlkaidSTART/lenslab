# Default ProGuard rules for LensLab.
# Keep kotlinx.serialization generated serializers for our models.
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.**

-keepclassmembers class com.lenslab.domain.** {
    *** Companion;
}
-keepclasseswithmembers class com.lenslab.domain.** {
    kotlinx.serialization.KSerializer serializer(...);
}

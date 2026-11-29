package com.lenslab.app

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.lenslab.R
import com.lenslab.data.di.RepositoryContainer
import com.lenslab.feature.camera.CameraScreen
import com.lenslab.feature.gallery.GalleryScreen
import com.lenslab.feature.presets.PresetsScreen
import com.lenslab.feature.settings.SettingsScreen
import com.lenslab.ui.theme.LensLabTheme

private enum class TopDestination(
    val labelRes: Int,
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
) {
    Camera(R.string.destination_camera, Icons.Rounded.CameraAlt),
    Gallery(R.string.destination_gallery, Icons.Rounded.PhotoLibrary),
    Presets(R.string.destination_presets, Icons.Rounded.Tune),
    Settings(R.string.destination_settings, Icons.Rounded.Settings),
}

@Composable
fun LensLabRoot(container: RepositoryContainer) {
    var destination by rememberSaveable { mutableStateOf(TopDestination.Camera) }
    val presetRepository = remember(container) { container.presetRepository }

    LensLabTheme {
        Scaffold(
            bottomBar = {
                NavigationBar {
                    TopDestination.entries.forEach { item ->
                        NavigationBarItem(
                            selected = item == destination,
                            onClick = { destination = item },
                            icon = { Icon(item.icon, contentDescription = null) },
                            label = { Text(stringResource(item.labelRes)) },
                        )
                    }
                }
            },
        ) { innerPadding ->
            val contentModifier = Modifier.padding(innerPadding)

            when (destination) {
                TopDestination.Camera -> CameraScreen(modifier = contentModifier)
                TopDestination.Gallery -> GalleryScreen(modifier = contentModifier)
                TopDestination.Presets -> PresetsScreen(
                    repository = presetRepository,
                    modifier = contentModifier,
                )
                TopDestination.Settings -> SettingsScreen(modifier = contentModifier)
            }
        }
    }
}

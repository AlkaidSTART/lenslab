package com.lenslab

import android.app.Application
import com.lenslab.data.di.RepositoryContainer

/**
 * Composition root. Repositories are constructed once here and passed down
 * through [RepositoryContainer]; feature code never builds them itself.
 */
class LensLabApplication : Application() {
    lateinit var container: RepositoryContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = RepositoryContainer.create(applicationContext)
    }
}

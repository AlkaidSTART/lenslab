package com.lenslab.feature.presets

import com.lenslab.domain.Adjustments
import com.lenslab.domain.DomainError
import com.lenslab.domain.Preset
import com.lenslab.domain.PresetRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Before
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

@OptIn(ExperimentalCoroutinesApi::class)
class PresetsViewModelTest {

    private val dispatcher = StandardTestDispatcher()

    @Before
    fun setUp() {
        Dispatchers.setMain(dispatcher)
    }

    @After
    fun tearDown() {
        Dispatchers.resetMain()
    }

    @Test
    fun `loads presets into state`() = runTest(dispatcher) {
        val preset = Preset(
            schemaVersion = 1,
            id = "a",
            name = "A",
            version = "1.0.0",
            adjustments = Adjustments(exposure = 0.1),
        )
        val viewModel = PresetsViewModel(FakeRepository(Result.success(listOf(preset))))

        viewModel.load()
        advanceUntilIdle()

        val state = viewModel.state.value
        assertFalse(state.isLoading)
        assertEquals(listOf(preset), state.presets)
        assertNull(state.errorMessage)
    }

    @Test
    fun `surfaces a domain error message`() = runTest(dispatcher) {
        val viewModel = PresetsViewModel(
            FakeRepository(Result.failure(DomainError.Unsupported("presets"))),
        )

        viewModel.load()
        advanceUntilIdle()

        val state = viewModel.state.value
        assertFalse(state.isLoading)
        assertTrue(state.presets.isEmpty())
        assertEquals(DomainError.Unsupported("presets").message, state.errorMessage)
    }

    @Test
    fun `reload clears a previous error`() = runTest(dispatcher) {
        val repository = FakeRepository(Result.failure(DomainError.NotAuthorized))
        val viewModel = PresetsViewModel(repository)

        viewModel.load()
        advanceUntilIdle()
        assertEquals(DomainError.NotAuthorized.message, viewModel.state.value.errorMessage)

        repository.result = Result.success(emptyList())
        viewModel.load()
        advanceUntilIdle()

        assertNull(viewModel.state.value.errorMessage)
        assertTrue(viewModel.state.value.presets.isEmpty())
    }

    private class FakeRepository(var result: Result<List<Preset>>) : PresetRepository {
        override suspend fun presets(): List<Preset> = result.getOrThrow()

        override suspend fun preset(id: String): Preset? =
            result.getOrNull()?.firstOrNull { it.id == id }
    }
}

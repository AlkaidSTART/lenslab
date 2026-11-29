package com.lenslab.feature.presets

import com.lenslab.domain.DomainError
import com.lenslab.domain.Preset
import com.lenslab.domain.PresetRepository
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class PresetsUiState(
    val isLoading: Boolean = true,
    val presets: List<Preset> = emptyList(),
    val errorMessage: String? = null,
)

class PresetsViewModel(
    private val repository: PresetRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(PresetsUiState())
    val state: StateFlow<PresetsUiState> = _state.asStateFlow()

    fun load() {
        _state.update { it.copy(isLoading = true, errorMessage = null) }

        viewModelScope.launch {
            try {
                val presets = repository.presets()
                _state.update { it.copy(isLoading = false, presets = presets) }
            } catch (error: CancellationException) {
                throw error
            } catch (error: DomainError) {
                _state.update { it.copy(isLoading = false, errorMessage = error.message) }
            } catch (error: Exception) {
                // Defensive: repositories map failures to DomainError, so this
                // is a programming error rather than an expected path.
                _state.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = DomainError.Unsupported("presets").message,
                    )
                }
            }
        }
    }
}

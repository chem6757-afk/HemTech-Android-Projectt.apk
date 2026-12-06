package com.hemtech.uttarakhand.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.hemtech.uttarakhand.data.model.Course
import com.hemtech.uttarakhand.data.model.LiveClass
import com.hemtech.uttarakhand.data.model.PaymentTransaction
import com.hemtech.uttarakhand.data.model.StudentProfile
import com.hemtech.uttarakhand.data.model.Subject
import com.hemtech.uttarakhand.data.model.TestSeries
import com.hemtech.uttarakhand.data.repository.HemTechRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class HemTechUiState(
    val language: String = "hi",
    val student: StudentProfile? = null,
    val subjects: List<Subject> = emptyList(),
    val courses: List<Course> = emptyList(),
    val liveClasses: List<LiveClass> = emptyList(),
    val tests: List<TestSeries> = emptyList(),
    val payments: List<PaymentTransaction> = emptyList(),
    val searchQuery: String = "",
    val isLoading: Boolean = false,
    val errorMessage: String? = null
)

class HemTechViewModel(
    private val repository: HemTechRepository = HemTechRepository()
) : ViewModel() {

    private val _uiState = MutableStateFlow(HemTechUiState())
    val uiState: StateFlow<HemTechUiState> = _uiState.asStateFlow()

    init {
        loadCatalog()
    }

    fun toggleLanguage() {
        _uiState.update { state ->
            state.copy(language = if (state.language == "hi") "en" else "hi")
        }
    }

    fun updateSearch(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun loadCatalog() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val subjects = repository.fetchSubjects()
                val courses = repository.fetchCourses()
                val classes = repository.fetchLiveClasses()
                val tests = repository.fetchTests()
                _uiState.update {
                    it.copy(
                        subjects = subjects,
                        courses = courses,
                        liveClasses = classes,
                        tests = tests,
                        isLoading = false
                    )
                }
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(isLoading = false, errorMessage = e.localizedMessage)
                }
            }
        }
    }
}

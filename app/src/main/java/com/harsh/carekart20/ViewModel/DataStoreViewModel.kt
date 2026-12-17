package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.Model.DataStore.Datastore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class DataStoreViewModel @Inject constructor(
    private val dataStore: Datastore
) : ViewModel() {

    val isLoggedIn: StateFlow<Boolean?> =
        dataStore.isLoggedIn.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = null
        )

    val userRole: StateFlow<String?> =
        dataStore.userRole.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = null
        )

    val userId : StateFlow<String?> =
        dataStore.userId.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = null
        )

    fun login(
        userRole: String,
        userId : String
    ) {
        viewModelScope.launch {
            dataStore.updateLoginState(
                true,
                userRole = userRole,
                userId = userId
            )
        }
    }

    fun logout(){
        viewModelScope.launch {
            dataStore.updateLoginState(
                false
            )
        }
    }

}
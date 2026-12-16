package com.harsh.carekart20

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.harsh.carekart20.Model.UserRole
import com.harsh.carekart20.Navigation.CareKartNavGraph
import com.harsh.carekart20.Navigation.Screen
import com.harsh.carekart20.ViewModel.DataStoreViewModel

@Composable
fun AppRoot(
    dataStoreViewModel: DataStoreViewModel = hiltViewModel()
){
    val isLoggedIn by dataStoreViewModel.isLoggedIn.collectAsStateWithLifecycle()
    val userRole by dataStoreViewModel.userRole.collectAsStateWithLifecycle()

    var startDestination by remember {
        mutableStateOf<String?>(null)
    }

    LaunchedEffect(
        isLoggedIn , userRole
    ) {
        if(startDestination == null) {
            if (isLoggedIn == false) {
                startDestination = Screen.Welcome.route
            }
            if (isLoggedIn == true && userRole != null) {
                startDestination = when (userRole) {
                    UserRole.DONOR.name ->
                        Screen.DonorDashboard.route

                    UserRole.RECEIVER.name ->
                        Screen.ReceiverDashboard.route

                    UserRole.ADMIN.name ->
                        Screen.DonorDashboard.route

                    else ->
                        Screen.Welcome.route
                }
            }
        }
    }

    if(startDestination == null){
        SplashScreen()
    }else{
        CareKartNavGraph(
            startDestination = startDestination!!,
            initialUserRole = when (userRole) {
                UserRole.RECEIVER.name -> UserRole.RECEIVER
                UserRole.ADMIN.name -> UserRole.ADMIN
                else -> UserRole.DONOR
            },
            dataStoreViewModel = dataStoreViewModel
        )
    }
}
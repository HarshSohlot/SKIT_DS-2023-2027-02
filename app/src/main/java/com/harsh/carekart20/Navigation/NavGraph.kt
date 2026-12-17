package com.harsh.carekart20.Navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.harsh.carekart20.Model.Dto.DummyProfileData
import com.harsh.carekart20.Model.UserRole
import com.harsh.carekart20.Screen.screens.DonorDashboardScreen
import com.harsh.carekart20.Screen.screens.ForgotPasswordScreen
import com.harsh.carekart20.Screen.screens.LoginScreen
import com.harsh.carekart20.Screen.screens.ProfileScreen
import com.harsh.carekart20.Screen.screens.ReceiverDashboardScreen
import com.harsh.carekart20.Screen.screens.RegisterScreen
import com.harsh.carekart20.Screen.screens.WelcomeScreen
import com.harsh.carekart20.ViewModel.DataStoreViewModel

@Composable
fun CareKartNavGraph(
    startDestination : String,
    initialUserRole : UserRole,
    dataStoreViewModel: DataStoreViewModel,
    navController: NavHostController = rememberNavController()
) {
    // Current active logged-in user role state
    var currentUserRole by remember { mutableStateOf(initialUserRole) }
    val profile = when(currentUserRole){
        UserRole.DONOR -> DummyProfileData.donor
        UserRole.RECEIVER -> DummyProfileData.receiver
        UserRole.ADMIN -> DummyProfileData.donor
    }

    NavHost(
        navController = navController,
        startDestination = startDestination
    ) {
        // 1. Welcome Screen
        composable(route = Screen.Welcome.route) {
            WelcomeScreen(
                onNavigateToLogin = {
                    navController.navigate(Screen.Login.route)
                },
                onNavigateToRegister = {
                    navController.navigate(Screen.Register.route)
                }
            )
        }

        // 2. Login Screen
        composable(route = Screen.Login.route) {
            LoginScreen(
                onNavigateBack = {
                    navController.popBackStack()
                },
                onNavigateToRegister = {
                    navController.navigate(Screen.Register.route)
                },
                onLoginSuccess = { role,userId ->
                    currentUserRole = role
                    dataStoreViewModel.login(role.name, userId)
                    if (role == UserRole.RECEIVER) {
                        navController.navigate(Screen.ReceiverDashboard.route) {
                            popUpTo(Screen.Welcome.route) { inclusive = true }
                        }
                    } else {
                        navController.navigate(Screen.DonorDashboard.route) {
                            popUpTo(Screen.Welcome.route) { inclusive = true }
                        }
                    }
                },
                onNavigateToForgotPassword = {
                    navController.navigate(Screen.ForgotPassword.route)
                }
            )
        }

        // 3. Register Screen
        composable(route = Screen.Register.route) {
            RegisterScreen(
                onNavigateBack = {
                    navController.popBackStack()
                },
                onNavigateToLogin = {
                    navController.navigate(Screen.Login.route)
                },
                onRegisterSuccess = { role,userId ->
                    currentUserRole = role
                    dataStoreViewModel.login(role.name,userId)
                    if (role == UserRole.RECEIVER) {
                        navController.navigate(Screen.ReceiverDashboard.route) {
                            popUpTo(Screen.Welcome.route) { inclusive = true }
                        }
                    } else {
                        navController.navigate(Screen.DonorDashboard.route) {
                            popUpTo(Screen.Welcome.route) { inclusive = true }
                        }
                    }
                }
            )
        }

        // 4. Donor Dashboard Screen
        composable(route = Screen.DonorDashboard.route) {
            DonorDashboardScreen(
                onNavigateToProfile = {
                    navController.navigate(Screen.Profile.route)
                }
            )
        }

        // 5. Receiver Dashboard Screen
        composable(route = Screen.ReceiverDashboard.route) {
            ReceiverDashboardScreen(
                onNavigateToProfile = {
                    navController.navigate(Screen.Profile.route)
                }
            )
        }

        // 6. User Profile & Logout Screen
        composable(route = Screen.Profile.route) {
            ProfileScreen(
                userRole = currentUserRole,
                onNavigateBack = {
                    navController.popBackStack()
                },
                profile = profile,
                onLogout = {
                    dataStoreViewModel.logout()
                    navController.navigate(Screen.Welcome.route) {
                        popUpTo(navController.graph.startDestinationId) { inclusive = true }
                        launchSingleTop = true
                    }
                }
            )
        }

        //7. Forgot password screen
        composable(route = Screen.ForgotPassword.route) {
            ForgotPasswordScreen(
                onNavigateBack = {
                    navController.popBackStack()
                },
                onSubmit = {
                    userId , role ->
                    // todo : Api call
                }
            )
        }
    }
}

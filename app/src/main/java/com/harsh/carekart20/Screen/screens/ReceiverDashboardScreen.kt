package com.harsh.carekart20.Screen.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material.icons.filled.Fastfood
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.VolunteerActivism
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.harsh.carekart20.Model.DonationRequest
import com.harsh.carekart20.Model.Enum.DonationRequestStatus
import com.harsh.carekart20.Model.Enum.FoodItemType
import com.harsh.carekart20.Model.Enum.QuantityUnit
import com.harsh.carekart20.Model.FoodDonation
import com.harsh.carekart20.Model.FoodItem
import com.harsh.carekart20.Screen.Components.CareKartBottomBar
import com.harsh.carekart20.Screen.Components.FoodListingCard
import com.harsh.carekart20.Screen.Components.ReceiverDonationRequestCard
import com.harsh.carekart20.ui.theme.EmeraldContainer
import com.harsh.carekart20.ui.theme.EmeraldPrimary
import com.harsh.carekart20.ui.theme.SurfaceWhite
import com.harsh.carekart20.ui.theme.TextPrimary
import com.harsh.carekart20.ui.theme.TextSecondary
import kotlinx.coroutines.launch

@Composable
fun ReceiverDashboardScreen(
    onNavigateToProfile: () -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    val snackbarHostState = remember { SnackbarHostState() }
    val coroutineScope = rememberCoroutineScope()

    val donations = remember {
        mutableStateListOf(

            // AVAILABLE
            DonationRequest(
                id = "mongo-101",
                donationRequestId = "DON-101",
                donorId = "DONOR-001",
                foodItem = FoodItem(
                    foodItemName = "Fresh Vegetable Biryani",
                    foodItemType = FoodItemType.COOKED,
                    quantity = 25,
                    quantityUnit = QuantityUnit.values().first(),
                    ingridientsList = listOf(
                        "Rice", "Vegetables", "Spices"
                    ),
                    cookingTime = "2026-11-10T10:30:00",
                    oilUsed = null,
                    expiryTime = "2026-11-10T16:30:00",
                    foodPicture = null
                ),
                donationRequestStatus = DonationRequestStatus.AVAILABLE,
                claimedReceiverId = null
            ),

            // CLAIMED
            DonationRequest(
                id = "mongo-102",
                donationRequestId = "DON-102",
                donorId = "DONOR-001",
                foodItem = FoodItem(
                    foodItemName = "Dal Makhani & Roti",
                    foodItemType = FoodItemType.COOKED,
                    quantity = 40,
                    quantityUnit = QuantityUnit.values().first(),
                    ingridientsList = listOf(
                        "Dal", "Butter", "Wheat", "Spices"
                    ),
                    cookingTime = "2026-11-10T11:00:00",
                    oilUsed = null,
                    expiryTime = "2026-11-10T17:00:00",
                    foodPicture = null
                ),
                donationRequestStatus = DonationRequestStatus.CLAIMED,
                claimedReceiverId = "RECEIVER-001"
            ),

            // COMPLETED
            DonationRequest(
                id = "mongo-103",
                donationRequestId = "DON-103",
                donorId = "DONOR-001",
                foodItem = FoodItem(
                    foodItemName = "Packed Meal Boxes",
                    foodItemType = FoodItemType.PACKED,
                    quantity = 20,
                    quantityUnit = QuantityUnit.values().first(),
                    ingridientsList = listOf(
                        "Rice", "Dal", "Vegetables"
                    ),
                    cookingTime = "2026-11-10T09:00:00",
                    oilUsed = null,
                    expiryTime = "2026-11-10T21:00:00",
                    foodPicture = null
                ),
                donationRequestStatus = DonationRequestStatus.COMPLETED,
                claimedReceiverId = "RECEIVER-002"
            ),

            // CANCELLED
            DonationRequest(
                id = "mongo-104",
                donationRequestId = "DON-104",
                donorId = "DONOR-001",
                foodItem = FoodItem(
                    foodItemName = "Fresh Vegetable Pulao",
                    foodItemType = FoodItemType.COOKED,
                    quantity = 15,
                    quantityUnit = QuantityUnit.values().first(),
                    ingridientsList = listOf(
                        "Rice", "Vegetables"
                    ),
                    cookingTime = "2026-11-09T14:00:00",
                    oilUsed = null,
                    expiryTime = "2026-11-09T19:00:00",
                    foodPicture = null
                ),
                donationRequestStatus = DonationRequestStatus.CANCELLED,
                claimedReceiverId = "RECEIVER-003"
            )
        )
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            CareKartBottomBar(
                currentRoute = "receiver_dashboard",
                onNavigate = { route ->
                    if (route == "profile") onNavigateToProfile()
                }
            )
        }
    ) { paddingValues ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF8FAFC))
                .padding(paddingValues)
                .padding(horizontal = 20.dp)
        ) {
            // Top Bar: Location & Notifications
            item {
                Spacer(modifier = Modifier.height(16.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Default.LocationOn,
                                contentDescription = null,
                                tint = EmeraldPrimary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                text = "Current Location",
                                fontSize = 11.sp,
                                color = TextSecondary,
                                fontWeight = FontWeight.Medium
                            )
                        }
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "Jaipur, Rajasthan",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Black,
                                color = TextPrimary
                            )
                        }
                    }

                    IconButton(
                        onClick = {
                            coroutineScope.launch {
                                snackbarHostState.showSnackbar("All listings in Jaipur.")
                            }
                        },
                        modifier = Modifier
                            .size(42.dp)
                            .clip(CircleShape)
                            .background(SurfaceWhite)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Notifications,
                            contentDescription = "Notifications",
                            tint = TextPrimary
                        )
                    }
                }
                Spacer(modifier = Modifier.height(16.dp))
            }

            // Search Bar with Filter Icon
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.weight(1f),
                        placeholder = { Text("Search food donations...", fontSize = 13.sp, color = TextSecondary) },
                        leadingIcon = {
                            Icon(Icons.Default.Search, contentDescription = "Search", tint = TextSecondary)
                        },
                        shape = RoundedCornerShape(16.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EmeraldPrimary,
                            unfocusedBorderColor = Color(0xFFE2E8F0),
                            focusedContainerColor = SurfaceWhite,
                            unfocusedContainerColor = SurfaceWhite
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.width(10.dp))

                    Box(
                        modifier = Modifier
                            .size(54.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(EmeraldContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.FilterList,
                            contentDescription = "Filter",
                            tint = EmeraldPrimary
                        )
                    }
                }
                Spacer(modifier = Modifier.height(18.dp))
            }

            // Promotional / Mission Banner
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF0F766E))
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(20.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Share Food",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black,
                                color = SurfaceWhite
                            )
                            Text(
                                text = "Make a Difference",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF99F6E4)
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Every meal counts • Zero Hunger",
                                fontSize = 11.sp,
                                color = SurfaceWhite.copy(alpha = 0.8f)
                            )
                        }

                        Box(
                            modifier = Modifier
                                .size(60.dp)
                                .clip(CircleShape)
                                .background(SurfaceWhite.copy(alpha = 0.15f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Fastfood,
                                contentDescription = null,
                                tint = SurfaceWhite,
                                modifier = Modifier.size(34.dp)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(24.dp))
            }

            // Food Items Feed
            items(donations) { donation ->
                ReceiverDonationRequestCard(
                    donationRequest = donation,
                    onClaimClick = {
                        // todo -- -- api integration
                    },
                    onDetailsClick = {

                    }
                )
            }

            item {
                Spacer(modifier = Modifier.height(30.dp))
            }
        }
    }
}

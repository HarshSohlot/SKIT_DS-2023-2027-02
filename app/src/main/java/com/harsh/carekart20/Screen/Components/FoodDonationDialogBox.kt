package com.harsh.carekart20.Screen.Components

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import coil.compose.AsyncImage

import com.harsh.carekart20.Model.Dto.FoodItemDto
import com.harsh.carekart20.Model.Enum.FoodItemType
import com.harsh.carekart20.Model.Enum.OilType
import com.harsh.carekart20.Model.Enum.QuantityUnit

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddFoodDonationDialogBox(
    onDismiss: () -> Unit,
    onSubmit: (FoodItemDto, Uri?) -> Unit
) {

    var foodName by remember { mutableStateOf("") }

    var foodType by remember {
        mutableStateOf<FoodItemType?>(null)
    }

    var quantity by remember { mutableStateOf("") }

    var quantityUnit by remember {
        mutableStateOf(QuantityUnit.Kilogram)
    }

    var ingredients by remember {
        mutableStateOf(listOf<String>())
    }

    var ingredientInput by remember {
        mutableStateOf("")
    }

    var cookingTime by remember { mutableStateOf("") }

    var oilUsed by remember {
        mutableStateOf(OilType.Mustard)
    }

    var expiryMinutes by remember { mutableStateOf("") }
    var expiryDate by remember { mutableStateOf("") }

    var foodImage by remember {
        mutableStateOf<Uri?>(null)
    }

    var quantityExpanded by remember { mutableStateOf(false) }
    var oilExpanded by remember { mutableStateOf(false) }

    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        foodImage = uri
    }

    val canSubmit =
        foodName.isNotBlank() &&
                foodType != null &&
                (quantity.toIntOrNull() ?: 0) > 0 &&
                when (foodType) {
                    FoodItemType.COOKED ->
                        (expiryMinutes.toIntOrNull() ?: 0) > 0

                    FoodItemType.PACKED ->
                        expiryDate.isNotBlank()

                    null -> false
                }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(
            usePlatformDefaultWidth = false
        )
    ) {

        Surface(
            modifier = Modifier
                .fillMaxWidth(0.94f)
                .widthIn(max = 560.dp)
                .fillMaxHeight(0.90f),
            shape = RoundedCornerShape(28.dp),
            color = MaterialTheme.colorScheme.surface,
            tonalElevation = 6.dp
        ) {

            Column(
                modifier = Modifier.fillMaxSize()
            ) {

                // HEADER
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(
                            start = 20.dp,
                            end = 12.dp,
                            top = 18.dp,
                            bottom = 14.dp
                        ),
                    verticalAlignment = Alignment.CenterVertically
                ) {

                    Column(
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = "Donate Food",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary
                        )

                        Spacer(Modifier.height(4.dp))

                        Text(
                            text = "Share a meal. Make someone's day.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    IconButton(
                        onClick = onDismiss
                    ) {
                        Icon(
                            Icons.Default.Close,
                            contentDescription = "Close"
                        )
                    }
                }

                HorizontalDivider(
                    color = MaterialTheme.colorScheme.outlineVariant
                )

                // SCROLLABLE FORM
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 20.dp, vertical = 18.dp),
                    verticalArrangement = Arrangement.spacedBy(18.dp)
                ) {

                    // FOOD DETAILS
                    DonationSectionTitle(
                        title = "Food Details",
                        subtitle = "Tell us what you are donating."
                    )

                    OutlinedTextField(
                        value = foodName,
                        onValueChange = { foodName = it },
                        label = { Text("Food Name") },
                        placeholder = {
                            Text("e.g. Vegetable Pulao")
                        },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp)
                    )

                    // FOOD TYPE SELECTOR
                    Text(
                        "Food Category",
                        style = MaterialTheme.typography.labelLarge
                    )

                    Row(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {

                        FoodItemType.entries.forEach { type ->

                            FilterChip(
                                selected = foodType == type,
                                onClick = {
                                    if (foodType != type) {
                                        expiryMinutes = ""
                                        expiryDate = ""
                                        cookingTime = ""
                                    }

                                    foodType = type
                                },
                                label = {
                                    Text(
                                        when (type) {
                                            FoodItemType.COOKED -> "Cooked Food"
                                            FoodItemType.PACKED -> "Packed Food"
                                        }
                                    )
                                },
                                modifier = Modifier.weight(1f),
                                leadingIcon = if (foodType == type) {
                                    {
                                        Text("✓")
                                    }
                                } else null
                            )
                        }
                    }

                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    // QUANTITY
                    DonationSectionTitle(
                        title = "Quantity",
                        subtitle = "How much food is available?"
                    )

                    Row(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {

                        OutlinedTextField(
                            value = quantity,
                            onValueChange = {
                                if (it.isEmpty() ||
                                    it.all(Char::isDigit)
                                ) {
                                    quantity = it
                                }
                            },
                            label = { Text("Amount") },
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.Number
                            ),
                            modifier = Modifier.weight(1f),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )

                        ExposedDropdownMenuBox(
                            expanded = quantityExpanded,
                            onExpandedChange = {
                                quantityExpanded = it
                            },
                            modifier = Modifier.weight(1.2f)
                        ) {

                            OutlinedTextField(
                                value = quantityUnit.name,
                                onValueChange = {},
                                readOnly = true,
                                label = { Text("Unit") },
                                trailingIcon = {
                                    ExposedDropdownMenuDefaults.TrailingIcon(
                                        quantityExpanded
                                    )
                                },
                                modifier = Modifier
                                    .menuAnchor(
                                        MenuAnchorType.PrimaryNotEditable
                                    )
                                    .fillMaxWidth(),
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp)
                            )

                            ExposedDropdownMenu(
                                expanded = quantityExpanded,
                                onDismissRequest = {
                                    quantityExpanded = false
                                }
                            ) {
                                QuantityUnit.entries.forEach { unit ->

                                    DropdownMenuItem(
                                        text = {
                                            Text(unit.name)
                                        },
                                        onClick = {
                                            quantityUnit = unit
                                            quantityExpanded = false
                                        }
                                    )
                                }
                            }
                        }
                    }

                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    // INGREDIENTS
                    DonationSectionTitle(
                        title = "Ingredients",
                        subtitle = "Add the ingredients used in this food."
                    )

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {

                        OutlinedTextField(
                            value = ingredientInput,
                            onValueChange = {
                                ingredientInput = it
                            },
                            label = { Text("Ingredient name") },
                            modifier = Modifier.weight(1f),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )

                        FilledIconButton(
                            onClick = {
                                if (ingredientInput.isNotBlank()) {
                                    ingredients = ingredients +
                                            ingredientInput.trim()
                                    ingredientInput = ""
                                }
                            },
                            enabled = ingredientInput.isNotBlank()
                        ) {
                            Icon(
                                Icons.Default.Add,
                                contentDescription = "Add ingredient"
                            )
                        }
                    }

                    if (ingredients.isNotEmpty()) {

                        Text(
                            "${ingredients.size} ingredients added",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary
                        )

                        Column(
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            ingredients.forEachIndexed { index, ingredient ->

                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme
                                        .secondaryContainer
                                        .copy(alpha = 0.45f),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(
                                            start = 12.dp,
                                            end = 4.dp
                                        ),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {

                                        Text(
                                            text = ingredient,
                                            modifier = Modifier.weight(1f),
                                            style = MaterialTheme.typography.bodyMedium
                                        )

                                        IconButton(
                                            onClick = {
                                                ingredients =
                                                    ingredients.filterIndexed { i, _ ->
                                                        i != index
                                                    }
                                            }
                                        ) {
                                            Icon(
                                                Icons.Default.Close,
                                                contentDescription = "Remove ingredient",
                                                tint = MaterialTheme.colorScheme.error
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    // PREPARATION DETAILS
                    DonationSectionTitle(
                        title = "Preparation Details",
                        subtitle = "A little more information about the food."
                    )

                    if (foodType == FoodItemType.COOKED) {

                        OutlinedTextField(
                            value = cookingTime,
                            onValueChange = {
                                if (it.isEmpty() || it.all(Char::isDigit)) {
                                    cookingTime = it
                                }
                            },
                            label = { Text("Cooking Time") },
                            placeholder = { Text("Enter cooking time in minutes") },
                            trailingIcon = {
                                Text(
                                    "Min",
                                    modifier = Modifier.padding(end = 12.dp),
                                    style = MaterialTheme.typography.labelMedium
                                )
                            },
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.Number
                            ),
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )
                    }
                    ExposedDropdownMenuBox(
                        expanded = oilExpanded,
                        onExpandedChange = {
                            oilExpanded = it
                        }
                    ) {

                        OutlinedTextField(
                            value = oilUsed.name.replace("_", " "),
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("Oil Used") },
                            trailingIcon = {
                                ExposedDropdownMenuDefaults.TrailingIcon(
                                    oilExpanded
                                )
                            },
                            modifier = Modifier
                                .menuAnchor(
                                    MenuAnchorType.PrimaryNotEditable
                                )
                                .fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp)
                        )

                        ExposedDropdownMenu(
                            expanded = oilExpanded,
                            onDismissRequest = {
                                oilExpanded = false
                            }
                        ) {

                            OilType.entries.forEach { oil ->

                                DropdownMenuItem(
                                    text = {
                                        Text(oil.name.replace("_", " "))
                                    },
                                    onClick = {
                                        oilUsed = oil
                                        oilExpanded = false
                                    }
                                )
                            }
                        }
                    }

                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    // EXPIRY DETAILS
                    DonationSectionTitle(
                        title = "Expiry Details",
                        subtitle = "Help receivers know when the food expires."
                    )

                    when (foodType) {

                        FoodItemType.COOKED -> {

                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = MaterialTheme.colorScheme
                                    .secondaryContainer
                                    .copy(alpha = 0.35f),
                                modifier = Modifier.fillMaxWidth()
                            ) {

                                Column(
                                    modifier = Modifier.padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {

                                    Text(
                                        "Calculated Expiry",
                                        style = MaterialTheme.typography.labelLarge,
                                        color = MaterialTheme.colorScheme.primary
                                    )

                                    OutlinedTextField(
                                        value = expiryMinutes,
                                        onValueChange = {},
                                        readOnly = true,
                                        label = {
                                            Text("Expiry in minutes")
                                        },
                                        placeholder = {
                                            Text("Calculate expiry first")
                                        },
                                        trailingIcon = {
                                            Text(
                                                "Min",
                                                modifier = Modifier.padding(end = 12.dp),
                                                style = MaterialTheme.typography.labelMedium
                                            )
                                        },
                                        modifier = Modifier.fillMaxWidth(),
                                        singleLine = true,
                                        shape = RoundedCornerShape(14.dp)
                                    )

                                    Text(
                                        "Calculate the remaining safe time before submitting.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }

                        FoodItemType.PACKED -> {

                            OutlinedTextField(
                                value = expiryDate,
                                onValueChange = {
                                    expiryDate = it
                                },
                                label = { Text("Expiry Date") },
                                placeholder = {
                                    Text("e.g. 2026-12-18")
                                },
                                modifier = Modifier.fillMaxWidth(),
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp)
                            )
                        }

                        null -> {

                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    "Select a food category to enter its expiry details.",
                                    modifier = Modifier.padding(14.dp),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }

                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    // FOOD IMAGE
                    DonationSectionTitle(
                        title = "Food Picture",
                        subtitle = "Add a photo so receivers can see the food."
                    )

                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant
                            .copy(alpha = 0.4f),
                        modifier = Modifier.fillMaxWidth()
                    ) {

                        Column(
                            modifier = Modifier.padding(12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {

                            if (foodImage != null) {

                                AsyncImage(
                                    model = foodImage,
                                    contentDescription = "Food image preview",
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(180.dp)
                                        .clip(RoundedCornerShape(12.dp)),
                                    contentScale = ContentScale.Crop
                                )

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.Center
                                ) {

                                    TextButton(
                                        onClick = {
                                            imagePicker.launch(
                                                PickVisualMediaRequest(
                                                    ActivityResultContracts
                                                        .PickVisualMedia.ImageOnly
                                                )
                                            )
                                        }
                                    ) {
                                        Text("Change Photo")
                                    }

                                    TextButton(
                                        onClick = {
                                            foodImage = null
                                        }
                                    ) {
                                        Text(
                                            "Remove",
                                            color = MaterialTheme.colorScheme.error
                                        )
                                    }
                                }

                            } else {

                                Text(
                                    "No image selected",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )

                                OutlinedButton(
                                    onClick = {
                                        imagePicker.launch(
                                            PickVisualMediaRequest(
                                                ActivityResultContracts
                                                    .PickVisualMedia.ImageOnly
                                            )
                                        )
                                    },
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Icon(
                                        Icons.Default.Add,
                                        contentDescription = null
                                    )

                                    Spacer(Modifier.width(8.dp))

                                    Text("Choose from Device")
                                }
                            }
                        }
                    }
                }

                HorizontalDivider(
                    color = MaterialTheme.colorScheme.outlineVariant
                )

                // FIXED BOTTOM ACTIONS
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {

                    if (foodType == FoodItemType.COOKED) {

                        OutlinedButton(
                            onClick = {
                                // Replace with your expiry calculation API later
                                expiryMinutes = "100"
                            },
                            enabled = foodName.isNotBlank(),
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Text("Calculate")
                        }
                    }

                    Button(
                        onClick = {

                            val dto = FoodItemDto(
                                foodItemName = foodName.trim(),
                                foodItemType = foodType!!,
                                quantity = quantity.toInt(),
                                quantityUnit = quantityUnit,
                                ingridientsList = ingredients,
                                cookingTime = if (
                                    foodType == FoodItemType.COOKED
                                ) cookingTime.ifBlank { null } else null,
                                oilUsed = oilUsed,
                                expiryMinutes = if (
                                    foodType == FoodItemType.COOKED
                                ) expiryMinutes else null,
                                expiryDate = if (
                                    foodType == FoodItemType.PACKED
                                ) expiryDate else null,
                                foodPicture = null
                            )

                            onSubmit(dto, foodImage)
                        },
                        enabled = canSubmit,
                        modifier = Modifier.weight(1.2f),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Text("Submit Donation")
                    }
                }
            }
        }
    }
}

@Composable
private fun DonationSectionTitle(
    title: String,
    subtitle: String
) {
    Column(
        verticalArrangement = Arrangement.spacedBy(3.dp)
    ) {

        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface
        )

        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

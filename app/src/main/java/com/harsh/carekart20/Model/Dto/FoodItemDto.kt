package com.harsh.carekart20.Model.Dto

import com.harsh.carekart20.Model.Enum.FoodItemType
import com.harsh.carekart20.Model.Enum.OilType
import com.harsh.carekart20.Model.Enum.QuantityUnit

data class FoodItemDto(
    val foodItemName: String,
    val foodItemType: FoodItemType,
    val quantity: Int,
    val quantityUnit: QuantityUnit,
    val ingridientsList: List<String>,
    val cookingTime: String?,
    val oilUsed: OilType,
    val expiryMinutes: String?,
    val expiryDate: String?,
    val foodPicture: String? = null
)

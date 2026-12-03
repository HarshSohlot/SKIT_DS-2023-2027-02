package com.harsh.carekart20.Model.Dto

data class FoodItemDto(

    val name: String,

    val type: String,

    val quantity: Double,

    val unit: String,

    val ingredients: List<String>,

    val cookingTime: String?,

    val oilType: String?,

    val expiry: String

)

package com.harsh.carekart20.API

import com.harsh.carekart20.Model.Dto.FoodItemDto

class DonorRepository(
    private val api: DonorApi
) {

    suspend fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ): Result<String> {

        return try {

            val response = api.postFoodDonationRequest(
                token = "Bearer $token",
                foodItemDto = foodItemDto
            )

            if (response.isSuccessful) {
                Result.success(response.body() ?: "Success")
            } else {
                Result.failure(
                    Exception("Error: ${response.code()} ${response.errorBody()?.string()}")
                )
            }

        } catch (e: Exception) {
            Result.failure(e)
        }
    }


    suspend fun deleteDonation(
        token: String,
        donationRequestId: String
    ): Result<String> {

        return try {

            val response = api.deleteDonationRequest(
                token = "Bearer $token",
                donationRequestId = donationRequestId
            )

            if (response.isSuccessful) {
                Result.success(response.body() ?: "Success")
            } else {
                Result.failure(
                    Exception("Error: ${response.code()} ${response.errorBody()?.string()}")
                )
            }

        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
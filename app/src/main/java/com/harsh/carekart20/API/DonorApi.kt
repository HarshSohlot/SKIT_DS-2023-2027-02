package com.harsh.carekart20.API

import com.harsh.carekart20.Model.Dto.FoodItemDto
import retrofit2.Response
import retrofit2.http.*

interface DonorApi {

    // POST food donation request
    @POST("donor/post/donation/request")
    suspend fun postFoodDonationRequest(

        @Header("Authorization") token: String,

        @Body foodItemDto: FoodItemDto

    ): Response<String>


    // DELETE food donation request
    @DELETE("donor/delete/donation/request/{donationRequestId}")
    suspend fun deleteDonationRequest(

        @Header("Authorization") token: String,

        @Path("donationRequestId") donationRequestId: String

    ): Response<String>

}
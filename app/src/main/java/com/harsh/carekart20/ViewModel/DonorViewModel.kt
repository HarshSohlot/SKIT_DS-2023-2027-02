package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}

package com.harsh.carekart20.ViewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.harsh.carekart20.API.DonorRepository
import com.harsh.carekart20.API.RetrofitInstance
import com.harsh.carekart20.Model.Dto.FoodItemDto
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class DonorViewModel : ViewModel() {

    private val repository = DonorRepository(
        RetrofitInstance.donorApi
    )

    private val _result = MutableStateFlow<String?>(null)
    val result = _result.asStateFlow()

    private val _loading = MutableStateFlow(false)
    val loading = _loading.asStateFlow()


    fun postDonation(
        token: String,
        foodItemDto: FoodItemDto
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.postDonation(
                token,
                foodItemDto
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }


    fun deleteDonation(
        token: String,
        donationRequestId: String
    ) {

        viewModelScope.launch {

            _loading.value = true

            val response = repository.deleteDonation(
                token,
                donationRequestId
            )

            _result.value = response.fold(
                onSuccess = { it },
                onFailure = { it.message }
            )

            _loading.value = false
        }
    }
}
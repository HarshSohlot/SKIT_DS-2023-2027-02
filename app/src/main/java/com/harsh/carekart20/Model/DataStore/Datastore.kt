package com.harsh.carekart20.Model.DataStore

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

val Context.dataStore by preferencesDataStore(name = "user_prefs")
class Datastore(private val context: Context){

    companion object{
        val IS_LOGGED_IN = booleanPreferencesKey(name = "is_logged_in")

        val ACCESS_TOKEN = stringPreferencesKey(name = "access_token")

        val REFRESH_TOKEN = stringPreferencesKey(name = "refresh_token")

        val USER_ROLE = stringPreferencesKey(name = "user_role")

        val USER_ID = stringPreferencesKey(name = "user_id")
    }


    val isLoggedIn : Flow<Boolean> = context.dataStore.data
        .map {
            preferences ->
            preferences[IS_LOGGED_IN] ?: false
        }

    val userRole : Flow<String?> = context.dataStore.data
        .map {
            preferences ->
            preferences[USER_ROLE]
        }

    val userId : Flow<String?> = context.dataStore.data
        .map {
            preferences ->
            preferences[USER_ID]
        }

    val access_token : Flow<String> = context.dataStore.data
        .map {
            preferences ->
            preferences[ACCESS_TOKEN] ?: "N/A"
        }

    val refresh_token : Flow<String> = context.dataStore.data
        .map {
            preferences ->
            preferences[REFRESH_TOKEN] ?: "N/A"
        }

    suspend fun updateLoginState(
        isLogin : Boolean,
        userRole : String? = null,
        userId : String? = null
        ){
        context.dataStore.edit {
            preferences ->
            preferences[IS_LOGGED_IN] = isLogin

            if(isLogin && userRole != null && userId != null){
                preferences[USER_ROLE] = userRole
                preferences[USER_ID] = userId
            }else if (!isLogin) {
                preferences.remove(USER_ROLE)
                preferences.remove(USER_ID)
            }
        }
    }
}
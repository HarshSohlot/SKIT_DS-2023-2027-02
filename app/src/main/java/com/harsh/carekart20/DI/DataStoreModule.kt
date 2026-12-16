package com.harsh.carekart20.DI

import android.content.Context
import com.harsh.carekart20.Model.DataStore.Datastore
import com.harsh.carekart20.Model.DataStore.dataStore
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DataStoreModule {

    @Provides
    @Singleton
    fun provideDataStore(
        @ApplicationContext context : Context
    ) : Datastore{
        return Datastore(context)
    }
}
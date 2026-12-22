package com.omnisync.di

import com.omnisync.data.repository.AccountRepository
import com.omnisync.data.repository.AccountRepositoryImpl
import com.omnisync.data.repository.OrderRepository
import com.omnisync.data.repository.OrderRepositoryImpl
import com.omnisync.data.repository.KillSwitchRepository
import com.omnisync.data.repository.KillSwitchRepositoryImpl
import com.omnisync.data.repository.AuthRepository
import com.omnisync.data.repository.AuthRepositoryImpl
import dagger.hilt.components.SingletonComponent
import dagger.hilt.InstallIn
import dagger.Module
import dagger.Provides
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object RepositoryModule {

    @Provides
    @Singleton
    fun provideAccountRepository(impl: AccountRepositoryImpl): AccountRepository = impl

    @Provides
    @Singleton
    fun provideOrderRepository(impl: OrderRepositoryImpl): OrderRepository = impl

    @Provides
    @Singleton
    fun provideKillSwitchRepository(impl: KillSwitchRepositoryImpl): KillSwitchRepository = impl

    @Provides
    @Singleton
    fun provideAuthRepository(impl: AuthRepositoryImpl): AuthRepository = impl
}
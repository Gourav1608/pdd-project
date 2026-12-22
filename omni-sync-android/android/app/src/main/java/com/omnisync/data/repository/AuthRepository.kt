package com.omnisync.data.repository

import com.omnisync.data.api.Account

interface AuthRepository {
    suspend fun login(email: String, password: String): Result<AuthResult>

    suspend fun register(data: Map<String, Any>): Result<AuthResult>

    suspend fun logout(): Result<Unit>

    suspend fun refreshToken(): Result<String>

    data class AuthResult(
        val accessToken: String,
        val refreshToken: String,
        val user: Account,
        val expiresIn: Long,
    )
}
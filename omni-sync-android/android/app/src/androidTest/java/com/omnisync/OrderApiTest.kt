package com.omnisync

import com.omnisync.data.api.ApiClient
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.Parameterized

/** Exercise actual Retrofit, JSON conversion and Android networking against an isolated FastAPI server. */
@RunWith(Parameterized::class)
class OrderApiTest(private val filter: String, private val page: Int, private val limit: Int) {
    companion object {
        private val api by lazy { ApiClient.create("http://10.0.2.2:8011/") }

        @JvmStatic
        @Parameterized.Parameters(name = "{0}-page{1}-limit{2}")
        fun cases() = listOf("all", "pending", "filled", "rejected", "cancelled").flatMap { status ->
            (1..10).flatMap { page -> (1..10).map { limit -> arrayOf<Any>(status, page, limit) } }
        }
    }

    @Test
    fun simulationOrderPage() = runBlocking {
        val response = api.orders(page, limit, filter.takeUnless { it == "all" })
        val total = if (filter == "all") 400 else 100
        assertTrue(response.success)
        assertEquals(total, response.pagination.total)
        assertEquals(page, response.pagination.page)
        assertEquals(limit, response.pagination.limit)
        assertEquals((total + limit - 1) / limit, response.pagination.totalPages)
        assertEquals(limit, response.data.size)
        response.data.forEachIndexed { index, row ->
            val rank = (page - 1) * limit + index
            val expected = if (filter == "all") 400 - rank else
                400 - rank * 4 - listOf("cancelled", "rejected", "filled", "pending").indexOf(filter)
            assertEquals("SIM-$expected", row.masterOrderId)
            if (filter != "all") assertEquals(filter, row.status)
            assertEquals(if (expected % 2 == 0) "EURUSD" else "GBPUSD", row.symbol)
            assertEquals(expected / 100.0, row.childQuantity.toDouble(), 0.000001)
        }
    }
}

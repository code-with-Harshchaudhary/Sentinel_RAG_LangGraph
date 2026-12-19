"""Regression coverage for pgvector installed outside the public schema."""

import unittest
from unittest.mock import AsyncMock, patch

from lightrag.kg.postgres_impl import PostgreSQLDB


class TestPostgresVectorSchema(unittest.IsolatedAsyncioTestCase):
    async def _check_schema(self, schema, enabled=True):
        db = PostgreSQLDB({
            "host": "localhost", "port": 5432, "user": "postgres",
            "password": "test-only", "database": "postgres", "workspace": "test",
            "max_connections": 2, "enable_vector": enabled,
            "connection_retry_attempts": 1, "connection_retry_backoff": 0,
            "connection_retry_backoff_max": 0, "pool_close_timeout": 1,
        })
        bootstrap = AsyncMock()
        bootstrap.fetchval.return_value = schema
        connection = AsyncMock()
        pool = AsyncMock()

        async def create_pool(**kwargs):
            await kwargs["init"](connection)
            return pool

        with (
            patch("lightrag.kg.postgres_impl.asyncpg.connect", AsyncMock(return_value=bootstrap)) as connect,
            patch("lightrag.kg.postgres_impl.asyncpg.create_pool", AsyncMock(side_effect=create_pool)) as create,
            patch("pgvector.asyncpg.register_vector", AsyncMock()) as register,
        ):
            if enabled and schema is None:
                with self.assertRaisesRegex(RuntimeError, "vector extension is not installed"):
                    await db.initdb()
                create.assert_not_awaited()
                register.assert_not_awaited()
                bootstrap.close.assert_awaited_once()
                return
            await db.initdb()
            self.assertIs(db.pool, pool)
            if enabled:
                register.assert_awaited_once_with(connection, schema=schema)
                bootstrap.close.assert_awaited_once()
            else:
                connect.assert_not_awaited()
                register.assert_not_awaited()

    async def test_public(self):
        await self._check_schema("public")

    async def test_supabase_extensions(self):
        await self._check_schema("extensions")

    async def test_missing_extension(self):
        await self._check_schema(None)

    async def test_vector_disabled(self):
        await self._check_schema(None, enabled=False)


if __name__ == "__main__":
    unittest.main()

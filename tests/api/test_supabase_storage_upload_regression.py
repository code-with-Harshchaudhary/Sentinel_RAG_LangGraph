"""Regression tests for the HTTP request used by durable file uploads."""

import tempfile
import unittest
from pathlib import Path

import httpx

from lightrag.api.supabase_storage import (
    SupabaseDocumentStorage,
    SupabaseStorageConfig,
    SupabaseStorageError,
)


class TestSupabaseStorageUpload(unittest.IsolatedAsyncioTestCase):
    def store(self, key, handler):
        return SupabaseDocumentStorage(
            SupabaseStorageConfig(
                url="https://project.supabase.co",
                service_role_key=key,
                bucket="sentinel-documents",
                prefix="documents",
                workspace="sentinel",
            ),
            transport=httpx.MockTransport(handler),
        )

    async def check_upload(self, key, bearer):
        async def handler(request):
            self.assertEqual(request.headers["apikey"], key)
            self.assertEqual(request.headers.get("authorization"), bearer)
            self.assertEqual(request.headers["content-length"], "9")
            self.assertEqual(request.headers["content-type"], "application/pdf")
            self.assertNotIn("transfer-encoding", request.headers)
            self.assertEqual(await request.aread(), b"pdf bytes")
            return httpx.Response(200, json={"Key": "ok"})

        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "test.pdf"
            path.write_bytes(b"pdf bytes")
            self.assertEqual(await self.store(key, handler).upload_file(path),
                             "documents/pending/sentinel/test.pdf")

    async def test_legacy_service_role(self):
        await self.check_upload("legacy-test-jwt", "Bearer legacy-test-jwt")

    async def test_modern_secret_key(self):
        await self.check_upload("sb_secret_test", None)

    def test_known_error_never_exposes_raw_response(self):
        for payload in (
            {"code": "NoSuchBucket", "message": "internal-sensitive-value"},
            {"error": "Bucket not found", "message": "internal-sensitive-value"},
        ):
            with self.assertRaises(SupabaseStorageError) as raised:
                SupabaseDocumentStorage._raise_for_status(
                    httpx.Response(400, json=payload), "upload"
                )
            self.assertIn("bucket not found", str(raised.exception))
            self.assertNotIn("internal-sensitive-value", str(raised.exception))

    def test_unknown_response_sanitized(self):
        with self.assertRaises(SupabaseStorageError) as raised:
            SupabaseDocumentStorage._raise_for_status(
                httpx.Response(400, text="internal-sensitive-value"), "upload"
            )
        self.assertNotIn("internal-sensitive-value", str(raised.exception))


if __name__ == "__main__":
    unittest.main()

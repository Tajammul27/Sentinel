import httpx
from datetime import datetime


class SentinelError(Exception):
    pass


class Sentinel:
    def __init__(
        self,
        api_key: str,
        base_url: str = "http://localhost:8001",
        timeout: float = 10.0
    ):
        self.base_url = base_url.rstrip("/")

        self.client = httpx.Client(
            base_url=self.base_url,
            headers={
                "X-API-Key": api_key
            },
            timeout=timeout
        )

    def _serialize(self, data):
        if isinstance(data, datetime):
            return data.isoformat()

        if isinstance(data, dict):
            return {
                key: self._serialize(value)
                for key, value in data.items()
            }

        if isinstance(data, list):
            return [self._serialize(item) for item in data]

        return data

    def _send(self, endpoint: str, payload: dict):
        try:
            response = self.client.post(
                endpoint,
                json=self._serialize(payload)
            )

            response.raise_for_status()

            return response.json()

        except httpx.HTTPStatusError as error:
            raise SentinelError(
                f"Sentinel API error: {error.response.status_code} "
                f"- {error.response.text}"
            ) from error

        except httpx.RequestError as error:
            raise SentinelError(
                f"Could not connect to Sentinel: {error}"
            ) from error

    def send_logs(self, logs: list[dict]):
        return self._send(
            "/ingest/logs",
            {"logs": logs}
        )

    def send_metrics(self, metrics: list[dict]):
        return self._send(
            "/ingest/metrics",
            {"metrics": metrics}
        )

    def send_traces(self, spans: list[dict]):
        return self._send(
            "/ingest/traces",
            {"spans": spans}
        )

    def close(self):
        self.client.close()

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()
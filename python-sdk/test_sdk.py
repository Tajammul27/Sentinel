import os
from datetime import datetime, timezone, timedelta

from sentinel_sdk import Sentinel, SentinelError


api_key = os.getenv("SENTINEL_API_KEY")

if not api_key:
    raise ValueError("SENTINEL_API_KEY environment variable is missing")


try:
    with Sentinel(api_key) as client:

        # Test logs
        print("Sending logs...")
        print(client.send_logs([
            {
                "level": "INFO",
                "message": "SDK integration test successful",
                "service_name": "sentinel-test"
            }
        ]))

        # Test metrics
        print("Sending metrics...")
        print(client.send_metrics([
            {
                "name": "cpu_usage",
                "value": 65.5,
                "unit": "percent",
                "service_name": "sentinel-test"
            }
        ]))

        # Test traces
        print("Sending traces...")

        start = datetime.now(timezone.utc)

        print(client.send_traces([
            {
                "trace_id": "sdk-test-trace-001",
                "span_id": "sdk-test-span-001",
                "parent_span_id": None,
                "name": "sdk_integration_test",
                "service_name": "sentinel-test",
                "start_time": start,
                "end_time": start + timedelta(milliseconds=100),
                "status": "OK"
            }
        ]))

    print("\nAll SDK ingestion tests passed!")

except SentinelError as error:
    print(f"\nSDK test failed: {error}")
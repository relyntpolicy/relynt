"""Relynt gateway client for AI agents."""

from __future__ import annotations

import asyncio
import time
from typing import Any, Optional, Union

import httpx

from .errors import (
    AuthenticationError,
    ApprovalTimeoutError,
    NetworkError,
    RelyntError,
    RequestError,
)
from .types import (
    ActionResult,
    ApprovalResult,
    ApprovalStatus,
    PollApprovalParams,
    RequestActionParams,
)

_DEFAULT_TIMEOUT_S = 30.0
_DEFAULT_POLL_INTERVAL_S = 3.0
_DEFAULT_POLL_TIMEOUT_S = 300.0


class RelyntClient:
    """Client for the Relynt authorization gateway.

    Supports both synchronous and async usage. For async, use the ``async_*``
    methods.

    Example::

        from relynt import RelyntClient

        client = RelyntClient(
            base_url="http://localhost:3001",
            agent_secret=os.environ["RELYNT_AGENT_SECRET"],
        )

        result = client.request_action(
            action="update_deal",
            resource="crm:deal:123",
            payload={"amount": 52000, "previous_amount": 50000},
        )

        print(result.decision)   # "allow" | "deny" | "pending_approval"
        print(result.receipt_id)
    """

    def __init__(
        self,
        base_url: str,
        agent_secret: str,
        *,
        timeout_s: float = _DEFAULT_TIMEOUT_S,
    ) -> None:
        if not base_url:
            raise RelyntError("base_url is required")
        if not agent_secret:
            raise RelyntError("agent_secret is required")

        self._base_url = base_url.rstrip("/")
        self._agent_secret = agent_secret
        self._timeout = httpx.Timeout(timeout_s)

    # ------------------------------------------------------------------
    # Synchronous API
    # ------------------------------------------------------------------

    def request_action(
        self,
        action: str,
        resource: str,
        payload: dict[str, Any],
        *,
        idempotency_key: Optional[str] = None,
        instance_id: Optional[str] = None,
    ) -> ActionResult:
        """Request authorization for an agent action (sync).

        Args:
            action: Operation string, e.g. ``"update_deal"``.
            resource: Resource identifier, e.g. ``"crm:deal:123"``.
            payload: Action payload dict.
            idempotency_key: Optional deduplication key.
            instance_id: Optional agent instance identifier.

        Returns:
            ActionResult with the policy decision and receipt info.

        Raises:
            AuthenticationError: Invalid credentials (401/403).
            RequestError: Bad request (4xx).
            NetworkError: Gateway unreachable.
        """
        body = self._build_request_body(
            action, resource, payload, idempotency_key, instance_id
        )
        headers = self._build_headers(idempotency_key)

        with httpx.Client(timeout=self._timeout) as client:
            try:
                resp = client.post(
                    f"{self._base_url}/v1/agent-tool-call",
                    json=body,
                    headers=headers,
                )
            except httpx.ConnectError as exc:
                raise NetworkError(
                    f"Failed to connect to {self._base_url}: {exc}"
                ) from exc
            except httpx.TimeoutException as exc:
                raise NetworkError(
                    f"Request timed out after {self._timeout.read}s"
                ) from exc

        return self._parse_action_response(resp)

    def poll_approval(
        self,
        approval_id: str,
        *,
        interval_ms: int = 3_000,
        timeout_ms: int = 300_000,
    ) -> ApprovalResult:
        """Poll an approval until it resolves or times out (sync).

        Args:
            approval_id: The approval ID from a ``pending_approval`` decision.
            interval_ms: Polling interval in milliseconds.
            timeout_ms: Maximum wait time in milliseconds.

        Returns:
            ApprovalResult with the final status.

        Raises:
            ApprovalTimeoutError: If the approval does not resolve in time.
        """
        deadline = time.monotonic() + timeout_ms / 1000
        interval_s = interval_ms / 1000

        with httpx.Client(timeout=self._timeout) as client:
            while time.monotonic() < deadline:
                try:
                    resp = client.get(
                        f"{self._base_url}/v1/approvals/{approval_id}",
                        headers={"Authorization": f"Bearer {self._agent_secret}"},
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        status: ApprovalStatus = data.get("status", "pending")
                        if status != "pending":
                            return ApprovalResult(
                                status=status,
                                decided_by=data.get("decided_by"),
                                decided_at=data.get("decided_at"),
                            )
                except (httpx.ConnectError, httpx.TimeoutException):
                    pass  # Retry on transient errors

                time.sleep(interval_s)

        raise ApprovalTimeoutError(approval_id, timeout_ms)

    # ------------------------------------------------------------------
    # Async API
    # ------------------------------------------------------------------

    async def async_request_action(
        self,
        action: str,
        resource: str,
        payload: dict[str, Any],
        *,
        idempotency_key: Optional[str] = None,
        instance_id: Optional[str] = None,
    ) -> ActionResult:
        """Request authorization for an agent action (async).

        Same as :meth:`request_action` but uses ``httpx.AsyncClient``.
        """
        body = self._build_request_body(
            action, resource, payload, idempotency_key, instance_id
        )
        headers = self._build_headers(idempotency_key)

        async with httpx.AsyncClient(timeout=self._timeout) as client:
            try:
                resp = await client.post(
                    f"{self._base_url}/v1/agent-tool-call",
                    json=body,
                    headers=headers,
                )
            except httpx.ConnectError as exc:
                raise NetworkError(
                    f"Failed to connect to {self._base_url}: {exc}"
                ) from exc
            except httpx.TimeoutException as exc:
                raise NetworkError(
                    f"Request timed out after {self._timeout.read}s"
                ) from exc

        return self._parse_action_response(resp)

    async def async_poll_approval(
        self,
        approval_id: str,
        *,
        interval_ms: int = 3_000,
        timeout_ms: int = 300_000,
    ) -> ApprovalResult:
        """Poll an approval until it resolves or times out (async).

        Same as :meth:`poll_approval` but uses ``asyncio.sleep``.
        """
        deadline = time.monotonic() + timeout_ms / 1000
        interval_s = interval_ms / 1000

        async with httpx.AsyncClient(timeout=self._timeout) as client:
            while time.monotonic() < deadline:
                try:
                    resp = await client.get(
                        f"{self._base_url}/v1/approvals/{approval_id}",
                        headers={"Authorization": f"Bearer {self._agent_secret}"},
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        status: ApprovalStatus = data.get("status", "pending")
                        if status != "pending":
                            return ApprovalResult(
                                status=status,
                                decided_by=data.get("decided_by"),
                                decided_at=data.get("decided_at"),
                            )
                except (httpx.ConnectError, httpx.TimeoutException):
                    pass

                await asyncio.sleep(interval_s)

        raise ApprovalTimeoutError(approval_id, timeout_ms)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _build_request_body(
        self,
        action: str,
        resource: str,
        payload: dict[str, Any],
        idempotency_key: Optional[str],
        instance_id: Optional[str],
    ) -> dict[str, Any]:
        body: dict[str, Any] = {
            "instance_id": instance_id or "sdk-default",
            "action": action,
            "resource": resource,
            "payload": payload,
        }
        if idempotency_key:
            body["idempotency_key"] = idempotency_key
        return body

    def _build_headers(
        self, idempotency_key: Optional[str]
    ) -> dict[str, str]:
        headers: dict[str, str] = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self._agent_secret}",
        }
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key
        return headers

    def _parse_action_response(self, resp: httpx.Response) -> ActionResult:
        try:
            data = resp.json()
        except Exception:
            raise RelyntError(
                f"Unexpected response from gateway: {resp.status_code}",
                status_code=resp.status_code,
            )

        if resp.is_success:
            return ActionResult(
                decision=data.get("decision", "deny"),
                receipt_id=data.get("receipt_id", ""),
                approval_id=data.get("approval_id"),
                tool_response=data.get("tool_response"),
                reason=data.get("reason"),
                risk_level=data.get("risk_level"),
                policy_version=data.get("policy_version"),
            )

        # Error response
        error_body = data.get("error", {})
        if isinstance(error_body, str):
            msg = error_body
            code = None
        elif isinstance(error_body, dict):
            msg = error_body.get("message", resp.reason_phrase or "Unknown error")
            code = error_body.get("code")
        else:
            msg = resp.reason_phrase or "Unknown error"
            code = None

        if resp.status_code in (401, 403):
            raise AuthenticationError(msg, status_code=resp.status_code, code=code)

        raise RequestError(msg, status_code=resp.status_code, code=code)

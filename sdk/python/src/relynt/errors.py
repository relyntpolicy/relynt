"""Error types for the Relynt SDK."""

from __future__ import annotations

from typing import Optional


class RelyntError(Exception):
    """Base error class for Relynt SDK errors."""

    def __init__(
        self,
        message: str,
        *,
        status_code: Optional[int] = None,
        code: Optional[str] = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code


class AuthenticationError(RelyntError):
    """Raised when agent credentials are invalid or missing (401/403)."""


class RequestError(RelyntError):
    """Raised when the request is rejected (4xx) for reasons other than auth."""


class ApprovalTimeoutError(RelyntError):
    """Raised when polling for an approval exceeds the timeout."""

    def __init__(self, approval_id: str, timeout_ms: int) -> None:
        super().__init__(
            f"Approval {approval_id} did not resolve within {timeout_ms}ms"
        )
        self.approval_id = approval_id
        self.timeout_ms = timeout_ms


class NetworkError(RelyntError):
    """Raised when a network or connection error occurs."""

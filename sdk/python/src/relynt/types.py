"""Type definitions for the Relynt SDK."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Literal, Optional

Decision = Literal["allow", "deny", "pending_approval"]
RiskLevel = Literal["low", "medium", "high"]
ApprovalStatus = Literal["pending", "approved", "denied", "expired"]


@dataclass
class RequestActionParams:
    """Parameters for requesting an action through the gateway."""

    action: str
    """Operation string, e.g. 'update_deal'."""

    resource: str
    """Resource identifier, e.g. 'crm:deal:123'."""

    payload: dict[str, Any]
    """Payload for the action."""

    idempotency_key: Optional[str] = None
    """Optional key to prevent duplicate processing."""

    instance_id: Optional[str] = None
    """Optional agent instance identifier."""


@dataclass
class ActionResult:
    """Response from the gateway after requesting an action."""

    decision: Decision
    """The policy decision."""

    receipt_id: str
    """Unique receipt ID for the audit trail."""

    approval_id: Optional[str] = None
    """Present when decision is 'pending_approval'."""

    tool_response: Optional[dict[str, Any]] = None
    """Tool/connector response when the action was executed."""

    reason: Optional[str] = None
    """Human-readable reason for the decision."""

    risk_level: Optional[RiskLevel] = None
    """Risk level assigned by the policy."""

    policy_version: Optional[str] = None
    """Policy version that evaluated the request."""


@dataclass
class PollApprovalParams:
    """Parameters for polling an approval."""

    approval_id: str
    """The approval ID returned from a pending_approval decision."""

    interval_ms: int = 3_000
    """Polling interval in milliseconds."""

    timeout_ms: int = 300_000
    """Total timeout in milliseconds (default: 5 min)."""


@dataclass
class ApprovalResult:
    """Result of polling an approval to completion."""

    status: ApprovalStatus
    """Final status of the approval."""

    decided_by: Optional[str] = None
    """Who made the decision (e.g. Slack user)."""

    decided_at: Optional[str] = None
    """When the decision was made (ISO 8601)."""

"""Startup safety checks and the API-docs switch (no heavy imports, so tests can load it alone).

Two things the app must not do by accident in production:

* Serve its own schema. FastAPI publishes /openapi.json, /docs and /redoc by default, which hands anyone the full route list
  (admin routes included) with every parameter and model. They stay off unless ENABLE_API_DOCS is set (local dev does).
* Sign session tokens with a placeholder secret. With JWT_SECRET unset, or still the value copied from .env.example, anyone could
  forge a session token. Outside development the app refuses to start; APP_ENV=development downgrades that to a loud warning.
"""
import logging

_TRUE = {"1", "true", "yes", "on"}
_DEVELOPMENT = {"development", "dev", "local"}

# The default in config.py, the value in .env.example, and nothing at all.
WEAK_JWT_SECRETS = frozenset({"", "change-me", "dev-jwt-secret-change-me"})
MIN_JWT_SECRET_LENGTH = 32

log = logging.getLogger(__name__)


def docs_enabled(env) -> bool:
    return str(env.get("ENABLE_API_DOCS", "")).strip().lower() in _TRUE


def docs_kwargs(enabled: bool) -> dict:
    """Keyword arguments for FastAPI(...): with the docs off there are no /openapi.json, /docs, /redoc or /docs/oauth2-redirect routes."""
    return {} if enabled else {"openapi_url": None, "docs_url": None, "redoc_url": None}


def is_development(env) -> bool:
    """Anything but an explicit development setting counts as production: forgetting to set it fails safe."""
    return str(env.get("APP_ENV", "production")).strip().lower() in _DEVELOPMENT


def jwt_secret_problem(secret) -> str | None:
    s = secret or ""
    if s.strip() in WEAK_JWT_SECRETS:
        return "JWT_SECRET is unset or still a placeholder"
    if len(s) < MIN_JWT_SECRET_LENGTH:
        return f"JWT_SECRET is shorter than {MIN_JWT_SECRET_LENGTH} characters"
    return None


def check_jwt_secret(env, secret) -> None:
    """Raise outside development when the session-signing secret is weak; warn in development. Never prints the secret."""
    problem = jwt_secret_problem(secret)
    if problem is None:
        return
    if is_development(env):
        log.warning("%s (allowed because APP_ENV=development). Never run production like this.", problem)
        return
    raise RuntimeError(
        f"{problem}: anyone could forge a login session. Set a real value, for example `openssl rand -hex 32`, in backend/.env. "
        "For local development only, set APP_ENV=development (./restart-containers.sh --dev does)."
    )

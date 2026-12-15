"""The API-docs switch and the JWT_SECRET start-up check (app/security_config.py). Run: cd backend && python -m unittest discover -s tests -v
Needs only fastapi (no database, no other service)."""
import logging
import re
import unittest
from pathlib import Path

from fastapi import FastAPI

from app.security_config import MIN_JWT_SECRET_LENGTH, WEAK_JWT_SECRETS, check_jwt_secret, docs_enabled, docs_kwargs, is_development, jwt_secret_problem

BACKEND = Path(__file__).resolve().parents[1]
STRONG = "a1b2c3d4" * 8  # 64 characters
DOC_PATHS = {"/openapi.json", "/docs", "/docs/oauth2-redirect", "/redoc"}


def paths(app):
    return {getattr(r, "path", None) for r in app.routes}


class ApiDocs(unittest.TestCase):
    def test_default_app_serves_the_schema_which_is_the_problem(self):
        self.assertTrue(DOC_PATHS <= paths(FastAPI()), "FastAPI's defaults: this is what was exposed")

    def test_docs_off_removes_every_schema_and_docs_route(self):
        app = FastAPI(**docs_kwargs(False))

        @app.get("/health")
        def health():
            return {"ok": True}

        self.assertEqual(paths(app) & DOC_PATHS, set())
        self.assertIn("/health", paths(app), "real routes are untouched")
        self.assertIsNone(app.openapi_url)

    def test_docs_on_keeps_them_for_local_development(self):
        self.assertTrue(DOC_PATHS <= paths(FastAPI(**docs_kwargs(True))))

    def test_only_an_explicit_setting_turns_them_on(self):
        for v in ("1", "true", "TRUE", " yes ", "on"):
            self.assertTrue(docs_enabled({"ENABLE_API_DOCS": v}), v)
        for v in ("", "0", "false", "no", "off", "2", "enable"):
            self.assertFalse(docs_enabled({"ENABLE_API_DOCS": v}), v)
        self.assertFalse(docs_enabled({}), "unset means off")

    def test_main_uses_it(self):
        src = (BACKEND / "app" / "main.py").read_text()
        self.assertRegex(src, r"app = FastAPI\([^)]*\*\*docs_kwargs\(docs_enabled\(os\.environ\)\)")
        self.assertLess(src.index("check_jwt_secret("), src.index("app = FastAPI("), "the secret is checked before the app is built")


class JwtSecret(unittest.TestCase):
    def test_placeholders_empty_and_short_values_are_problems(self):
        for s in ("", "   ", None, "change-me", "dev-jwt-secret-change-me", "x" * (MIN_JWT_SECRET_LENGTH - 1)):
            self.assertIsNotNone(jwt_secret_problem(s), repr(s))
        self.assertIn("change-me", WEAK_JWT_SECRETS)  # what .env.example ships
        self.assertIn("dev-jwt-secret-change-me", WEAK_JWT_SECRETS)  # config.py's default

    def test_a_real_secret_is_fine(self):
        self.assertIsNone(jwt_secret_problem(STRONG))
        self.assertIsNone(jwt_secret_problem("x" * MIN_JWT_SECRET_LENGTH))

    def test_production_refuses_to_start_without_printing_the_secret(self):
        for env in ({}, {"APP_ENV": "production"}, {"APP_ENV": ""}, {"APP_ENV": "prod"}, {"APP_ENV": "staging"}, {"APP_ENV": "devel"}):
            for secret in ("", "change-me", "dev-jwt-secret-change-me", "short-but-not-a-placeholder"):
                with self.assertRaises(RuntimeError, msg=f"{env} {secret!r}") as cm:
                    check_jwt_secret(env, secret)
                if secret:
                    self.assertNotIn(secret, str(cm.exception), "the value is never printed")
                self.assertIn("openssl rand -hex 32", str(cm.exception), "it says how to fix it")

    def test_unset_app_env_counts_as_production(self):
        self.assertFalse(is_development({}))
        self.assertFalse(is_development({"APP_ENV": ""}))
        with self.assertRaises(RuntimeError):
            check_jwt_secret({}, "change-me")

    def test_development_is_allowed_with_a_warning_and_only_when_explicit(self):
        for v in ("development", "DEV", " local "):
            self.assertTrue(is_development({"APP_ENV": v}), v)
            with self.assertLogs("app.security_config", level=logging.WARNING) as logs:
                check_jwt_secret({"APP_ENV": v}, "change-me")
            self.assertIn("APP_ENV=development", logs.output[0])
            self.assertNotIn("change-me", logs.output[0], "the value is never logged")

    def test_a_strong_secret_passes_everywhere_and_stays_quiet(self):
        for env in ({}, {"APP_ENV": "production"}, {"APP_ENV": "development"}):
            with self.assertNoLogs("app.security_config", level=logging.WARNING):
                check_jwt_secret(env, STRONG)


class Wiring(unittest.TestCase):
    def test_compose_defaults_the_api_to_production(self):
        text = (BACKEND / "docker-compose.yml").read_text()
        api = re.search(r"\n  api:\n(.*?)\n  worker:", text, re.S).group(1)
        self.assertIn("APP_ENV: ${APP_ENV:-production}", api)
        self.assertIn("ENABLE_API_DOCS: ${ENABLE_API_DOCS:-}", api)

    def test_only_the_dev_script_loosens_them(self):
        script = (BACKEND.parent / "restart-containers.sh").read_text()
        block = re.search(r'if \[ "\$DEV_MODE" = true \]; then\n  export APP_ENV[^\n]*\n  export ENABLE_API_DOCS[^\n]*\nfi', script)
        self.assertIsNotNone(block, "the dev flag sets both, together")
        fab = (BACKEND.parent / "deploy" / "fabfile.py").read_text()
        self.assertNotIn("APP_ENV", fab)
        self.assertIsNone(re.search(r"ENABLE_API_DOCS\s*[=:]", fab), "a server's deploy never turns the docs on")

    def test_env_example_ships_neither_set(self):
        text = (BACKEND / ".env.example").read_text()
        self.assertIsNone(re.search(r"^APP_ENV=\S", text, re.M))
        self.assertIsNone(re.search(r"^ENABLE_API_DOCS=\S", text, re.M))
        self.assertRegex(text, r"(?m)^JWT_SECRET=change-me$")  # a placeholder the check rejects, so copying it unedited cannot reach production


if __name__ == "__main__":
    unittest.main()

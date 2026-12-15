"""The API's nginx site refuses the schema and docs paths (deploy/fabfile.py, NGINX_CONF), as a second line behind the app's own switch."""
import re
import unittest
from pathlib import Path

FAB = Path(__file__).resolve().parents[2] / "deploy" / "fabfile.py"


def rendered_conf():
    src = FAB.read_text()
    m = re.search(r'NGINX_CONF = f""".*?"""\n', src, re.S)
    ns = {"APP_DOMAIN": "app.example.test", "API_DOMAIN": "api.example.test"}
    exec(m.group(0), ns)  # only the f-string: no fabric needed
    return ns["NGINX_CONF"]


class NginxDocsBlock(unittest.TestCase):
    def setUp(self):
        self.conf = rendered_conf()
        self.api = self.conf[self.conf.index("server_name api.example.test"):]
        m = re.search(r"location ~ (\S+) \{\s*return 404;\s*\}", self.api)
        self.assertIsNotNone(m, "the API server has a regex location that returns 404")
        self.pattern = re.compile(m.group(1))

    def test_schema_and_docs_paths_are_refused(self):
        for p in ("/openapi.json", "/docs", "/docs/", "/docs/oauth2-redirect", "/redoc", "/redoc/"):
            self.assertTrue(self.pattern.match(p), p)

    def test_real_api_paths_are_not_caught(self):
        for p in ("/health", "/api/convert_to_doc", "/api/documents/1", "/api/admin/stats", "/api/docs", "/docsfoo", "/documents", "/redocs", "/openapi.json.bak", "/x/openapi.json"):
            self.assertFalse(self.pattern.match(p), p)

    def test_it_comes_before_the_catch_all_proxy_and_the_app_site_is_untouched(self):
        self.assertLess(self.api.index("return 404;"), self.api.index("location / {"))
        app_site = self.conf[: self.conf.index("server_name api.example.test")]
        self.assertNotIn("return 404", app_site)

    def test_braces_balance_after_the_f_string(self):
        self.assertEqual(self.conf.count("{"), self.conf.count("}"))
        self.assertNotIn("{{", self.conf)


if __name__ == "__main__":
    unittest.main()

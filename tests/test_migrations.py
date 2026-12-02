import json
import os
import re
import subprocess
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "migrations"))
from convert_input import COMPANY, JOBS, POSTS, PROFILE, TARGETS, convert


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def documented_cases():
    guides = (
        ("from-harvestapi.md", (PROFILE, COMPANY, POSTS)),
        ("from-curious-coder-jobs.md", (JOBS, JOBS)),
    )
    for name, sources in guides:
        body = (ROOT / "migrations" / name).read_text(encoding="utf-8")
        blocks = [json.loads(match) for match in re.findall(r"^\x60{3}json\n(.+?)^\x60{3}$", body, re.M | re.S)]
        if len(blocks) != len(sources) * 2:
            raise AssertionError(f"Expected a before and after pair for each source in {name}")
        for index, source in enumerate(sources):
            yield source, blocks[index * 2], blocks[index * 2 + 1]


class ActorContracts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.contracts = read_json(ROOT / "tests" / "input-contracts.json")
        # Maintainers can validate directly against Actor checkout schemas.
        paths = json.loads(os.getenv("LINKEDIN_ACTOR_SCHEMAS", "{}"))
        cls.local_schemas = {actor: read_json(Path(path)) for actor, path in paths.items()}

    def check_value(self, rule, value):
        if value is None and rule.get("nullable"):
            return
        types = {"string": str, "integer": int, "boolean": bool, "array": list}
        if rule.get("type") in types:
            self.assertIs(type(value), types[rule["type"]])
        if "enum" in rule:
            self.assertIn(value, rule["enum"])
        if "minimum" in rule:
            self.assertGreaterEqual(value, rule["minimum"])
        if "maximum" in rule:
            self.assertLessEqual(value, rule["maximum"])
        if isinstance(value, list):
            for item in value:
                self.check_value(rule.get("items", {"type": "string"}), item)

    def check_input(self, actor, body):
        for schema in (self.contracts[actor], self.local_schemas.get(actor, self.contracts[actor])):
            self.assertTrue(set(schema.get("required", [])) <= body.keys())
            for key, value in body.items():
                self.assertIn(key, schema["properties"], f"{actor}: unexpected input key {key}")
                self.check_value(schema["properties"][key], value)

    def test_migration_guides_match_converters_and_schemas(self):
        all_keys = {actor: set() for actor in TARGETS.values()}
        for source, before, after in documented_cases():
            with self.subTest(source=source, keys=list(before)):
                out = convert(source, before)
                self.assertEqual(out, after)
                self.check_input(TARGETS[source], out)
                all_keys[TARGETS[source]].update(out)
        for actor, keys in all_keys.items():
            self.assertEqual(keys, set(self.contracts[actor]["properties"]), actor)

    def test_quickstart_and_workflow_actor_inputs(self):
        self.check_input(TARGETS[JOBS], read_json(ROOT / "examples" / "linkedin-jobs.json"))
        for file in sorted((ROOT / "n8n").glob("*.json")):
            workflow = read_json(file)
            self.assertFalse(workflow["active"])
            calls = 0
            for node in workflow["nodes"]:
                params = node["parameters"]
                slug = re.match(r"https://api\.apify\.com/v2/acts/(deepmine)~([\w-]+)/", params.get("url", ""))
                if slug:
                    calls += 1
                    self.check_input("/".join(slug.groups()), json.loads(params["jsonBody"]))
            self.assertEqual(calls, 2, file.name)

    def test_directory_keys_match_local_schemas_when_available(self):
        if not self.local_schemas:
            self.skipTest("Set LINKEDIN_ACTOR_SCHEMAS for the source checkout cross-check")
        body = (ROOT / "README.md").read_text(encoding="utf-8")
        rows = re.findall(r"\|\s+\[[^\]]+\]\(https://apify\.com/(deepmine/[\w-]+)/input-schema\)\s+\|[^|]+\|([^|]+)\|", body)
        self.assertGreaterEqual(len(rows), 18)
        for actor, columns in rows:
            if actor not in self.local_schemas:
                continue
            with self.subTest(actor=actor):
                fields = re.findall(r"\x60([A-Za-z]\w*)\x60", columns)
                self.assertTrue(fields)
                self.assertLessEqual(set(fields), self.local_schemas[actor]["properties"].keys())

    def test_prices_and_cost_limits_are_explicit_in_quickstarts(self):
        for example in ("linkedin_jobs.py", "linkedin-jobs.mjs"):
            source = (ROOT / "examples" / example).read_text(encoding="utf-8")
            self.assertIn("maxTotalChargeUsd=0.10", source)
            self.assertIn("limit=10", source)

    def test_supported_defaults(self):
        self.assertEqual(convert(PROFILE, {"urls": ["https://www.linkedin.com/in/satyanadella/"]}),
                         {"profileUrls": ["https://www.linkedin.com/in/satyanadella/"]})
        self.assertEqual(convert(JOBS, {"keywords": "analyst"}), {
            "keywords": "analyst", "postedWithin": "anyTime", "maxResults": 1000,
            "under10Applicants": False, "includeDetails": True, "includeCompanyDetails": True,
        })
        self.assertEqual(convert(POSTS, {"targetUrls": ["https://www.linkedin.com/in/satyanadella/"]}), {
            "profileUrls": ["https://www.linkedin.com/in/satyanadella/"],
            "maxPosts": 10, "postedLimit": "any", "includeReposts": True,
        })

    def test_rejects_unsupported_or_unbounded_inputs(self):
        cases = (
            (PROFILE, {"profileScraperMode": "Profile details + email search ($10 per 1k)", "queries": ["satyanadella"]}),
            (PROFILE, {"profileIds": ["opaque"]}),
            (PROFILE, {"urls": [{"url": "https://www.linkedin.com/in/satyanadella/"}]}),
            (PROFILE, {"urls": ["https://linkedin.com.example.com/in/person"]}),
            (COMPANY, {"companies": ["https://www.linkedin.com/in/satyanadella/"]}),
            (POSTS, {"targetUrls": ["https://www.linkedin.com/company/microsoft/"]}),
            (POSTS, {"targetUrls": ["https://www.linkedin.com/in/satyanadella/"], "scrapeComments": True}),
            (POSTS, {"targetUrls": ["https://www.linkedin.com/in/satyanadella/"], "maxPosts": 100001}),
            (JOBS, {"keywords": "data engineer", "distance": 0}),
            (JOBS, {"keywords": "data engineer", "limitPerSource": True}),
            (JOBS, {"keywords": "data engineer", "splitByLocation": True}),
            (JOBS, {"urls": ["https://www.linkedin.com/jobs/search/?keywords=Python&f_E=1"]}),
            (JOBS, {"urls": ["https://www.linkedin.com/jobs/search/?keywords=Python&keywords=Go"]}),
            (JOBS, {"urls": ["https://www.linkedin.com/jobs/search/?keywords=Python&f_TPR=r45"]}),
            (JOBS, {}),
            (JOBS, []),
        )
        for actor, body in cases:
            with self.subTest(actor=actor, body=body), self.assertRaises(ValueError):
                convert(actor, body)

    def test_cli_returns_only_json_on_success(self):
        converter = ROOT / "migrations" / "convert_input.py"
        result = subprocess.run(
            [sys.executable, converter, PROFILE, "-"],
            input='{"queries":["satyanadella"]}', text=True, capture_output=True, check=True,
        )
        self.assertEqual(json.loads(result.stdout), {"profileUrls": ["satyanadella"]})
        self.assertEqual(result.stderr, "")


if __name__ == "__main__":
    unittest.main()

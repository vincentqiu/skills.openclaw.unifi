import { readFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

type TestCase = {
  name: string;
  suite: string;
  status: "pass" | "fail" | "skip";
  message?: string;
};

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][\w:.-]*)="([^"]*)"/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(raw))) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function parseJUnit(xml: string): TestCase[] {
  const cases: TestCase[] = [];
  const re =
    /<testcase\b([^>]*)>([\s\S]*?)<\/testcase>|<testcase\b([^>]*)\/>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml))) {
    const attrs = parseAttrs(match[1] || match[3] || "");
    const body = match[2] || "";
    const name = attrs.name || "(unnamed)";
    const suite = attrs.classname || attrs.file || "(unknown suite)";

    if (/<skipped\b/.test(body)) {
      cases.push({ name, suite, status: "skip" });
      continue;
    }
    const failureMatch = body.match(
      /<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>/
    );
    if (failureMatch) {
      const failureAttrs = parseAttrs(failureMatch[2] || "");
      const message =
        failureAttrs.message ||
        failureMatch[3]?.trim() ||
        "unknown failure";
      cases.push({ name, suite, status: "fail", message });
      continue;
    }
    cases.push({ name, suite, status: "pass" });
  }
  return cases;
}

function formatCase(testCase: TestCase): string {
  if (testCase.status === "fail" && testCase.message) {
    return `${testCase.suite} > ${testCase.name} - ${testCase.message}`;
  }
  return `${testCase.suite} > ${testCase.name}`;
}

async function main() {
  const args = process.argv.slice(2);
  const reportPath = join(
    tmpdir(),
    `bun-junit-${Date.now()}-${Math.random().toString(16).slice(2)}.xml`
  );

  const proc = Bun.spawn(
    ["bun", "test", "--reporter=junit", "--reporter-outfile", reportPath, ...args],
    {
      stdout: "pipe",
      stderr: "pipe",
    }
  );

  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);

  let cases: TestCase[] = [];
  try {
    const xml = await readFile(reportPath, "utf8");
    cases = parseJUnit(xml);
  } catch {
    // Fall back to raw output if report missing or invalid.
  } finally {
    await unlink(reportPath).catch(() => undefined);
  }

  if (!cases.length) {
    const combined = `${stdout}${stderr}`.trim();
    console.log("Test Results");
    if (combined) {
      console.log(combined);
    } else {
      console.log("No test output captured.");
    }
    process.exit(exitCode);
  }

  const passed = cases.filter((c) => c.status === "pass");
  const failed = cases.filter((c) => c.status === "fail");
  const skipped = cases.filter((c) => c.status === "skip");

  console.log("Test Results");
  console.log(`PASS ${passed.length}`);
  for (const testCase of passed) {
    console.log(`- ${formatCase(testCase)}`);
  }
  console.log(`FAIL ${failed.length}`);
  for (const testCase of failed) {
    console.log(`- ${formatCase(testCase)}`);
  }
  console.log(`SKIP ${skipped.length}`);
  for (const testCase of skipped) {
    console.log(`- ${formatCase(testCase)}`);
  }
  console.log(`TOTAL ${cases.length}`);

  process.exit(exitCode);
}

await main();

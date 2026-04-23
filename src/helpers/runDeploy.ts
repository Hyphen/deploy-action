import * as core from '@actions/core';
import { getExecOutput } from '@actions/exec';
import getCLIName from './getCliName';

interface DeployOutput {
  deploymentId: string;
  runId: string;
  deploymentUrl: string;
  status: string;
  reason?: string;
}

export default async function runDeploy(
  args: string[],
  workspace: string
): Promise<void> {
  const toolName = getCLIName();
  const result = await getExecOutput(toolName, args, {
    cwd: workspace,
    ignoreReturnCode: true
  });

  const output = parseDeployOutput(result.stdout);
  if (output) {
    core.setOutput('deployment-id', output.deploymentId ?? '');
    core.setOutput('run-id', output.runId ?? '');
    core.setOutput('deployment-url', output.deploymentUrl ?? '');
    core.setOutput('status', output.status ?? '');
    core.setOutput('reason', output.reason ?? '');
  }

  if (result.exitCode !== 0) {
    throw new Error(
      `${toolName} ${args.join(' ')} failed with code: ${result.exitCode}`
    );
  }
}

// hx deploy --output json emits a JSON object at the end of stdout. It may be
// single-line or pretty-printed across multiple lines, and may be preceded by
// non-JSON output (e.g. the CLI auto-updater). We walk lines from the bottom
// looking for one that begins with '{' and try to JSON.parse from there to
// the end of stdout.
function parseDeployOutput(stdout: string): DeployOutput | null {
  const lines = stdout.split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].trimStart().startsWith('{')) {
      try {
        return JSON.parse(lines.slice(i).join('\n')) as DeployOutput;
      } catch {
        continue;
      }
    }
  }
  return null;
}

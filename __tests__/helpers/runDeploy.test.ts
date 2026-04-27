/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';
import * as core from '@actions/core';
import { getExecOutput } from '@actions/exec';
import runDeploy from '../../src/helpers/runDeploy';
import getCLIName from '../../src/helpers/getCliName';

jest.mock('@actions/core');
jest.mock('@actions/exec');
jest.mock('../../src/helpers/getCliName');

const summaryFake = {
  addHeading: jest.fn().mockReturnThis(),
  addRaw: jest.fn().mockReturnThis(),
  addLink: jest.fn().mockReturnThis(),
  write: jest.fn().mockResolvedValue(undefined as never)
};

describe('runDeploy', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (core as any).summary = summaryFake;
  });

  it('invokes the CLI with the given args and cwd', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        '{"deploymentId":"depl_x","runId":"drun_y","deploymentUrl":"https://app.hyphen.ai/o/deploy/depl_x/runs/drun_y","status":"succeeded"}\n',
      stderr: ''
    });

    await runDeploy(['deploy', '--env', 'production'], '/the/workspace');

    expect(getExecOutput).toHaveBeenCalledWith(
      'hx',
      ['deploy', '--env', 'production'],
      { cwd: '/the/workspace', ignoreReturnCode: true }
    );
  });

  it('uses hx.exe when on Windows', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx.exe');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        '{"deploymentId":"depl_x","runId":"drun_y","deploymentUrl":"u","status":"succeeded"}',
      stderr: ''
    });

    await runDeploy(['deploy'], '/the/workspace');

    expect(getExecOutput).toHaveBeenCalledWith('hx.exe', ['deploy'], {
      cwd: '/the/workspace',
      ignoreReturnCode: true
    });
  });

  it('sets deployment-id, run-id, deployment-url, status, and reason outputs from the stdout JSON', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        '{"deploymentId":"depl_the_id","runId":"drun_the_run","deploymentUrl":"https://app.hyphen.ai/org_x/deploy/depl_the_id/runs/drun_the_run","status":"succeeded"}\n',
      stderr: ''
    });

    await runDeploy(['deploy'], '/the/workspace');

    expect(core.setOutput).toHaveBeenCalledWith('deployment-id', 'depl_the_id');
    expect(core.setOutput).toHaveBeenCalledWith('run-id', 'drun_the_run');
    expect(core.setOutput).toHaveBeenCalledWith(
      'deployment-url',
      'https://app.hyphen.ai/org_x/deploy/depl_the_id/runs/drun_the_run'
    );
    expect(core.setOutput).toHaveBeenCalledWith('status', 'succeeded');
    expect(core.setOutput).toHaveBeenCalledWith('reason', '');
  });

  it('surfaces the reason field when the CLI reports a failure', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 1,
      stdout:
        '{"deploymentId":"depl_the_id","status":"failed","reason":"the fake error"}\n',
      stderr: ''
    });

    await expect(runDeploy(['deploy'], '/the/workspace')).rejects.toThrow();

    expect(core.setOutput).toHaveBeenCalledWith('status', 'failed');
    expect(core.setOutput).toHaveBeenCalledWith('reason', 'the fake error');
  });

  it('parses multi-line pretty-printed JSON output', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        '{\n  "deploymentId": "depl_the_id",\n  "runId": "drun_the_run",\n  "deploymentUrl": "u",\n  "status": "succeeded"\n}\n',
      stderr: ''
    });

    await runDeploy(['deploy'], '/the/workspace');

    expect(core.setOutput).toHaveBeenCalledWith('deployment-id', 'depl_the_id');
    expect(core.setOutput).toHaveBeenCalledWith('run-id', 'drun_the_run');
    expect(core.setOutput).toHaveBeenCalledWith('deployment-url', 'u');
    expect(core.setOutput).toHaveBeenCalledWith('status', 'succeeded');
  });

  it('parses multi-line pretty-printed JSON when preceded by non-JSON lines', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        'Checking for updates...\nNew version available\n{\n  "deploymentId": "depl_the_id",\n  "runId": "drun_the_run",\n  "deploymentUrl": "u",\n  "status": "succeeded"\n}\n',
      stderr: ''
    });

    await runDeploy(['deploy'], '/the/workspace');

    expect(core.setOutput).toHaveBeenCalledWith('deployment-id', 'depl_the_id');
  });

  it('parses the JSON from the last valid JSON line when other output precedes it', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        'Checking for updates...\nNew version available\n{"deploymentId":"depl_the_id","runId":"drun_the_run","deploymentUrl":"u","status":"succeeded"}\n',
      stderr: ''
    });

    await runDeploy(['deploy'], '/the/workspace');

    expect(core.setOutput).toHaveBeenCalledWith('deployment-id', 'depl_the_id');
  });

  it('does not set outputs when stdout contains no JSON object', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 1,
      stdout: 'some non-json error output\n',
      stderr: 'failure'
    });

    await expect(runDeploy(['deploy'], '/the/workspace')).rejects.toThrow(
      'hx deploy failed with code: 1'
    );

    expect(core.setOutput).not.toHaveBeenCalled();
  });

  it('throws when the CLI exits non-zero', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 1,
      stdout:
        '{"deploymentId":"depl_the_id","runId":"drun_the_run","deploymentUrl":"u","status":"failed"}\n',
      stderr: ''
    });

    await expect(runDeploy(['deploy'], '/the/workspace')).rejects.toThrow(
      'hx deploy failed with code: 1'
    );
  });

  it('writes the deployment status, reason, and dashboard link to the step summary', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 1,
      stdout:
        '{"deploymentId":"depl_the_id","runId":"drun_the_run","deploymentUrl":"https://app.hyphen.ai/the/url","status":"failed","reason":"the fake error"}\n',
      stderr: ''
    });

    await expect(runDeploy(['deploy'], '/the/workspace')).rejects.toThrow();

    expect(summaryFake.addHeading).toHaveBeenCalledWith('Hyphen Deployment');
    expect(summaryFake.addRaw).toHaveBeenCalledWith('Status: **failed**', true);
    expect(summaryFake.addRaw).toHaveBeenCalledWith(
      'Reason: the fake error',
      true
    );
    expect(summaryFake.addLink).toHaveBeenCalledWith(
      'View deployment in Hyphen dashboard',
      'https://app.hyphen.ai/the/url'
    );
    expect(summaryFake.write).toHaveBeenCalled();
  });

  it('omits the reason line in the step summary when reason is empty', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 0,
      stdout:
        '{"deploymentId":"depl_x","runId":"drun_y","deploymentUrl":"u","status":"succeeded"}\n',
      stderr: ''
    });

    await runDeploy(['deploy'], '/the/workspace');

    expect(summaryFake.addRaw).toHaveBeenCalledWith(
      'Status: **succeeded**',
      true
    );
    expect(summaryFake.addRaw).not.toHaveBeenCalledWith(
      expect.stringContaining('Reason:'),
      expect.anything()
    );
  });

  it('still sets outputs before throwing on non-zero exit so failure status is surfaced', async () => {
    (getCLIName as jest.Mock).mockReturnValue('hx');
    (getExecOutput as any).mockResolvedValue({
      exitCode: 1,
      stdout:
        '{"deploymentId":"depl_the_id","runId":"drun_the_run","deploymentUrl":"u","status":"failed"}\n',
      stderr: ''
    });

    await expect(runDeploy(['deploy'], '/the/workspace')).rejects.toThrow();

    expect(core.setOutput).toHaveBeenCalledWith('status', 'failed');
  });
});

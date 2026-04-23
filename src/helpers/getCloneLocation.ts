import * as core from '@actions/core';

export default function getCloneLocation(): string {
  const path = core.getInput('path');
  return path !== ''
    ? path
    : (process.env['GITHUB_WORKSPACE'] ?? process.cwd());
}

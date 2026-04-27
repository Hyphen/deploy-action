import * as core from '@actions/core';

export interface DeployInputs {
  deploymentId: string;
  environment: string;
  project: string;
  organization: string;
  apps: string;
  noBuild: boolean;
  dockerfile: string;
  preview: string;
  prefix: string;
  verbose: boolean;
}

export default function getAndValidateInputs(): DeployInputs {
  return {
    deploymentId: core.getInput('deploymentId'),
    environment: core.getInput('environment'),
    project: core.getInput('project'),
    organization: core.getInput('organization'),
    apps: core.getInput('apps'),
    noBuild: core.getBooleanInput('noBuild'),
    dockerfile: core.getInput('dockerfile'),
    preview: core.getInput('preview'),
    prefix: core.getInput('prefix'),
    verbose: core.getBooleanInput('verbose')
  };
}

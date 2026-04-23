import * as core from '@actions/core';
import getAndValidateInputs from './helpers/getAndValidateInputs';
import checkForCLI from './helpers/checkForCli';
import getCloneLocation from './helpers/getCloneLocation';
import setupMetadataFiles from './helpers/setupMetadataFiles';
import buildDeployArgs from './helpers/buildDeployArgs';
import runDeploy from './helpers/runDeploy';

export async function run(): Promise<void> {
  try {
    const inputs = getAndValidateInputs();

    checkForCLI();

    const workspace = getCloneLocation();

    await setupMetadataFiles(workspace);

    const args = buildDeployArgs(inputs);

    await runDeploy(args, workspace);
  } catch (error) {
    if (error instanceof Error) core.setFailed(error.message);
    return;
  }
}

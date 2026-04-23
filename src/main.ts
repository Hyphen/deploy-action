import * as core from '@actions/core';
import getAndValidateInputs from './helpers/getAndValidateInputs';
import checkForCLI from './helpers/checkForCli';
import getCloneLocation from './helpers/getCloneLocation';
import buildDeployArgs from './helpers/buildDeployArgs';
import runDeploy from './helpers/runDeploy';

/**
 * The main function for the action.
 * @returns {Promise<void>} Resolves when the action is complete.
 */
export async function run(): Promise<void> {
  try {
    const inputs = getAndValidateInputs();

    checkForCLI();

    const workspace = getCloneLocation();

    const args = buildDeployArgs(inputs);

    await runDeploy(args, workspace);
  } catch (error) {
    if (error instanceof Error) core.setFailed(error.message);
    return;
  }
}

import * as core from '@actions/core';
import getAndValidateInputs from '../src/helpers/getAndValidateInputs';
import checkForCLI from '../src/helpers/checkForCli';
import getCloneLocation from '../src/helpers/getCloneLocation';
import setupMetadataFiles from '../src/helpers/setupMetadataFiles';
import buildDeployArgs from '../src/helpers/buildDeployArgs';
import runDeploy from '../src/helpers/runDeploy';
import { run } from '../src/main';

jest.mock('@actions/core');
jest.mock('../src/helpers/getAndValidateInputs');
jest.mock('../src/helpers/checkForCli');
jest.mock('../src/helpers/getCloneLocation');
jest.mock('../src/helpers/setupMetadataFiles');
jest.mock('../src/helpers/buildDeployArgs');
jest.mock('../src/helpers/runDeploy');

describe('run', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('orchestrates inputs, CLI check, metadata, arg building, and deploy', async () => {
    const theInputs = {
      deploymentId: 'depl_the_id',
      environment: 'production',
      project: '',
      organization: '',
      apps: '',
      noBuild: false,
      dockerfile: '',
      preview: '',
      prefix: '',
      verbose: false
    };
    (getAndValidateInputs as jest.Mock).mockReturnValue(theInputs);
    (getCloneLocation as jest.Mock).mockReturnValue('/the/workspace');
    (buildDeployArgs as jest.Mock).mockReturnValue(['deploy', 'depl_the_id']);

    await run();

    expect(getAndValidateInputs).toHaveBeenCalled();
    expect(checkForCLI).toHaveBeenCalled();
    expect(getCloneLocation).toHaveBeenCalled();
    expect(setupMetadataFiles).toHaveBeenCalledWith('/the/workspace');
    expect(buildDeployArgs).toHaveBeenCalledWith(theInputs);
    expect(runDeploy).toHaveBeenCalledWith(
      ['deploy', 'depl_the_id'],
      '/the/workspace'
    );
    expect(core.setFailed).not.toHaveBeenCalled();
  });

  it('fails the workflow when an error is thrown', async () => {
    (getAndValidateInputs as jest.Mock).mockImplementation(() => {
      throw new Error('the fake error');
    });

    await run();

    expect(core.setFailed).toHaveBeenCalledWith('the fake error');
  });
});

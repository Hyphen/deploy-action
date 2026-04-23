import getAndValidateInputs from '../../src/helpers/getAndValidateInputs';
import * as core from '@actions/core';

jest.mock('@actions/core');

describe('getAndValidateInputs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('reads all string inputs and coerces booleans', () => {
    (core.getInput as jest.Mock).mockImplementation((name: string) => {
      switch (name) {
        case 'deploymentId':
          return 'depl_the_id';
        case 'environment':
          return 'production';
        case 'project':
          return 'proj_the_project';
        case 'organization':
          return 'org_the_org';
        case 'apps':
          return 'app1,app2:latest';
        case 'dockerfile':
          return './Dockerfile';
        case 'preview':
          return 'the-preview';
        case 'prefix':
          return 'feat-x';
        default:
          return '';
      }
    });
    (core.getBooleanInput as jest.Mock).mockImplementation((name: string) => {
      switch (name) {
        case 'noBuild':
          return true;
        case 'verbose':
          return true;
        default:
          return false;
      }
    });

    const result = getAndValidateInputs();

    expect(result).toEqual({
      deploymentId: 'depl_the_id',
      environment: 'production',
      project: 'proj_the_project',
      organization: 'org_the_org',
      apps: 'app1,app2:latest',
      noBuild: true,
      dockerfile: './Dockerfile',
      preview: 'the-preview',
      prefix: 'feat-x',
      verbose: true
    });
  });

  it('returns empty strings and false booleans when nothing is set', () => {
    (core.getInput as jest.Mock).mockReturnValue('');
    (core.getBooleanInput as jest.Mock).mockReturnValue(false);

    const result = getAndValidateInputs();

    expect(result).toEqual({
      deploymentId: '',
      environment: '',
      project: '',
      organization: '',
      apps: '',
      noBuild: false,
      dockerfile: '',
      preview: '',
      prefix: '',
      verbose: false
    });
  });
});

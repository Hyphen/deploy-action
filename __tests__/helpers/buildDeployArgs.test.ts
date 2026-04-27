import buildDeployArgs from '../../src/helpers/buildDeployArgs';
import { DeployInputs } from '../../src/helpers/getAndValidateInputs';

function emptyInputs(): DeployInputs {
  return {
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
  };
}

describe('buildDeployArgs', () => {
  it('always starts with the deploy subcommand and ends with --output json and -y', () => {
    const args = buildDeployArgs(emptyInputs());

    expect(args[0]).toBe('deploy');
    expect(args).toContain('--output');
    expect(args[args.indexOf('--output') + 1]).toBe('json');
    expect(args).toContain('-y');
  });

  it('omits optional flags when their inputs are empty', () => {
    const args = buildDeployArgs(emptyInputs());

    expect(args).toEqual(['deploy', '--output', 'json', '-y']);
  });

  it('appends deploymentId as a positional argument when set', () => {
    const args = buildDeployArgs({
      ...emptyInputs(),
      deploymentId: 'depl_the_id'
    });

    expect(args).toEqual(['deploy', 'depl_the_id', '--output', 'json', '-y']);
  });

  it('passes --env when environment is set', () => {
    const args = buildDeployArgs({
      ...emptyInputs(),
      environment: 'production'
    });

    expect(args).toContain('--env');
    expect(args[args.indexOf('--env') + 1]).toBe('production');
  });

  it('passes --project when project is set', () => {
    const args = buildDeployArgs({
      ...emptyInputs(),
      project: 'proj_the_project'
    });

    expect(args).toContain('--project');
    expect(args[args.indexOf('--project') + 1]).toBe('proj_the_project');
  });

  it('passes -o when organization is set', () => {
    const args = buildDeployArgs({
      ...emptyInputs(),
      organization: 'org_the_org'
    });

    expect(args).toContain('-o');
    expect(args[args.indexOf('-o') + 1]).toBe('org_the_org');
  });

  it('passes --apps when apps is set', () => {
    const args = buildDeployArgs({
      ...emptyInputs(),
      apps: 'app1,app2:latest'
    });

    expect(args).toContain('--apps');
    expect(args[args.indexOf('--apps') + 1]).toBe('app1,app2:latest');
  });

  it('passes --dockerfile when dockerfile is set', () => {
    const args = buildDeployArgs({
      ...emptyInputs(),
      dockerfile: './Dockerfile'
    });

    expect(args).toContain('--dockerfile');
    expect(args[args.indexOf('--dockerfile') + 1]).toBe('./Dockerfile');
  });

  it('passes --preview when preview is set', () => {
    const args = buildDeployArgs({ ...emptyInputs(), preview: 'the-preview' });

    expect(args).toContain('--preview');
    expect(args[args.indexOf('--preview') + 1]).toBe('the-preview');
  });

  it('passes --prefix when prefix is set', () => {
    const args = buildDeployArgs({ ...emptyInputs(), prefix: 'feat-x' });

    expect(args).toContain('--prefix');
    expect(args[args.indexOf('--prefix') + 1]).toBe('feat-x');
  });

  it('appends --no-build only when noBuild is true', () => {
    expect(buildDeployArgs({ ...emptyInputs(), noBuild: true })).toContain(
      '--no-build'
    );
    expect(buildDeployArgs({ ...emptyInputs(), noBuild: false })).not.toContain(
      '--no-build'
    );
  });

  it('appends --verbose only when verbose is true', () => {
    expect(buildDeployArgs({ ...emptyInputs(), verbose: true })).toContain(
      '--verbose'
    );
    expect(buildDeployArgs({ ...emptyInputs(), verbose: false })).not.toContain(
      '--verbose'
    );
  });

  it('builds the full argv when every input is set', () => {
    const args = buildDeployArgs({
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

    expect(args).toEqual([
      'deploy',
      'depl_the_id',
      '--env',
      'production',
      '--project',
      'proj_the_project',
      '-o',
      'org_the_org',
      '--apps',
      'app1,app2:latest',
      '--dockerfile',
      './Dockerfile',
      '--preview',
      'the-preview',
      '--prefix',
      'feat-x',
      '--no-build',
      '--verbose',
      '--output',
      'json',
      '-y'
    ]);
  });
});

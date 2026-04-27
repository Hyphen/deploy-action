import { HX_OUTPUT_FORMAT } from '../constants';
import { DeployInputs } from './getAndValidateInputs';

export default function buildDeployArgs(inputs: DeployInputs): string[] {
  const args: string[] = ['deploy'];

  if (inputs.deploymentId) {
    args.push(inputs.deploymentId);
  }

  if (inputs.environment) {
    args.push('--env', inputs.environment);
  }
  if (inputs.project) {
    args.push('--project', inputs.project);
  }
  if (inputs.organization) {
    args.push('-o', inputs.organization);
  }
  if (inputs.apps) {
    args.push('--apps', inputs.apps);
  }
  if (inputs.dockerfile) {
    args.push('--dockerfile', inputs.dockerfile);
  }
  if (inputs.preview) {
    args.push('--preview', inputs.preview);
  }
  if (inputs.prefix) {
    args.push('--prefix', inputs.prefix);
  }
  if (inputs.noBuild) {
    args.push('--no-build');
  }
  if (inputs.verbose) {
    args.push('--verbose');
  }

  args.push('--output', HX_OUTPUT_FORMAT);
  args.push('-y');

  return args;
}

import path from 'path';
import fs from 'fs/promises';
import getCloneLocation from './getCloneLocation';

export default async function setupMetadataFiles(
  workspace: string
): Promise<void> {
  // We rely on `.hx` at the repo root to provide project / app / organization
  // IDs to the CLI, mirroring the convention established by env-action.
  //
  // Rationale for mirroring env-action:
  //  - Consistent UX across Hyphen actions. Users who already commit `.hx`
  //    for env-action don't need to duplicate IDs as action inputs here.
  //  - Explicit action inputs (`project`, `organization`) still override the
  //    file-based values because the CLI honors flags before config.
  //
  // Tradeoffs:
  //  - Implicit file dependency: if a user doesn't realize `.hx` is being
  //    read, a stale file can silently target the wrong project / org.
  //  - Couples this action to a repo layout owned by env-action's convention.
  //
  // Alternatives considered (not taken, for now):
  //  - Require all IDs via action inputs. Rejected: duplicates repo config
  //    and breaks parity with env-action.
  //  - Only read `.hx` when inputs are missing. Reasonable but divergent from
  //    env-action; revisit if users report confusion.
  //
  // Unlike env-action, `hx deploy` needs the full repo context (Dockerfile,
  // build context, etc.), so we always invoke the CLI from the clone
  // location. `.hx` is therefore already present in the workspace, and the
  // copy below is a no-op in the common path. It's kept for the rare case
  // where a caller passes a workspace distinct from the clone location.
  const cloneLocation = getCloneLocation();
  if (path.resolve(cloneLocation) === path.resolve(workspace)) {
    return;
  }

  await fs.cp(path.join(cloneLocation, '.hx'), path.join(workspace, '.hx'), {
    recursive: true
  });
}

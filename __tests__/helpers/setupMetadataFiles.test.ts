/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';
import fs from 'fs/promises';
import path from 'path';
import setupMetadataFiles from '../../src/helpers/setupMetadataFiles';
import getCloneLocation from '../../src/helpers/getCloneLocation';

jest.mock('fs/promises');
jest.mock('../../src/helpers/getCloneLocation');

describe('setupMetadataFiles', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does not copy when the workspace equals the clone location', async () => {
    (getCloneLocation as jest.Mock).mockReturnValue('/the/repo');

    await setupMetadataFiles('/the/repo');

    expect(fs.cp).not.toHaveBeenCalled();
  });

  it('copies .hx into the workspace when the workspace differs from the clone location', async () => {
    (getCloneLocation as jest.Mock).mockReturnValue('/the/repo');

    await setupMetadataFiles('/a/workspace');

    expect(fs.cp).toHaveBeenCalledWith(
      path.join('/the/repo', '.hx'),
      path.join('/a/workspace', '.hx'),
      { recursive: true }
    );
  });
});

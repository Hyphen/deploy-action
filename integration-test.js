if (!process.env.DEPLOYMENT_ID) throw 'deployment-id output was not set!';

if (!process.env.RUN_ID) throw 'run-id output was not set!';

if (!process.env.DEPLOYMENT_URL) throw 'deployment-url output was not set!';

if (process.env.STATUS !== 'succeeded')
  throw `Expected status=succeeded, got ${process.env.STATUS}!`;

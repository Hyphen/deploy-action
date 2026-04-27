# Contributing

When contributing to this repository, please first discuss the change you wish
to make via issue, email, or any other method with the owners of this repository
before making a change.

Please note we have a [Code of Conduct](CODE_OF_CONDUCT.md), please follow it in
all your interactions with the project.

We release new versions of this project (maintenance/features) on a monthly
cadence so please be aware that some items will not get released right away.

## Pull Request Process

You can contribute changes to this repository by opening a pull request:

1. After forking this repository to your Git account, make the proposed changes
   on your forked branch.
1. Run tests and linting locally `npm install && npm test && npm run lint` to
   ensure that your changes do not break any existing functionality.
1. If you've changed anything in `src/`, regenerate the bundled output with
   `npm run bundle` and commit the updated `dist/` directory.
1. Commit your changes and push them to your forked repository.
1. Navigate to the main `deploy-action` repository and select the _Pull
   Requests_ tab.
1. Click the _New pull request_ button, then select the option "Compare across
   forks".
1. Leave the base branch set to main. Set the compare branch to your forked
   branch, and open the pull request.
1. Once your pull request is created, ensure that all checks have passed and
   that your branch has no conflicts with the base branch. If there are any
   issues, resolve these changes in your local repository, and then commit and
   push them to Git.
1. Similarly, respond to any reviewer comments or requests for changes by making
   edits to your local repository and pushing them to Git.
1. Once the pull request has been reviewed, those with write access to the
   branch will be able to merge your changes into the `deploy-action`
   repository.

If you need more information on the steps to create a pull request, you can find
a detailed walkthrough in the
[GitHub documentation](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request-from-a-fork)

## Releasing

CI covers unit tests, formatting, linting, and the bundled `dist/` check, but it
does not exercise the action against a real Hyphen deployment. Before tagging a
new release, a maintainer with access to a Hyphen project should run the action
end-to-end in a downstream workflow and confirm the deployment outputs are set
correctly.

## Code of Conduct

Please refer to our [Code of Conduct](CODE_OF_CONDUCT.md) readme for how to
contribute to this open source project and work within the community.

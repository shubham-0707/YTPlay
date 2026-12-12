# Publishing a GitHub release

Open **Actions → Create GitHub Release → Run workflow**. Select the `main` branch, choose **patch**, **minor**, or **major**, then run it. Do not edit the versions or push a tag yourself. From `3.1.0`, those choices produce `3.1.1`, `3.2.0`, or `4.0.0` respectively.

The workflow collects every commit reachable from the selected main HEAD since the most recently published stable GitHub release (including direct commits), and adds a full diff link. The automatic bump commit is not listed. For the first release, the known 3.0.3 extension build is the baseline. Optional highlights go in `releases/v<version>.md` before dispatch.

After tests and packaging pass, the workflow pushes the version bump to `main` and its `v<version>` tag together. If `main` moved or the tag already exists, it will not overwrite either. Branch and tag rules must allow these writes by the workflow token. The publish job attaches the tested extension ZIP to the GitHub release. If only that job fails, inspect the Releases page for a partial draft, then use **Re-run failed jobs** rather than dispatching another bump.

Pushes to `main` still only build a ZIP. Neither workflow submits anything to the Chrome Web Store.

const core = require('@actions/core');
const exec = require('@actions/exec');
const github = require('@actions/github');
const {setOutput} = require("@actions/core");

const BRANCH_NAME_PATTERN = /^[A-Za-z0-9_.\/-]+$/;

async function run() {
    core.info("I am a custom JS action");
    const baseBranch = core.getInput('base-branch');
    const targetBranch = core.getInput('target-branch');
    const workingDir = core.getInput('working-directory');
    const ghToken = core.getInput('gh-token');
    const debug = core.getBooleanInput('debug');

    const isBaseValid = isValidName(baseBranch);
    const isTargetValid = isValidName(targetBranch);
    const isDirValid = isValidName(workingDir);

    core.setSecret(ghToken);

    if (!isBaseValid || !isTargetValid || !isDirValid) {
        core.setFailed('Branch name or working dir has invalid value')
        return;
    }

    console.log('The value of the base branch: %s', baseBranch);
    console.log('The value of the target branch: %s', targetBranch);
    console.log('The value of the working directory: %s', workingDir);

    await exec.exec('npm update', [], {cwd: workingDir});
    const {stdout} = await exec.getExecOutput('git status -s package*.json', [], {cwd: workingDir});

    if (stdout.trim()) {
        setOutput('updates-available', true);
        core.info('There are update available');
        await exec.exec('git', ['config', '--global', 'user.name', 'github-actions[bot]']);
        await exec.exec('git', ['config', '--global', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);

        await exec.exec('git', ['checkout', '-b', targetBranch], {cwd: workingDir});
        await exec.exec('git', ['add', 'package.json', 'package-lock.json'], {cwd: workingDir});
        await exec.exec('git', ['commit', '-m', 'Update npm dependencies'], {cwd: workingDir});
        await exec.exec('git', ['push', '-u', 'origin', targetBranch, '--force'], {cwd: workingDir});

        const octokit = github.getOctokit(ghToken);

        try {
            await octokit.rest.pulls.create({
                owner: github.context.repo.owner,
                repo: github.context.repo.repo,
                title: `Update NPM dependencies`,
                body: `This pull request updates NPM packages`,
                base: baseBranch,
                head: targetBranch
            });
        } catch (e) {
            core.error('[js-dependency-update] : Something went wrong while creating the PR. Check logs below.');
            core.setFailed(e.message);
            core.error(e);
        }
        return;
    }
    setOutput('updates-available', false);
    core.info('There are no updated available')
}

function isValidName(name) {
    return typeof name === 'string' && BRANCH_NAME_PATTERN.test(name);
}

run();
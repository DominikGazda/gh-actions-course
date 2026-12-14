const core = require('@actions/core');
const exec = require('@actions/exec');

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

    if (!isBaseValid || !isTargetValid || !isDirValid) {
        core.setFailed('Branch name or working dir has invalid value')
    }

    console.log('The value of the base branch: %s', baseBranch);
    console.log('The value of the target branch: %s', targetBranch);
    console.log('The value of the working directory: %s', workingDir);

    await exec.exec('npm update', [], {cwd: workingDir});
    const {stdout} = await exec.getExecOutput('git status -s package*.json');

    if (stdout.trim()) {
        core.info('There are update available');
    } else {
        core.info('There are no updated available')
    }
}

function isValidName(name) {
    return typeof name === 'string' && BRANCH_NAME_PATTERN.test(name);
}

run();
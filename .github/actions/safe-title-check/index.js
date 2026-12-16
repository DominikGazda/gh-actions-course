const core = require('@actions/core');

const checkTitle = (title) => {
    console.log(`Branch title: ${title}`);

    if (title.startsWith('fest')) {
        core.info('PR is a feature');
    } else {
        core.info('PR is not a feature')
    }
}

const run = () => {
    const title = core.getInput('pr-title');
    checkTitle(title);
}

run();
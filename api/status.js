'use strict';
const { send, passcodeSet, passcodeOk, needsSetup } = require('../lib/http');
const { SOURCES } = require('../lib/mcp');

// Tells the page which sources this deployment can search and whether a passcode is needed.
module.exports = async function (req, res) {
  send(res, 200, {
    sources: Object.keys(SOURCES),
    claude: !!process.env.ANTHROPIC_API_KEY,
    passcode: passcodeSet(),
    setup: needsSetup(),
    unlocked: passcodeOk(req)
  });
};

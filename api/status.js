'use strict';
const { send, passcodeSet, passcodeOk, needsSetup } = require('../lib/http');
const { available } = require('../lib/mcp');
const { hosts } = require('../lib/links');

// Tells the page which sources this deployment can search, whether a passcode is needed,
// and which seller addresses an outgoing link may lead to. The page learns nothing else about the link registry.
module.exports = async function (req, res) {
  send(res, 200, {
    sources: available(),
    claude: !!process.env.ANTHROPIC_API_KEY,
    link_hosts: hosts(),
    passcode: passcodeSet(),
    setup: needsSetup(),
    unlocked: passcodeOk(req)
  });
};

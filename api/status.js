'use strict';
const { send, passcodeSet, passcodeOk, needsSetup } = require('../lib/http');
const { available } = require('../lib/mcp');
const { hosts, tracked } = require('../lib/links');
const click = require('../lib/click');

// Tells the page which sources this deployment can search, whether a passcode is needed,
// which seller addresses an outgoing link may lead to, and which sellers have a tracked link here (names only).
// The page learns nothing else about the link registry: no link format and no id.
module.exports = async function (req, res) {
  send(res, 200, {
    sources: available(),
    claude: !!process.env.ANTHROPIC_API_KEY,
    link_hosts: hosts(),
    tracked_sellers: tracked(),
    // True when this server issues Roam's click links. When false the page opens the seller's own link as it is.
    click_links: click.ready(),
    passcode: passcodeSet(),
    setup: needsSetup(),
    unlocked: passcodeOk(req)
  });
};

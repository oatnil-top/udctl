/* udctl homepage demo: what happens after a message is sent.
   W1 shell: does exactly what the POC (artifact T7hd3kAx9DW8DmLzj2GjhE version 1796580012-b502) did,
   no reply is invented. W2 (design note 4423e209 section 5.7) replaces this file with the script
   table, pickScript and the scheduler; it must not touch the DOM, ui.js calls it.
   Contract with ui.js: window.DemoEngine.responder(row, members, me) -> member id of the agent that is
   marked "answering" after a send, or null. Classic script (not an ES module) so the demo also runs
   from file://; the CommonJS export below lets node --test require it without a browser. */
(function (root) {
  var DemoEngine = {
    /* the POC's rule, kept as it was: send() clears needBy before asking, so the first agent in the
       conversation answers */
    responder: function (row, members, me) {
      var agent = row.needBy && members[row.needBy].kind === 'agent' ? row.needBy
        : row.parts.filter(function (p) { return p !== me && members[p].kind === 'agent'; })[0];
      return agent || null;
    }
  };
  root.DemoEngine = DemoEngine;
  if (typeof module === 'object' && module.exports) module.exports = DemoEngine;
})(typeof window !== 'undefined' ? window : globalThis);

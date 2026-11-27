/* MAX'S CODE — Python runner. Pyodide (CPython compiled to WebAssembly) inside a Web Worker:
   the code runs only in this browser tab, isolated from the page and never on the server.
   The page enforces a time limit by terminating this worker. Each run gets a fresh namespace. */
var PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
var py = null;
try {
  importScripts(PYODIDE + "pyodide.js");
  loadPyodide({ indexURL: PYODIDE }).then(function (p) { py = p; postMessage({ type: "ready", version: p.version }); })
    .catch(function (e) { postMessage({ type: "loadError", error: "Python could not load: " + e.message }); });
} catch (e) { postMessage({ type: "loadError", error: "Python could not load (offline?): " + e.message }); }

function lastLines(msg) {
  var lines = String(msg || "").trim().split("\n");
  // keep the user's part of the traceback, drop Pyodide's internal frames
  var start = lines.findIndex(function (l) { return /File "<exec>"/.test(l); });
  return (start > 0 ? ["Traceback (most recent call last):"].concat(lines.slice(start)) : lines.slice(-6)).join("\n");
}

onmessage = function (e) {
  var m = e.data, out = "", dec = new TextDecoder();
  if (!py) return postMessage({ type: "result", id: m.id, stdout: "", error: "Python is not ready yet." });
  var write = function (buf) { out += dec.decode(buf, { stream: true }); return buf.length; };
  py.setStdout({ write: write }); py.setStderr({ write: write });
  var lines = m.stdin ? String(m.stdin).replace(/\r/g, "").split("\n") : [], i = 0;
  py.setStdin({ stdin: function () { return i < lines.length ? lines[i++] : undefined; } });
  var ns = py.globals.get("dict")(), error = "", results = [];
  try { py.runPython(m.code, { globals: ns, filename: "<exec>" }); }
  catch (err) { error = lastLines(err.message); if (/EOFError/.test(error)) error += "\n(Your code asked for more input() lines than the input box has.)"; }
  if (!error) {
    (m.tests || []).forEach(function (t) {
      try { py.runPython(t.code, { globals: ns }); results.push({ name: t.name, ok: true }); }
      catch (err) { var msg = String(err.message || "").trim().split("\n").pop(); results.push({ name: t.name, ok: false, msg: /^AssertionError:?\s*$/.test(msg) ? "The check did not pass." : msg }); }
    });
  }
  ns.destroy && ns.destroy();
  postMessage({ type: "result", id: m.id, stdout: out, error: error, results: results });
};

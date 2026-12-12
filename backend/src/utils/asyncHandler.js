// Wraps async controllers so any thrown error goes to the error handler
// (works on Express 4 and 5).
export default (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
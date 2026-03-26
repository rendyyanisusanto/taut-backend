/**
 * Catch async errors in Express routes
 * @param {Function} fn - Async route handler
 */
module.exports = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

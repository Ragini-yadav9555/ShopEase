/**
 * Custom Error class that extends the built-in Error
 * Allows setting an HTTP status code alongside the message
 */
class ErrorResponse extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ErrorResponse;

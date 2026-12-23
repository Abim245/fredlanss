// An error we throw on purpose, with an HTTP status code.
// Your errorHandler should read err.statusCode and err.message.

export default class AppError extends Error {
  
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
  
}
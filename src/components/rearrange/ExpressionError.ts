/** Text the student typed that cannot be read. The message is written for the student. */
export class ExpressionError extends Error {
  override readonly name = 'ExpressionError';
}

/**
 * The server's own message for a failed portrait write, or a sentence a person
 * can act on when the body is not the JSON shape the route promises.
 */
export const readError = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === 'string' ? body.error : 'Could not save that image.';
  } catch {
    return 'Could not save that image.';
  }
};

import { ArgumentsHost } from '@nestjs/common';
import { MulterError } from 'multer';
import { MulterExceptionFilter } from './multer-exception.filter';

describe('MulterExceptionFilter', () => {
  const filter = new MulterExceptionFilter();

  function mockHost() {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status };
    const host = {
      switchToHttp: () => ({ getResponse: () => res }),
    } as unknown as ArgumentsHost;
    return { host, json, status };
  }

  it('returns 400 with French message for LIMIT_FILE_SIZE', () => {
    const { host, json, status } = mockHost();
    filter.catch(new MulterError('LIMIT_FILE_SIZE', 'x'), host);
    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: expect.stringContaining('10 Mo'),
      }),
    );
  });

  it('returns 400 for other Multer errors', () => {
    const { host, json } = mockHost();
    filter.catch(new MulterError('LIMIT_UNEXPECTED_FILE', 'x'), host);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: expect.stringContaining('traité'),
      }),
    );
  });
});

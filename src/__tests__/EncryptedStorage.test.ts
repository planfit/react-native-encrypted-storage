import { NativeModules } from 'react-native';
import EncryptedStorage from '../EncryptedStorage';

const { RNEncryptedStorage } = NativeModules;

// Resolves with the callback arguments, so a callback that is never called
// fails the test by timeout instead of skipping the assertions.
const callbackArgs = <T extends unknown[]>(
  run: (cb: (...args: T) => void) => void
) => new Promise<T>((resolve) => run((...args) => resolve(args)));

describe('lib/EncryptedStorage', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('using Promises', () => {
    describe('setItem(key, value)', () => {
      it('should return no errors if it could store the value', () => {
        return expect(
          EncryptedStorage.setItem('key', 'value')
        ).resolves.toBeUndefined();
      });

      it('should reject with an error if it could not store the value', () => {
        RNEncryptedStorage.setItem.mockImplementationOnce(() =>
          Promise.reject(new Error('Set error'))
        );

        return expect(EncryptedStorage.setItem('key', 'value')).rejects.toThrow(
          'Set error'
        );
      });
    });

    describe('getItem(key)', () => {
      it('should return the value if it could be retrieved succesfully', () => {
        return expect(EncryptedStorage.getItem('key')).resolves.toEqual(
          '{ "foo": 1 }'
        );
      });

      it('should return null if no value was found for that key', () => {
        RNEncryptedStorage.getItem.mockImplementationOnce(() =>
          Promise.resolve(undefined)
        );

        return expect(EncryptedStorage.getItem('key')).resolves.toBeNull();
      });

      it('should reject with an error if it could not retrieve the value', () => {
        RNEncryptedStorage.getItem.mockImplementationOnce(() =>
          Promise.reject(new Error('Get error'))
        );

        return expect(EncryptedStorage.getItem('key')).rejects.toThrow(
          'Get error'
        );
      });
    });

    describe('removeItem(key)', () => {
      it('should return no error if it could removed the stored value', () => {
        return expect(
          EncryptedStorage.removeItem('key')
        ).resolves.toBeUndefined();
      });

      it('should throw an error if it could not retrieve the stored value', () => {
        RNEncryptedStorage.removeItem.mockImplementationOnce(() =>
          Promise.reject(new Error('Remove error'))
        );

        return expect(EncryptedStorage.removeItem('key')).rejects.toThrow(
          'Remove error'
        );
      });
    });

    describe('clear()', () => {
      it('should return no error if it could clear the storage', () => {
        return expect(EncryptedStorage.clear()).resolves.toBeUndefined();
      });

      it('should throw an error if it could not clear the storage', () => {
        RNEncryptedStorage.clear.mockImplementationOnce(() =>
          Promise.reject(new Error('Clear error'))
        );

        return expect(EncryptedStorage.clear()).rejects.toThrow('Clear error');
      });
    });
  });

  describe('using callbacks', () => {
    describe('setItem(key, value)', () => {
      it('should return no errors if it could store the value', async () => {
        const [error] = await callbackArgs<[Error?]>((cb) =>
          EncryptedStorage.setItem('key', 'value', cb)
        );

        expect(error).toBeUndefined();
      });

      it('should reject with an error if it could not store the value', async () => {
        RNEncryptedStorage.setItem.mockImplementationOnce(() =>
          Promise.reject(new Error('Set error'))
        );

        const [error] = await callbackArgs<[Error?]>((cb) =>
          EncryptedStorage.setItem('key', 'value', cb)
        );

        expect(error?.message).toEqual('Set error');
      });
    });

    describe('getItem(key)', () => {
      it('should return the value if it could be retrieved succesfully', async () => {
        const [error, value] = await callbackArgs<[Error?, string?]>((cb) =>
          EncryptedStorage.getItem('key', cb)
        );

        expect(error).toBeUndefined();
        expect(value).toEqual('{ "foo": 1 }');
      });

      it('should return undefined if no value was found for that key', async () => {
        RNEncryptedStorage.getItem.mockImplementationOnce(() =>
          Promise.resolve(null)
        );

        const [error, value] = await callbackArgs<[Error?, string?]>((cb) =>
          EncryptedStorage.getItem('key', cb)
        );

        expect(error).toBeUndefined();
        expect(value).toBeUndefined();
      });

      it('should reject with an error if it could not retrieve the value', async () => {
        RNEncryptedStorage.getItem.mockImplementationOnce(() =>
          Promise.reject(new Error('Get error'))
        );

        const [error, value] = await callbackArgs<[Error?, string?]>((cb) =>
          EncryptedStorage.getItem('key', cb)
        );

        expect(error?.message).toEqual('Get error');
        expect(value).toBeUndefined();
      });
    });

    describe('removeItem(key)', () => {
      it('should return no error if it could remove the stored value', async () => {
        const [error] = await callbackArgs<[Error?]>((cb) =>
          EncryptedStorage.removeItem('key', cb)
        );

        expect(error).toBeUndefined();
      });

      it('should throw an error if it could not retrieve the stored value', async () => {
        RNEncryptedStorage.removeItem.mockImplementationOnce(() =>
          Promise.reject(new Error('Remove error'))
        );

        const [error] = await callbackArgs<[Error?]>((cb) =>
          EncryptedStorage.removeItem('key', cb)
        );

        expect(error?.message).toEqual('Remove error');
      });
    });

    describe('clear()', () => {
      it('should return no error if it could clear the storage', async () => {
        const [error] = await callbackArgs<[Error?]>((cb) =>
          EncryptedStorage.clear(cb)
        );

        expect(error).toBeUndefined();
      });

      it('should throw an error if it could not clear the storage', async () => {
        RNEncryptedStorage.clear.mockImplementationOnce(() =>
          Promise.reject(new Error('Clear error'))
        );

        const [error] = await callbackArgs<[Error?]>((cb) =>
          EncryptedStorage.clear(cb)
        );

        expect(error?.message).toEqual('Clear error');
      });
    });

    describe('when the callback itself throws', () => {
      it.each([
        [
          'setItem',
          (cb: () => void) => EncryptedStorage.setItem('key', 'value', cb),
        ],
        ['getItem', (cb: () => void) => EncryptedStorage.getItem('key', cb)],
        [
          'removeItem',
          (cb: () => void) => EncryptedStorage.removeItem('key', cb),
        ],
        ['clear', (cb: () => void) => EncryptedStorage.clear(cb)],
      ])('%s should call it only once', async (method, run) => {
        const nativeResult = Promise.resolve(null);
        const then = jest.spyOn(nativeResult, 'then');
        RNEncryptedStorage[method].mockImplementationOnce(() => nativeResult);
        const callback = jest.fn().mockImplementationOnce(() => {
          throw new Error('Callback error');
        });

        run(callback);

        await expect(then.mock.results[0].value).rejects.toThrow(
          'Callback error'
        );
        await new Promise((resolve) => setImmediate(resolve));
        expect(callback).toHaveBeenCalledTimes(1);
      });
    });
  });
});

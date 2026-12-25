"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
/* eslint-disable no-dupe-class-members */

const {
  RNEncryptedStorage
} = _reactNative.NativeModules;
if (!RNEncryptedStorage) {
  throw new Error('RNEncryptedStorage is undefined');
}
class EncryptedStorage {
  /**
   * Writes data to the disk, using SharedPreferences or KeyChain, depending on the platform.
   * @param {string} key - A string that will be associated to the value for later retrieval.
   * @param {string} value - The data to store.
   */

  /**
   * Writes data to the disk, using SharedPreferences or KeyChain, depending on the platform.
   * @param {string} key - A string that will be associated to the value for later retrieval.
   * @param {string} value - The data to store.
   * @param {Function} cb - The function to call when the operation completes.
   */

  static setItem(key, value, cb) {
    if (cb) {
      // Two-argument then (all methods): an error thrown by cb must not
      // call cb a second time.
      RNEncryptedStorage.setItem(key, value).then(() => cb(), cb);
      return;
    }
    return RNEncryptedStorage.setItem(key, value);
  }

  /**
   * Retrieves data from the disk, using SharedPreferences or KeyChain, depending on the platform and returns it as the specified type.
   * @param {string} key - A string that is associated to a value.
   */

  /**
   * Retrieves data from the disk, using SharedPreferences or KeyChain, depending on the platform and returns it as the specified type.
   * @param {string} key - A string that is associated to a value.
   * @param {Function} cb - The function to call when the operation completes.
   */

  static getItem(key, cb) {
    if (cb) {
      RNEncryptedStorage.getItem(key).then(value => cb(undefined, value !== null && value !== void 0 ? value : undefined), cb);
      return;
    }

    // iOS resolves undefined for a missing value.
    return RNEncryptedStorage.getItem(key).then(value => value !== null && value !== void 0 ? value : null);
  }

  /**
   * Deletes data from the disk, using SharedPreferences or KeyChain, depending on the platform.
   * @param {string} key - A string that is associated to a value.
   */

  /**
   * Deletes data from the disk, using SharedPreferences or KeyChain, depending on the platform.
   * @param {string} key - A string that is associated to a value.
   * @param {Function} cb - The function to call when the operation completes.
   */

  static removeItem(key, cb) {
    if (cb) {
      RNEncryptedStorage.removeItem(key).then(() => cb(), cb);
      return;
    }
    return RNEncryptedStorage.removeItem(key);
  }

  /**
   * Clears all data from disk, using SharedPreferences or KeyChain, depending on the platform.
   */

  /**
   * Clears all data from disk, using SharedPreferences or KeyChain, depending on the platform.
   * @param {Function} cb - The function to call when the operation completes.
   */

  static clear(cb) {
    if (cb) {
      RNEncryptedStorage.clear().then(() => cb(), cb);
      return;
    }
    return RNEncryptedStorage.clear();
  }
}
exports.default = EncryptedStorage;
//# sourceMappingURL=EncryptedStorage.js.map
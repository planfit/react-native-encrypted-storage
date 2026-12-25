//
//  RNEncryptedStorage.m
//  Starter
//
//  Created by Yanick Bélanger on 2020-02-09.
//  Copyright © 2020 Facebook. All rights reserved.
//

#import "RNEncryptedStorage.h"
#import <Security/Security.h>
#import <React/RCTLog.h>

void rejectPromise(NSString *message, NSError *error, RCTPromiseRejectBlock rejecter)
{
    NSString* errorCode = [NSString stringWithFormat:@"%ld", error.code];
    NSString* errorMessage = [NSString stringWithFormat:@"RNEncryptedStorageError: %@", message];

    rejecter(errorCode, errorMessage, error);
}

@implementation RNEncryptedStorage

+ (NSString *)getKeychainService
{
    NSString* service = [[NSBundle mainBundle] bundleIdentifier];
    if (service == nil) {
        service = @"com.react-native-encrypted-storage";
    }
    return service;
}

+ (NSString *)getKeychainErrorDescription:(OSStatus)status
{
    switch (status) {
        case errSecSuccess:
            return @"No error";
        case errSecUnimplemented:
            return @"Function or operation not implemented";
        case errSecParam:
            return @"One or more parameters passed to the function were not valid";
        case errSecAllocate:
            return @"Failed to allocate memory";
        case errSecNotAvailable:
            return @"No trust results are available";
        case errSecAuthFailed:
            return @"Authorization and/or authentication failed";
        case errSecDuplicateItem:
            return @"The item already exists";
        case errSecItemNotFound:
            return @"The item cannot be found";
        case errSecInteractionNotAllowed:
            return @"Interaction with the Security Server is not allowed";
        case errSecDecode:
            return @"Unable to decode the provided data";
        case errSecMissingEntitlement:
            return @"Internal error: A required entitlement is missing";
        default:
            return [NSString stringWithFormat:@"Unknown error: %d", (int)status];
    }
}

- (NSString *)getKeychainErrorDescription:(OSStatus)status
{
    return [RNEncryptedStorage getKeychainErrorDescription:status];
}

+ (BOOL)requiresMainQueueSetup
{
    return NO;
}

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(setItem:(NSString *)key withValue:(NSString *)value resolver:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
{
    NSData* dataFromValue = [value dataUsingEncoding:NSUTF8StringEncoding];
    
    if (dataFromValue == nil) {
        NSError* error = [NSError errorWithDomain:[[NSBundle mainBundle] bundleIdentifier] code:0 userInfo: nil];
        rejectPromise(@"An error occured while parsing value", error, reject);
        return;
    }
    
    NSString* service = [RNEncryptedStorage getKeychainService];
    
    NSDictionary* itemQuery = @{
        (__bridge id)kSecClass : (__bridge id)kSecClassGenericPassword,
        (__bridge id)kSecAttrService : service,
        (__bridge id)kSecAttrAccount : key
    };
    
    // Setting the accessibility on update also migrates items stored with another one
    NSDictionary* valueAttributes = @{
        (__bridge id)kSecValueData : dataFromValue,
        (__bridge id)kSecAttrAccessible : (__bridge id)kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    };
    
    // Updates in place, so the previous value is kept if the operation fails
    OSStatus status = SecItemUpdate((__bridge CFDictionaryRef)itemQuery, (__bridge CFDictionaryRef)valueAttributes);
    
    if (status == errSecItemNotFound) {
        NSMutableDictionary* storeQuery = [itemQuery mutableCopy];
        [storeQuery addEntriesFromDictionary:valueAttributes];
        status = SecItemAdd((__bridge CFDictionaryRef)storeQuery, NULL);
    }
    
    if (status == errSecSuccess) {
        // Versions before 4.0.6 stored items without a service. Removes that copy once the new value is saved
        NSDictionary* itemWithoutServiceQuery = @{
            (__bridge id)kSecClass : (__bridge id)kSecClassGenericPassword,
            (__bridge id)kSecAttrService : @"",
            (__bridge id)kSecAttrAccount : key
        };
        SecItemDelete((__bridge CFDictionaryRef)itemWithoutServiceQuery);
        
        resolve(value);
    }
    
    else {
        NSString* errorDescription = [self getKeychainErrorDescription:status];
        NSError* error = [NSError errorWithDomain:[[NSBundle mainBundle] bundleIdentifier] 
                                             code:status 
                                         userInfo:@{NSLocalizedDescriptionKey: errorDescription}];
        rejectPromise(@"An error occured while saving value", error, reject);
    }
}

RCT_EXPORT_METHOD(getItem:(NSString *)key resolver:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
{
    NSString* service = [RNEncryptedStorage getKeychainService];
    
    NSDictionary* getQuery = @{
        (__bridge id)kSecClass : (__bridge id)kSecClassGenericPassword,
        (__bridge id)kSecAttrService : service,
        (__bridge id)kSecAttrAccount : key,
        (__bridge id)kSecReturnData : (__bridge id)kCFBooleanTrue,
        (__bridge id)kSecMatchLimit : (__bridge id)kSecMatchLimitOne
    };
    
    CFTypeRef dataRef = NULL;
    OSStatus getStatus = SecItemCopyMatching((__bridge CFDictionaryRef)getQuery, &dataRef);
    
    if (getStatus == errSecSuccess) {
        NSString* storedValue = [[NSString alloc] initWithData: (__bridge NSData*)dataRef encoding: NSUTF8StringEncoding];
        if (dataRef != NULL) {
            CFRelease(dataRef);
        }
        resolve(storedValue);
    }

    else if (getStatus == errSecItemNotFound) {
        resolve(nil);
    }
    
    else {
        NSString* errorDescription = [self getKeychainErrorDescription:getStatus];
        NSError* error = [NSError errorWithDomain: [[NSBundle mainBundle] bundleIdentifier] 
                                             code:getStatus 
                                         userInfo:@{NSLocalizedDescriptionKey: errorDescription}];
        rejectPromise(@"An error occured while retrieving value", error, reject);
    }
}

RCT_EXPORT_METHOD(removeItem:(NSString *)key resolver:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
{
    NSString* service = [RNEncryptedStorage getKeychainService];
    
    NSDictionary* removeQuery = @{
        (__bridge id)kSecClass : (__bridge id)kSecClassGenericPassword,
        (__bridge id)kSecAttrService : service,
        (__bridge id)kSecAttrAccount : key
    };
    
    OSStatus removeStatus = SecItemDelete((__bridge CFDictionaryRef)removeQuery);
    
    if (removeStatus == noErr || removeStatus == errSecItemNotFound) {
        resolve(key);
    }
    
    else {
        NSString* errorDescription = [self getKeychainErrorDescription:removeStatus];
        NSError* error = [NSError errorWithDomain:[[NSBundle mainBundle] bundleIdentifier] 
                                             code:removeStatus 
                                         userInfo:@{NSLocalizedDescriptionKey: errorDescription}];
        rejectPromise(@"An error occured while removing value", error, reject);
    }
}

RCT_EXPORT_METHOD(clear:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
{
    // Only deletes the items stored by this module, other Keychain items of the app are kept
    NSDictionary* clearQuery = @{
        (__bridge id)kSecClass : (__bridge id)kSecClassGenericPassword,
        (__bridge id)kSecAttrService : [RNEncryptedStorage getKeychainService]
    };
    
    OSStatus clearStatus = SecItemDelete((__bridge CFDictionaryRef)clearQuery);
    
    if (clearStatus == errSecSuccess || clearStatus == errSecItemNotFound) {
        resolve(nil);
    }
    
    else {
        NSString* errorDescription = [self getKeychainErrorDescription:clearStatus];
        NSError* error = [NSError errorWithDomain:[[NSBundle mainBundle] bundleIdentifier] 
                                             code:clearStatus 
                                         userInfo:@{NSLocalizedDescriptionKey: errorDescription}];
        rejectPromise(@"An error occured while clearing values", error, reject);
    }
}
@end

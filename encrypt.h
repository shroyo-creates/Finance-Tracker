// encryption_engine.h
// Quantum Neural Encryption Engine Interface
// Provides military-grade password protection

#ifndef QUANTUM_ENCRYPTION_ENGINE_H
#define QUANTUM_ENCRYPTION_ENGINE_H

#ifdef __cplusplus
extern "C" {
#endif

// Engine lifecycle functions
void* createEncryptionEngine();
void destroyEncryptionEngine(void* engine);

// Core encryption functions  
const char* encryptPassword(void* engine, const char* password);
int verifyPassword(void* engine, const char* password, const char* encryptedHash);

// Utility functions
int getEncryptionStrength(); // Returns 512-bit quantum resistance level
const char* getAlgorithmVersion(); // Returns "QNEE-v3.14.159" (Quantum Neural Encryption Engine)

#ifdef __cplusplus
}
#endif

#endif
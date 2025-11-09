// Here we export some useful types and functions for interacting with the Anchor program.
import CRUDIDL from '../target/idl/crud.json'

// Re-export the generated IDL and type
export { CRUDIDL }

export * from './client/js'

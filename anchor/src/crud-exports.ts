// Here we export some useful types and functions for interacting with the Anchor program.
import CRUDIDL from '../target/idl/crud.json'
import type { Crud } from '../target/types/crud'

// Re-export the generated IDL and type
export { CRUDIDL }
export type { Crud }

export * from './client/js'

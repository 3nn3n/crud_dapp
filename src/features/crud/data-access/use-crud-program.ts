import { useMemo } from 'react';
import { AnchorProvider, Program, web3 } from '@coral-xyz/anchor';
import { useSolana } from '@/components/solana/use-solana';
import { CRUD_PROGRAM_ADDRESS, CRUDIDL, type Crud } from '@project/anchor';

/**
 * Custom hook that provides a configured Anchor Program instance
 * with the connected wallet from WalletUi
 */
export function useCrudProgram() {
  const { account } = useSolana();

  const program = useMemo(() => {
    if (!account) return null;

    const connection = new web3.Connection("http://127.0.0.1:8899", "confirmed");
    const userPubkey = new web3.PublicKey(account.address);
    
    // Create wallet adapter that uses window.solana
    const wallet = {
      publicKey: userPubkey,
      signTransaction: async <T extends web3.Transaction | web3.VersionedTransaction>(tx: T): Promise<T> => {
        if (typeof window !== 'undefined' && (window as any).solana) {
          const signed = await (window as any).solana.signTransaction(tx);
          return signed as T;
        }
        throw new Error("Wallet not available");
      },
      signAllTransactions: async <T extends web3.Transaction | web3.VersionedTransaction>(txs: T[]): Promise<T[]> => {
        if (typeof window !== 'undefined' && (window as any).solana) {
          return await (window as any).solana.signAllTransactions(txs);
        }
        throw new Error("Wallet not available");
      },
    };

    const provider = new AnchorProvider(connection, wallet as any, {
      commitment: "confirmed",
    });

    return new Program<Crud>(CRUDIDL, provider);
  }, [account]);

  return program;
}

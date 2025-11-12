import { useQuery } from '@tanstack/react-query';
import { UiWalletAccount } from '@wallet-ui/react';
import { web3 } from '@coral-xyz/anchor';
import { useCrudProgram } from './use-crud-program';

export interface BlogEntry {
  title: string;
  article: string;
  signer: string;
  publicKey: string;
}

export function useGetBlogEntriesQuery({ account }: { account: UiWalletAccount }) {
  const program = useCrudProgram();

  return useQuery({
    queryKey: ['blog-entries', account.address],
    queryFn: async (): Promise<BlogEntry[]> => {
      if (!program) {
        return [];
      }

      try {
        console.log('Fetching blog entries for:', account.address);
        
        const userPubkey = new web3.PublicKey(account.address);
        
        // Fetch all blog entry accounts for this user
        const accounts = await program.account.blogEntryState.all([
          {
            memcmp: {
              offset: 8, // Skip 8-byte discriminator
              bytes: userPubkey.toBase58(),
            }
          }
        ]);

        console.log('Found blog entries:', accounts.length);

        return accounts.map(account => ({
          title: account.account.title,
          article: account.account.article,
          signer: account.account.signer.toBase58(),
          publicKey: account.publicKey.toBase58(),
        }));
      } catch (error) {
        console.error('Failed to fetch blog entries:', error);
        return [];
      }
    },
    refetchInterval: 10000, // Refetch every 10 seconds
  });
}

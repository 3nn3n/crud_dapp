import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toastTx } from "@/components/toast-tx";
import { useSolana } from "@/components/solana/use-solana";
import { web3 } from "@coral-xyz/anchor";
import { CRUD_PROGRAM_ADDRESS } from "@project/anchor";
import { useCrudProgram } from "./use-crud-program";

type CreateBlogParams = {
  title: string;
  article: string;
};

export function useCreateBlog({ onSuccess }: { onSuccess?: () => void }) {
  const { account } = useSolana();
  const queryClient = useQueryClient();
  const program = useCrudProgram();

  if (!account) {
    throw new Error("Wallet must be connected to use this hook");
  }

  const createBlog = useMutation<string, Error, CreateBlogParams>({
    mutationFn: async ({ title, article }) => {
      if (!program) {
        throw new Error("Program not initialized");
      }

      try {
        if (title.length > 50) throw new Error("Title must be 50 characters or less");
        if (article.length > 1000) throw new Error("Article must be 1000 characters or less");

        const userPubkey = new web3.PublicKey(account.address);
        
        const [blogEntryPda] = web3.PublicKey.findProgramAddressSync(
          [Buffer.from(title), userPubkey.toBuffer()],
          new web3.PublicKey(CRUD_PROGRAM_ADDRESS)
        );

        console.log('Creating blog with Anchor:', { 
          title, 
          article,
          user: userPubkey.toBase58(), 
          pda: blogEntryPda.toBase58(),
        });

        const signature = await program.methods
          .initializeBlog(title, article)
          .accountsPartial({
            signer: userPubkey,
            blogEntry: blogEntryPda,
            systemProgram: web3.SystemProgram.programId,
          })
          .rpc();

        console.log("Transaction signature:", signature);
        return signature;
      } catch (err: any) {
        console.error("Transaction failed:", err);
        console.error("Error message:", err.message);
        console.error("Error logs:", err.logs);
        console.error("Full error:", JSON.stringify(err, null, 2));
        throw new Error(err.message || "Failed to create blog");
      }
    },
    onSuccess: (signature) => {
      toastTx(signature);
      toast.success("Blog created successfully!");
      // Invalidate blog entries query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['blog-entries', account.address] });
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(`Failed to create blog: ${error.message}`);
    },
  });

  return createBlog;
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toastTx } from "@/components/toast-tx";
import { UiWalletAccount } from "@wallet-ui/react";
import { web3 } from "@coral-xyz/anchor";
import { CRUD_PROGRAM_ADDRESS } from "@project/anchor";
import { useCrudProgram } from "./use-crud-program";

type DeleteBlogParams = {
  title: string;
};

export function useDeleteBlog({ account }: { account: UiWalletAccount }) {
  const queryClient = useQueryClient();
  const program = useCrudProgram();

  const deleteBlog = useMutation<string, Error, DeleteBlogParams>({
    mutationFn: async ({ title }) => {
      if (!program) {
        throw new Error("Program not initialized");
      }

      try {
        if (title.length > 50) {
          throw new Error("Title must be 50 characters or less");
        }

        const userPubkey = new web3.PublicKey(account.address);
        
        const [blogEntryPda] = web3.PublicKey.findProgramAddressSync(
          [Buffer.from(title), userPubkey.toBuffer()],
          new web3.PublicKey(CRUD_PROGRAM_ADDRESS)
        );

        const signature = await program.methods
          .deleteBlog(title)
          .accountsPartial({
            signer: userPubkey,
            blogEntry: blogEntryPda,
            systemProgram: web3.SystemProgram.programId,
          })
          .rpc();

        console.log("Blog deleted, signature:", signature);
        return signature;
      } catch (err: any) {
        console.error("Failed to delete blog:", err);
        throw err;
      }
    },
    onSuccess: (signature) => {
      toastTx(signature);
      toast.success("Blog deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ['blog-entries', account.address] });
    },
    onError: (error) => {
      console.error("Transaction failed:", error);
      toast.error(`Failed to delete blog: ${error.message}`);
    },
  });

  return deleteBlog;
}

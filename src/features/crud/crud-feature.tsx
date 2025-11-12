import { useSolana } from '@/components/solana/use-solana'
import { WalletDropdown } from '@/components/wallet-dropdown'
import { AppHero } from '@/components/app-hero'
import { CRUDUiProgramExplorerLink } from './ui/crud-ui-program-explorer-link'
import { BlogCreateForm } from './ui/blog-create-form'
import { BlogList } from './ui/blog-list'
import { useGetBlogEntriesQuery } from './data-access/use-get-blog-entries-query'

export default function CRUDFeature() {
  const { account } = useSolana()

  if (!account) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="hero py-[64px]">
          <div className="hero-content text-center">
            <WalletDropdown />
          </div>
        </div>
      </div>
    )
  }

  return (
    <BlogFeatureContent account={account} />
  )
}

function BlogFeatureContent({ account }: { account: any }) {
  const blogQuery = useGetBlogEntriesQuery({ account });

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      <AppHero 
        title="Solana Blog CRUD" 
        subtitle="Create, update, and delete blog posts on the Solana blockchain"
      >
        <p className="mb-4">
          <CRUDUiProgramExplorerLink />
        </p>
      </AppHero>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <BlogCreateForm account={account} />
        </div>
        <div>
          <BlogList
            account={account}
            blogs={blogQuery.data || []}
            isLoading={blogQuery.isLoading}
            onRefresh={() => blogQuery.refetch()}
          />
        </div>
      </div>
    </div>
  )
}

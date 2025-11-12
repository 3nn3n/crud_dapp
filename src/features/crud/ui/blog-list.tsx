import { useState } from 'react';
import { UiWalletAccount } from '@wallet-ui/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateBlog } from '../data-access/use-update-blog';
import { useDeleteBlog } from '../data-access/use-delete-blog';
import { Pencil, Trash2 } from 'lucide-react';

interface BlogEntry {
  title: string;
  article: string;
  signer: string;
}

interface BlogItemProps {
  blog: BlogEntry;
  account: UiWalletAccount;
  onUpdate?: () => void;
  onDelete?: () => void;
}

function BlogItem({ blog, account, onUpdate, onDelete }: BlogItemProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTitle] = useState(blog.title); // Title can't change (it's part of PDA seed)
  const [editArticle, setEditArticle] = useState(blog.article);
  
  const updateBlog = useUpdateBlog({ account });
  const deleteBlog = useDeleteBlog({ account });

  const handleUpdate = async () => {
    try {
      await updateBlog.mutateAsync({ title: editTitle, article: editArticle });
      setIsEditOpen(false);
      onUpdate?.();
    } catch (error) {
      console.error('Failed to update:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${blog.title}"?`)) {
      try {
        await deleteBlog.mutateAsync({ title: blog.title });
        onDelete?.();
      } catch (error) {
        console.error('Failed to delete:', error);
      }
    }
  };

  const articleError = editArticle.length > 1000 ? 'Article must be 1000 characters or less' : null;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle>{blog.title}</CardTitle>
              <CardDescription className="mt-1 text-xs font-mono">
                by {blog.signer.slice(0, 8)}...{blog.signer.slice(-8)}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditOpen(true)}
                disabled={updateBlog.isPending || deleteBlog.isPending}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={updateBlog.isPending || deleteBlog.isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{blog.article}</p>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Blog Post</DialogTitle>
            <DialogDescription>
              Update the content of your blog post. Title cannot be changed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={editTitle}
                disabled
                className="opacity-50"
              />
              <p className="text-xs text-muted-foreground">
                Title is part of the account address and cannot be changed
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-article">
                Article ({editArticle.length}/1000)
              </Label>
              <Textarea
                id="edit-article"
                value={editArticle}
                onChange={(e) => setEditArticle(e.target.value)}
                rows={8}
                aria-invalid={!!articleError}
                disabled={updateBlog.isPending}
              />
              {articleError && (
                <p className="text-sm text-destructive">{articleError}</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleUpdate}
                disabled={updateBlog.isPending || !!articleError}
                className="flex-1"
              >
                {updateBlog.isPending ? 'Updating...' : 'Update'}
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsEditOpen(false)}
                disabled={updateBlog.isPending}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface BlogListProps {
  account: UiWalletAccount;
  blogs: BlogEntry[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function BlogList({ account, blogs, isLoading, onRefresh }: BlogListProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
              <p className="mt-4 text-sm text-muted-foreground">Loading blog posts...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (blogs.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-muted-foreground">No blog posts yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create your first blog post above
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Your Blog Posts</h2>
        {onRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh}>
            Refresh
          </Button>
        )}
      </div>
      <div className="space-y-4">
        {blogs.map((blog, index) => (
          <BlogItem
            key={`${blog.title}-${index}`}
            blog={blog}
            account={account}
            onUpdate={onRefresh}
            onDelete={onRefresh}
          />
        ))}
      </div>
    </div>
  );
}

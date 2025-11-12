import { useState } from 'react';
import { UiWalletAccount } from '@wallet-ui/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreateBlog } from '../data-access/use-create-blog';

export function BlogCreateForm({ account }: { account: UiWalletAccount }) {
  const [title, setTitle] = useState('');
  const [article, setArticle] = useState('');
  const createBlog = useCreateBlog({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !article.trim()) {
      return;
    }

    try {
      await createBlog.mutateAsync({ title, article });
      // Reset form on success
      setTitle('');
      setArticle('');
    } catch (error) {
      // Error is already handled by the mutation
      console.error('Failed to create blog:', error);
    }
  };

  const titleError = title.length > 50 ? 'Title must be 50 characters or less' : null;
  const articleError = article.length > 1000 ? 'Article must be 1000 characters or less' : null;
  const hasErrors = titleError || articleError;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Blog Post</CardTitle>
        <CardDescription>
          Write a new blog entry on the Solana blockchain
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">
              Title ({title.length}/50)
            </Label>
            <Input
              id="title"
              placeholder="Enter blog title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={!!titleError}
              disabled={createBlog.isPending}
            />
            {titleError && (
              <p className="text-sm text-destructive">{titleError}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="article">
              Article ({article.length}/1000)
            </Label>
            <Textarea
              id="article"
              placeholder="Write your article content..."
              value={article}
              onChange={(e) => setArticle(e.target.value)}
              rows={8}
              aria-invalid={!!articleError}
              disabled={createBlog.isPending}
            />
            {articleError && (
              <p className="text-sm text-destructive">{articleError}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={createBlog.isPending || !title.trim() || !article.trim() || !!hasErrors}
            className="w-full"
          >
            {createBlog.isPending ? 'Creating...' : 'Create Blog Post'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

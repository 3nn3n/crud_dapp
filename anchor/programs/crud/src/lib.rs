use anchor_lang::prelude::*;

declare_id!("GHT6hRiJ1szVv4mkNn1HtvD2CjXMFMPGrpuxUJzHZTd");

#[program]
pub mod crud {
    use super::*;

    pub fn initialize_blog(ctx: Context<InitializeBlog>,
                           title: String,
                           article: String ) -> Result<()> {
        let blog_entry = &mut ctx.accounts.blog_entry;
        blog_entry.signer = *ctx.accounts.signer.key;
        blog_entry.title = title;
        blog_entry.article = article;

        Ok(())
    }

    pub fn update_blog(ctx: Context<UpdateBlog>,
                       _title: String,
                       article: String) -> Result<()> {
        let blog_entry = &mut ctx.accounts.blog_entry;
        blog_entry.article = article;

        Ok(())

    }

    pub fn delete_blog(_ctx: Context<DeleteBlog>,
                       _title: String) -> Result<()> {
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct DeleteBlog<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(
        mut,
        seeds = [title.as_bytes(), signer.key().as_ref()],
        bump,
        close = signer,
    )]
    pub blog_entry: Account<'info, BlogEntryState>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct UpdateBlog<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(
        mut,
        seeds = [title.as_bytes(), signer.key().as_ref()],
        bump,
        realloc = 8 + BlogEntryState::INIT_SPACE,
        realloc::payer = signer,
        realloc::zero = true,

    )]
    pub blog_entry: Account<'info, BlogEntryState>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct InitializeBlog<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(
        init,
        payer = signer,
        space = 8 + BlogEntryState::INIT_SPACE,
        seeds = [title.as_bytes(), signer.key().as_ref()],
        bump,
    )]
    pub blog_entry: Account<'info, BlogEntryState>,

    pub system_program: Program<'info, System>,

}


#[account]
#[derive(InitSpace)]
pub struct BlogEntryState {
    pub signer: Pubkey,
    #[max_len(50)]
    pub title: String,
    #[max_len(1000)]
    pub article: String,
}

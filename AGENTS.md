<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep appointment status changes in the account screen's shared handler, checking the write result before reloading both lists so personal and owner views remain consistent.
- Keep the migration notice shared between home and login, checking the exact legacy hostname after hydration so the same deployment stays notice-free on the new host.

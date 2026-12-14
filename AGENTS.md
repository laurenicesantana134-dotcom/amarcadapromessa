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
- Gate the legacy hostname at the root route after hydration so the old deployment blocks all app access while the new host stays fully unlocked.
- Public password recovery must not mutate accounts without verified identity; a known phone number is not proof of ownership.
- Call recovery RPCs through useServerFn and handle failures in the form so deployment errors cannot leave a silent submit.

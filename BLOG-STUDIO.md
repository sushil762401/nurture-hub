# Nurture Hub Blog Studio

## Initial setup for the maintainer

The hidden route is `/blog-admin`. The default password works without Vercel configuration. To override it, choose a long, unique passphrase. On a trusted computer, generate its lowercase SHA-256 digest locally with Python. This command prompts without echoing your password or putting it in your shell history.

```sh
python3 -c 'import getpass,hashlib; print(hashlib.sha256(getpass.getpass("Studio passphrase: ").encode()).hexdigest())'
```

In Vercel, open the nurture-hub project settings, add **VITE_STUDIO_PASSWORD_SHA256** for the intended environment, paste only the 64-character digest, then rebuild. For local development use the same variable in an ignored .env.local and restart Vite. Deploy the studio and its library together before connecting to the publishing branch.

The verifier is public. A determined visitor can bypass this browser lock or guess passwords offline. It keeps casual visitors out of the editor. GitHub permissions control writes. Never put the password or a token in a VITE variable, the repository, screenshots or messages. Use server-side authentication for private content or stronger access control.

## Connect GitHub

1. Visit `https://nurturehub-sashi.in/blog-admin` after deployment and unlock it. The current tab stays unlocked across refreshes. **Lock Studio** discards your draft and clears the unlock flag and in-memory token.
2. Open [GitHub fine-grained tokens](https://github.com/settings/personal-access-tokens/new). Choose the owner, a short expiration and only the nurture-hub repository. Grant **Contents** read and write. Generate the token.
3. In **Publishing settings**, check owner **sushil762401**, repository **nurture-hub** and branch **main**. Paste the token. **Test connection** verifies read access. **Save settings** also saves the repository preferences in this browser.
4. By default, enter the token again after locking or reloading. Remembering it puts it in unencrypted local storage accessible to site scripts and people using this browser, even while locked. Avoid this on shared devices. **Clear token** removes the saved token. **Clear saved settings** also resets the repository preferences. Revoke exposed tokens in GitHub immediately.

The token can write other repository files outside this application. Use the narrowest permissions available. A protected branch may reject direct commits. In that case, configure an existing editorial branch containing the studio library and submit a pull request through GitHub. Production changes after merge and deployment.

## Prepare a Word document

Use one paragraph per line. Put the first title in Word's Title style. Use Heading 1 to Heading 3 for section headings, Word bullets or numbering for lists, and normal paragraphs for answers.

```text
A calmer school morning
Category: Parenting Tips
Excerpt: Try a small change before breakfast.

Start the night before

Ask your child to choose one thing to prepare.
- Pack the school bag.
- Set out a favourite outfit.

Key Takeaways
- Give children a choice they can manage.

Frequently Asked Questions
Q: What if we are running late?
A: Pick one essential task and do it together.

Disclaimer
This article provides general information only.
```

Save as DOCX, up to 10 MB with at most 8 MB of document and numbering XML. The importer reads text locally. Embedded images, styles and link targets are omitted. Tables and nested lists become flat text or list items. Review the previews before publishing. Defaults are Sashi, Parenting Tips, today's India date, 200 words per minute, the first paragraph as an excerpt and a general informational disclaimer.

## Publish and manage

- Drop the file or choose **Browse files**. Edit metadata, takeaways and disclaimer. Check section and FAQ counts. You can remove sections. To change body text or FAQs, edit the Word file and upload it again. Replacing a draft resets your edits.
- Choose **Upload cover image** before or after importing the Word document. Select a JPG, PNG or WebP up to 10 MB, check the centred 16:9 crop and add descriptive alt text. The browser resizes the image to at most 1792 pixels on its longest edge and converts it to JPEG with a white background. Use **Replace cover** to change it or **Remove cover** for the default. Replacing an article at the same URL keeps its existing uploaded cover unless you change it.
- Choose **Publish article**. The date controls ordering. A future date does not schedule the post. Confirm replacement to reuse a URL, or cancel and change the slug. A different slug creates a separate post.
- Copy the public link after GitHub confirms the change. Allow Vercel time to build and caches to refresh. Check the deployment and public page separately. If the connection fails, refresh the list and inspect GitHub before retrying.
- Search **Published articles** and confirm **Delete** to remove an uploaded entry or hide an original. Removing an override also hides the original. Republishing that slug restores visibility. Deletion does not erase Git history. To recover old content, use a reviewed Git revert or restore only that article from history.

## Maintenance

The article data lives in `src/lib/blog/library.json`. Cover files are published in `public/blog-covers/` alongside the library update in one commit. Unreferenced covers are removed when replacing or deleting an article. The library holds uploaded articles, hidden slugs and a metadata catalog of the bundled originals. When adding original components manually, update the catalog too. The catalog test verifies consistency. The listing, article lookup and `/sitemap.xml` share the resulting visible posts. No manual sitemap edit is needed.

Run `npm test`, `npx tsc --noEmit` and `npm run build`. Exercise changes with mocked GitHub responses or an isolated test repository. Never use production articles for test writes.

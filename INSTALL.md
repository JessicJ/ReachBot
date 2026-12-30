# Install ReachBot in MAH

Use this guide when someone asks a local AI assistant to install ReachBot on a Mac. With terminal access, carry out the steps and report the result in the user's language. Without it, share the [manual steps](https://github.com/JessicJ/ReachBot#install-manually).

ReachBot is an existing MAH project. Give MAH **only the project address**. The project declares its application component.

| Source | Expected address |
| --- | --- |
| Project | `https://github.com/JessicJ/ReachBot.git` |
| App at `components/app` | `https://github.com/JessicJ/ReachBot-app.git` |

Use `project open-remote`. Skip `import-remote`, a separate app checkout and GitHub's source ZIP. Leave mailbox connections, sending, schedules and existing user data alone.

## 1. Check the Mac

Use the CLI bundled with [MAH](https://mah.bot/download). The examples use the default app location and the same shell throughout. If MAH is elsewhere, set `MAH` to its verified CLI path. The short `mah` command is optional.

```sh
MAH=/Applications/MAH.app/Contents/Resources/bin/mah
"$MAH" --version
"$MAH" project open-remote --help
node --version
npm --version
```

The workbench needs [Node.js](https://nodejs.org/en/download) **24.22.1 or newer** and npm. No `npm install` is needed. If a dependency is missing or too old, explain the change, get permission to install or update it from the official source, then recheck. If MAH needs sign-in, let the user complete it in MAH. Never collect login codes or tokens.

## 2. Preview the project

Pass this exact address as one line on standard input. Run the preview separately from confirmation.

```sh
REPO=https://github.com/JessicJ/ReachBot.git
printf '%s\n' "$REPO" | "$MAH" project open-remote --format json
```

Require `ok: true` and `status: preview`. Check the title **ReachBot**, branch **main**, commit, destination, effect and component sources. If MAH shows only the host, read `https://raw.githubusercontent.com/JessicJ/ReachBot/<commit>/.mah-project/project.json` using the full previewed commit ID. Match both sources to the table above. Stop on a mismatch.

Show the user the source, revision, destination and any warning in one short confirmation. Opening a trusted project can start work. If `upgrade` is true, explain that shared data may be upgraded and other machines may need a newer MAH. If the effect is `switch`, MAH will reuse a registered copy without downloading components. Preserve its local changes and tell the user this will not update it.

## 3. Open after approval

Only after the user approves the preview, set `DIGEST` to the exact top-level `digest` from that response. Repeat the same input and command with the confirmation flags.

```sh
printf '%s\n' "$REPO" | "$MAH" project open-remote \
  --preview "${DIGEST:?Use the approved preview digest}" \
  --reason "Open ReachBot in MAH at the user's request" --yes --format json
```

If the preview changed, repeat step 2. Expect `ok: true`, `status: opened` and an empty `missing` list. If MAH saved a copy but could not open it, use its recovery instructions for that copy. Never create a second project with the same ID.

## 4. Verify the registered copy

Run `"$MAH" project runtime list --format json`. Find the registered `project_root` matching the returned folder and confirm the `project_id` in its `.mah-project/project.json` matches the open result. Keep other projects private. Set `ROOT` to that verified absolute directory. Stop if the match is ambiguous.

```sh
"$MAH" project validate --project-root "${ROOT:?Use the verified project root}" --format json
"$MAH" project onboarding --project-root "$ROOT" --format json
"$MAH" project data-format status --project-root "$ROOT" --format json
"$MAH" project entry list --project-root "$ROOT" --format json
```

- Expect successful validation, onboarding status `ready`, one app component at `components/app` and an enabled **ReachBot** entry (`channel-operations`, internal). Report missing components or diagnostics and follow MAH's recovery guidance.
- Check the data format separately. If it says `upgrade_pending`, report that state and let MAH handle the approved upgrade. Recheck before claiming full readiness. Leave shared records and Git remotes intact.
- Select **ReachBot** in the MAH sidebar if desktop control is available and authorized. Otherwise ask the user to select it. A terminal without internal display support cannot show this page. Confirm a visible workbench only after observing it load.

Report whether MAH opened a new or existing copy, which checks passed and any action left. Keep registration, upgrade status and visual confirmation distinct. Installing ReachBot requires no email setup.

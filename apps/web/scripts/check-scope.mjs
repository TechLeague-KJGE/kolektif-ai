import { execFileSync } from 'node:child_process'
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const split = (cmd) => cmd.split('\0').filter(Boolean)
const root = git('rev-parse', '--show-toplevel').trim()
const worktree = split(
  git('-C', root, 'status', '--porcelain=v1', '--no-renames', '-z', '--untracked-files=all'),
).map((item) => item.slice(3))
const committed = split(
  git('-C', root, 'diff', '--name-only', '--no-renames', '-z', 'origin/main...HEAD'),
)
const outside = [...new Set([...worktree, ...committed])].filter(
  (path) => !path.startsWith('apps/web/'),
)
if (outside.length) {
  console.error('Ada perubahan di luar apps/web/. Periksa dulu sebelum commit atau push.', outside)
  process.exitCode = 1
} else {
  console.log('OK · Tidak ada perubahan Git di luar apps/web/.')
}

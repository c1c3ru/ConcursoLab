"""Check the required project docs and simple relative links in the README."""
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

REQUIRED_DOCS = ('README.md', 'AGENTS.md', 'docs/PRD.md', 'docs/BACKLOG.md')


def check_repository(root: Path) -> list[str]:
    root = root.resolve()
    errors = []
    readme = ''
    for name in REQUIRED_DOCS:
        path = root / name
        try:
            content = path.read_text(encoding='utf-8')
        except (OSError, UnicodeError):
            errors.append(f'{name}: missing or unreadable')
            continue
        if not content.strip():
            errors.append(f'{name}: empty')
        if name == 'README.md':
            readme = content

    # Only check ordinary inline links; external URLs and fragment-only links
    # are deliberately out of scope (no external requests from CI).
    for link in re.findall(r'\[[^\]\n]+\]\(([^\s)]+)\)', readme):
        parsed = urlsplit(link)
        if parsed.scheme or parsed.netloc or not parsed.path:
            continue
        target = (root / unquote(parsed.path)).resolve()
        if not target.is_relative_to(root) or not target.exists():
            errors.append(f'README.md: invalid relative link {link}')
    return errors


if __name__ == '__main__':
    errors = check_repository(Path(__file__).resolve().parents[1])
    for error in errors:
        print(error)
    if not errors:
        print('Required documentation and README links: OK')
    raise SystemExit(bool(errors))

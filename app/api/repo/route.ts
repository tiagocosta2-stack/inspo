import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { url } = await request.json();
  const match = url.match(/github\.[^/\s]+\/([^/\s]+)\/([^/?\s#]+)/);
  if (!match) return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 });

  const [, owner, repo] = match;
  const isPublicGitHub = /^https?:\/\/github\.com\//.test(url) || /^github\.com\//.test(url);

  if (isPublicGitHub) {
    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Accept: 'application/vnd.github.v3+json' },
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({
          owner,
          repo: data.name,
          description: data.description ?? '',
          stars: data.stargazers_count,
          language: data.language ?? null,
          homepage: data.homepage || null,
        });
      }
    } catch {
      // fall through to basic response
    }
  }

  // Enterprise GitHub or API unreachable — return parsed name only
  return NextResponse.json({
    owner,
    repo,
    description: '',
    stars: 0,
    language: null,
    homepage: null,
  });
}

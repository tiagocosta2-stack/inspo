import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { url } = await request.json();
  const match = url.match(/github\.com\/([^/]+)\/([^/?\s#]+)/);
  if (!match) return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 });

  const [, owner, repo] = match;
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { Accept: 'application/vnd.github.v3+json' },
    next: { revalidate: 60 },
  });
  if (!res.ok) return NextResponse.json({ error: 'Repo not found' }, { status: 404 });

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

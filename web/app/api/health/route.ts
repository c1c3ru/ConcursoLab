export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json(
    { service: 'concurso-lab', status: 'ok', phase: 'bootstrap' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

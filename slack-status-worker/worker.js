export default {
    async fetch(request, env) {
        if (new URL(request.url).pathname !== '/status' || request.method !== 'GET') return new Response('Not found', { status: 404 });
        const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };
        try {
            const url = new URL('https://slack.com/api/users.profile.get');
            url.searchParams.set('user', env.SLACK_USER_ID);
            const response = await fetch(url, { headers: { Authorization: `Bearer ${env.SLACK_TOKEN}` } });
            const data = await response.json();
            if (!response.ok || !data.ok || !data.profile) throw new Error('Slack request failed');
            const emoji = data.profile.status_emoji;
            const status = emoji === ':lab:' ? 'lab' : emoji === ':tokoha:' ? 'tokoha' : 'other';
            return new Response(JSON.stringify({ status, inLab: status === 'lab' }), { headers });
        } catch {
            return new Response(JSON.stringify({ error: 'Status unavailable' }), { status: 503, headers });
        }
    },
};

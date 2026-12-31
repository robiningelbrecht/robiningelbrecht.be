async function getRepos(path) {
    const headers = { 'User-Agent': 'robiningelbrecht.be' };
    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(`https://api.github.com/${path}?per_page=100`, { headers });
    if (!response.ok) {
        throw new Error(`GitHub request "${path}" failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

const images = {
    'dreeve': 'https://raw.githubusercontent.com/dreeveapp/dreeve/refs/heads/master/public/assets/images/logo-square.svg',
    'wind-ahead': 'https://raw.githubusercontent.com/dreeveapp/wind-ahead/refs/heads/master/assets/logo.svg',
    'phpunit-pretty-print': '/assets/repos/phpunit-pretty-print.png',
    'phpunit-coverage-tools': '/assets/repos/phpunit-coverage.png',
    'symfony-skeleton': '/assets/repos/symfony-skeleton.png',
    'php-slim-skeleton': '/assets/repos/slim-skeleton.png',
    'pokemon-card-generator': '/assets/repos/pokemon-card-generator.png',
    'wca-rest-api': '/assets/repos/wca-rest-api.png',
    'medium-rss-github': '/assets/repos/medium-rss-feed.png',
    'docker-browsershot': '/assets/repos/browsershot.png',
    'google-spreadsheets-improved-query': '/assets/repos/google-spreadsheets.png',
    'playstation-easy-platinums': '/assets/repos/playstation-trophies.png',
    'drupal-amqp-rabbitmq': '/assets/repos/drupal-rabbitmq.png',
};

export async function getShowcasedRepos() {
    const allRepos = (await Promise.all([
        getRepos('users/robiningelbrecht/repos'),
        getRepos('orgs/dreeveapp/repos'),
    ])).flat();

    return Object.entries(images).map(([name, image]) => {
        const repo = allRepos.find((candidate) => candidate.name === name);
        if (!repo) {
            throw new Error(`GitHub repository "${name}" not found`);
        }

        return {
            name,
            image,
            description: repo.description,
            stars: repo.stargazers_count,
            url: repo.html_url,
        };
    });
}

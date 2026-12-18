<?php
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
$uri = rawurldecode($uri);

$blocked = $uri === '/storage'
    || str_starts_with($uri, '/storage/')
    || str_starts_with($uri, '/.')
    || str_contains($uri, '/.')
    || str_ends_with($uri, '.jsonl');

if ($blocked) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Forbidden';
    return true;
}

return false;

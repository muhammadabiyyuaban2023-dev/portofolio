<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, bool $ok, string $message): void
{
    http_response_code($status);
    echo json_encode(
        ['ok' => $ok, 'message' => $message],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, false, 'Metode tidak diizinkan.');
}

$raw = file_get_contents('php://input');
$payload = json_decode($raw ?: '', true);
if (!is_array($payload)) {
    $payload = $_POST;
}

$name = strip_tags(trim((string)($payload['name'] ?? '')));
$email = strip_tags(trim((string)($payload['email'] ?? '')));
$message = strip_tags(trim((string)($payload['message'] ?? '')));
$honeypot = trim((string)($payload['website'] ?? ''));

if ($honeypot !== '') {
    respond(200, true, 'Pesan kamu sudah terkirim. Makasih ya!');
}

$nameLen = function_exists('mb_strlen') ? mb_strlen($name, 'UTF-8') : strlen($name);
$emailLen = function_exists('mb_strlen') ? mb_strlen($email, 'UTF-8') : strlen($email);
$messageLen = function_exists('mb_strlen') ? mb_strlen($message, 'UTF-8') : strlen($message);

$errors = [];
if ($nameLen < 2 || $nameLen > 60) {
    $errors[] = 'Nama harus 2-60 karakter.';
}
if ($emailLen > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Email tidak valid.';
}
if ($messageLen < 5 || $messageLen > 2000) {
    $errors[] = 'Pesan harus 5-2000 karakter.';
}

if ($errors) {
    respond(422, false, implode(' ', $errors));
}

$storageDir = dirname(__DIR__) . '/storage';
if (!is_dir($storageDir) && !mkdir($storageDir, 0775, true) && !is_dir($storageDir)) {
    respond(500, false, 'Penyimpanan pesan belum siap.');
}

$record = [
    'waktu' => gmdate('c'),
    'nama' => $name,
    'email' => $email,
    'pesan' => $message
];

$line = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . PHP_EOL;
$saved = file_put_contents(
    $storageDir . '/messages.jsonl',
    $line,
    FILE_APPEND | LOCK_EX
);

if ($saved === false) {
    respond(500, false, 'Pesan gagal disimpan. Coba lagi ya.');
}

respond(201, true, 'Pesan kamu sudah terkirim. Makasih ya!');

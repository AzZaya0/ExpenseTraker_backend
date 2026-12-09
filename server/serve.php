<?php

/*
 * Local dev server with OPcache turned on.  Run:  composer serve  (or: php serve.php [port])
 *
 * `php artisan serve` re-reads and compiles ~540 PHP files on every request, which on
 * Windows (antivirus scanning each file) costs 0.7–2 s per API call. PHP's built-in
 * server is a single long-running process, so with OPcache the compiled files stay in
 * memory and requests take ~50–200 ms. revalidate_freq=0 means code edits still show
 * up on the next request.
 */

$port = $argv[1] ?? '8000';

$flags = [];
if (! extension_loaded('Zend OPcache')) {
    $flags[] = '-d zend_extension=opcache';
}
$flags = array_merge($flags, [
    '-d opcache.enable=1',
    '-d opcache.enable_cli=1',
    '-d opcache.revalidate_freq=0',
    '-d opcache.memory_consumption=128',
]);

$router = __DIR__.'/vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php';
chdir(__DIR__.'/public'); // Laravel's router script serves files from the current folder

echo "Expense Tracker API: http://127.0.0.1:{$port}  (OPcache on, Ctrl+C to stop)\n";
passthru(escapeshellarg(PHP_BINARY).' '.implode(' ', $flags)." -S 127.0.0.1:{$port} ".escapeshellarg($router), $exitCode);
exit($exitCode);

<?php

return [

    /*
    | Cross-Origin Resource Sharing (CORS)
    |
    | The React client runs on a different origin (e.g. http://localhost:5173 in
    | development, or its own Azure URL in production). List the client URL(s)
    | in FRONTEND_URL, comma separated. Auth uses Bearer tokens, not cookies,
    | so credentials are not needed.
    */

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_map('trim', explode(',', env('FRONTEND_URL', 'http://localhost:5173'))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    // Lets the browser read the CSV file name on export
    'exposed_headers' => ['Content-Disposition'],

    'max_age' => 0,

    'supports_credentials' => false,

];
